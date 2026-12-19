/**
 * @fileoverview Error classes for @teleframe/view/rich
 * @module @teleframe/view/rich/errors
 */

import { TeleframeError, type TeleframeErrorDetails } from '@core';

const RICH_LIMIT_ERROR_SYMBOL = Symbol.for('teleframe.error.rich.limit');
const RICH_VALIDATION_ERROR_SYMBOL = Symbol.for('teleframe.error.rich.validation');

/** Category of size, count, or depth limit exceeded in a Rich Message. */
export type RichLimitType = 'utf8_bytes' | 'blocks' | 'nesting' | 'media' | 'table_columns';

/** Diagnostic metadata attached to Rich Message errors. */
export interface RichErrorContext extends Omit<TeleframeErrorDetails, 'scope' | 'code'> {}

/**
 * Error thrown when a Rich Message exceeds Telegram Bot API payload limits
 * (UTF-8 bytes, block count, nesting depth, media attachments, or table columns).
 */
export class RichLimitError extends TeleframeError {
    /** Cross-realm brand symbol unique to `RichLimitError`. */
    static override readonly ERROR_BRAND: symbol = RICH_LIMIT_ERROR_SYMBOL;
    /** Instance marker for cross-realm `instanceof RichLimitError`. */
    declare readonly [RICH_LIMIT_ERROR_SYMBOL]: true;
    /** Specific limit category that was exceeded. */
    readonly limitType: RichLimitType;
    /** Measured value that exceeded the limit. */
    override readonly actual: number;
    /** Maximum permitted value. */
    override readonly limit: number;

    /** Creates a `RichLimitError` with `code: 'LIMIT:<TYPE>'`. */
    constructor(
        message: string,
        limitType: RichLimitType,
        actual: number,
        limit: number,
        context?: RichErrorContext,
    ) {
        super(message, {
            scope: 'Telegram Rich',
            code: `LIMIT:${limitType.toUpperCase()}`,
            ...context,
            actual,
            limit,
        });
        this.name = 'RichLimitError';
        (this as unknown as Record<symbol, unknown>)[RICH_LIMIT_ERROR_SYMBOL] = true;
        this.limitType = limitType;
        this.actual = actual;
        this.limit = limit;
    }
}

/**
 * Error thrown when a Rich Message JSX tree violates structural, nesting, media, or URL rules.
 */
export class RichValidationError extends TeleframeError {
    /** Cross-realm brand symbol unique to `RichValidationError`. */
    static override readonly ERROR_BRAND: symbol = RICH_VALIDATION_ERROR_SYMBOL;
    /** Instance marker for cross-realm `instanceof RichValidationError`. */
    declare readonly [RICH_VALIDATION_ERROR_SYMBOL]: true;

    /** Creates a `RichValidationError` with `code: 'VALIDATION'`. */
    constructor(message: string, context?: RichErrorContext) {
        super(message, {
            scope: 'Telegram Rich',
            code: 'VALIDATION',
            ...context,
        });
        this.name = 'RichValidationError';
        (this as unknown as Record<symbol, unknown>)[RICH_VALIDATION_ERROR_SYMBOL] = true;
    }
}
