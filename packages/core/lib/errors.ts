/**
 * @fileoverview Base error classes and structured error formatting for @teleframe/view
 * @module @teleframe/view/core/errors
 */

const TELEFRAME_ERROR_SYMBOL = Symbol.for('teleframe.error');
const NODE_INSPECT_CUSTOM = Symbol.for('nodejs.util.inspect.custom');

export type TeleframeErrorScope = 'Telegram Markup' | 'Telegram Rich' | 'TeleFrame' | (string & {});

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
    readonly [TELEFRAME_ERROR_SYMBOL] = true;
    readonly scope: TeleframeErrorScope;
    readonly code?: string;
    readonly tagPath?: string;
    readonly depth?: number;
    readonly blockIndex?: number;
    readonly mediaIndex?: number;
    readonly actual?: number | string;
    readonly limit?: number | string;
    readonly rawMessage: string;

    constructor(message: string, details?: TeleframeErrorDetails) {
        const cleanMessage = stripManualPrefix(message);
        const resolvedDetails: TeleframeErrorDetails = {
            scope: 'TeleFrame',
            ...details,
        };
        const formatted = `${formatErrorHeader(resolvedDetails)} ${cleanMessage}${formatErrorFooter(resolvedDetails)}`;
        super(formatted);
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

    static override [Symbol.hasInstance](instance: unknown): boolean {
        if (typeof instance !== 'object' || instance === null) {
            return false;
        }
        return Boolean((instance as Record<symbol, unknown>)[TELEFRAME_ERROR_SYMBOL]);
    }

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
    constructor(message: string, details?: Omit<TeleframeErrorDetails, 'code'>) {
        super(message, { scope: 'Telegram Markup', ...details, code: 'SECURITY' });
        this.name = 'TelegramSecurityError';
    }
}
