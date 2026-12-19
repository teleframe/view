/**
 * @fileoverview Base error classes and structured error formatting for @teleframe/view
 * @module @teleframe/view/core/errors
 */

const TELEFRAME_ERROR_SYMBOL = Symbol.for('teleframe.error');
const TELEGRAM_SECURITY_ERROR_SYMBOL = Symbol.for('teleframe.error.security');
const TELEGRAM_VALIDATION_ERROR_SYMBOL = Symbol.for('teleframe.error.validation');
const NODE_INSPECT_CUSTOM = Symbol.for('nodejs.util.inspect.custom');

/** Engine scope identifier attached to `TeleframeError` instances. */
export type TeleframeErrorScope = 'Telegram Markup' | 'Telegram Rich' | 'TeleFrame' | (string & {});

/** Structured diagnostic metadata attached to `TeleframeError` instances. */
export interface TeleframeErrorDetails {
    /** Component or engine scope, e.g. "Telegram Markup" or "Telegram Rich" */
    scope?: TeleframeErrorScope;
    /** Machine-readable error category/code, e.g. "SECURITY", "LIMIT", "VALIDATION", "NESTING", "TIME" */
    code?: string;
    /** Element or tag nesting path, e.g. "root > p > bold" */
    tagPath?: string;
    /** Current nesting depth when error occurred */
    depth?: number;
    /** Top-level or container block index */
    blockIndex?: number;
    /** Media attachment index */
    mediaIndex?: number;
    /** Actual measured value (for limit/range errors) */
    actual?: number | string;
    /** Allowed limit or expected constraint */
    limit?: number | string;
}

const stripManualPrefix = (message: string): string => {
    return message.replace(/^\[(Telegram Markup|Telegram Rich|TeleFrame)\]\s*/i, '');
};

const formatErrorHeader = (details?: TeleframeErrorDetails): string => {
    const parts: string[] = [details?.scope ?? 'TeleFrame'];
    if (details?.code) parts.push(details.code);
    if (details?.depth !== undefined) parts.push(`depth=${details.depth}`);
    if (details?.blockIndex !== undefined) parts.push(`block=${details.blockIndex}`);
    if (details?.mediaIndex !== undefined) parts.push(`media=${details.mediaIndex}`);
    return `[${parts.join(' | ')}]`;
};

const formatErrorFooter = (details?: TeleframeErrorDetails): string => {
    const meta: string[] = [];
    if (details?.tagPath) meta.push(`path: "${details.tagPath}"`);
    if (details?.actual !== undefined && details?.limit !== undefined) {
        meta.push(`actual: ${details.actual}, limit: ${details.limit}`);
    } else if (details?.actual !== undefined) {
        meta.push(`actual: ${details.actual}`);
    } else if (details?.limit !== undefined) {
        meta.push(`limit: ${details.limit}`);
    }
    return meta.length > 0 ? ` (${meta.join(' | ')})` : '';
};

/**
 * Base error class for all TeleFrame view errors.
 * Automatically formats `[Scope | Code | ...]` headers and structured context.
 */
export class TeleframeError extends Error {
    /** Cross-realm brand symbol checked by `Symbol.hasInstance`. */
    static readonly ERROR_BRAND: symbol = TELEFRAME_ERROR_SYMBOL;
    /** Cross-realm brand marker used by `Symbol.hasInstance`. */
    declare readonly [TELEFRAME_ERROR_SYMBOL]: true;
    /** Engine scope that raised the error. */
    readonly scope: TeleframeErrorScope;
    /** Machine-readable error category code. */
    readonly code?: string;
    /** Tag hierarchy path where the error occurred. */
    readonly tagPath?: string;
    /** Nesting depth at failure point. */
    readonly depth?: number;
    /** Block index at failure point. */
    readonly blockIndex?: number;
    /** Media attachment index at failure point. */
    readonly mediaIndex?: number;
    /** Actual measured value that violated a constraint. */
    readonly actual?: number | string;
    /** Expected upper or lower limit. */
    readonly limit?: number | string;
    /** Unprefixed error description. */
    readonly rawMessage: string;

    /** Creates a formatted `TeleframeError` with optional diagnostic details. */
    constructor(message: string, details?: TeleframeErrorDetails) {
        const cleanMessage = stripManualPrefix(message);
        const resolvedDetails: TeleframeErrorDetails = {
            scope: 'TeleFrame',
            ...details,
        };
        const formatted = `${formatErrorHeader(resolvedDetails)} ${cleanMessage}${formatErrorFooter(resolvedDetails)}`;
        super(formatted);
        (this as unknown as Record<symbol, unknown>)[TELEFRAME_ERROR_SYMBOL] = true;
        this.name = 'TeleframeError';
        this.rawMessage = cleanMessage;
        this.scope = resolvedDetails.scope!;
        this.code = resolvedDetails.code;
        this.tagPath = resolvedDetails.tagPath;
        this.depth = resolvedDetails.depth;
        this.blockIndex = resolvedDetails.blockIndex;
        this.mediaIndex = resolvedDetails.mediaIndex;
        this.actual = resolvedDetails.actual;
        this.limit = resolvedDetails.limit;
    }

    /** Cross-realm `instanceof` check supporting multiple module copies without subclass collision. */
    static override [Symbol.hasInstance](instance: unknown): boolean {
        if (typeof instance !== 'object' || instance === null) {
            return false;
        }
        if (Object.prototype.hasOwnProperty.call(this, 'ERROR_BRAND')) {
            const brand = (this as typeof TeleframeError).ERROR_BRAND;
            return Boolean((instance as Record<symbol, unknown>)[brand]);
        }
        return Function.prototype[Symbol.hasInstance].call(this, instance);
    }

    /** Formats diagnostic metadata for Node/Bun `util.inspect`. */
    [NODE_INSPECT_CUSTOM](): string {
        const header = formatErrorHeader(this);
        const lines = [`${this.name} ${header}: ${this.rawMessage}`];
        if (this.tagPath) lines.push(`  at path: ${this.tagPath}`);
        if (this.depth !== undefined) lines.push(`  depth: ${this.depth}`);
        if (this.blockIndex !== undefined) lines.push(`  blockIndex: ${this.blockIndex}`);
        if (this.mediaIndex !== undefined) lines.push(`  mediaIndex: ${this.mediaIndex}`);
        if (this.actual !== undefined) lines.push(`  actual: ${this.actual}`);
        if (this.limit !== undefined) lines.push(`  limit: ${this.limit}`);
        if (this.stack) {
            const stackLines = this.stack.split('\n').slice(1);
            if (stackLines.length > 0) lines.push(...stackLines);
        }
        return lines.join('\n');
    }
}

/**
 * Error thrown when a security validation rule fails (prohibited URL scheme, unsafe user ID, etc.)
 */
export class TelegramSecurityError extends TeleframeError {
    /** Cross-realm brand symbol unique to `TelegramSecurityError`. */
    static override readonly ERROR_BRAND: symbol = TELEGRAM_SECURITY_ERROR_SYMBOL;
    /** Instance marker for cross-realm `instanceof TelegramSecurityError`. */
    declare readonly [TELEGRAM_SECURITY_ERROR_SYMBOL]: true;

    /** Creates a security validation error with `code: 'SECURITY'`. */
    constructor(message: string, details?: Omit<TeleframeErrorDetails, 'code'>) {
        super(message, { scope: 'Telegram Markup', ...details, code: 'SECURITY' });
        (this as unknown as Record<symbol, unknown>)[TELEGRAM_SECURITY_ERROR_SYMBOL] = true;
        this.name = 'TelegramSecurityError';
    }
}

/**
 * Error thrown when a markup element has missing or invalid props/values.
 */
export class TelegramValidationError extends TeleframeError {
    /** Cross-realm brand symbol unique to `TelegramValidationError`. */
    static override readonly ERROR_BRAND: symbol = TELEGRAM_VALIDATION_ERROR_SYMBOL;
    /** Instance marker for cross-realm `instanceof TelegramValidationError`. */
    declare readonly [TELEGRAM_VALIDATION_ERROR_SYMBOL]: true;

    /** Creates a validation error with `code: 'VALIDATION'`. */
    constructor(message: string, details?: Omit<TeleframeErrorDetails, 'code'>) {
        super(message, { scope: 'Telegram Markup', ...details, code: 'VALIDATION' });
        (this as unknown as Record<symbol, unknown>)[TELEGRAM_VALIDATION_ERROR_SYMBOL] = true;
        this.name = 'TelegramValidationError';
    }
}
