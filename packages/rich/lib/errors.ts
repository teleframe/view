/**
 * @fileoverview Error classes for @teleframe/view/rich
 * @module @teleframe/view/rich/errors
 */

import { TeleframeError, type TeleframeErrorDetails } from '@core';

export type RichLimitType = 'utf8_bytes' | 'blocks' | 'nesting' | 'media' | 'table_columns';

export interface RichErrorContext extends Omit<TeleframeErrorDetails, 'scope' | 'code'> {}

export class RichLimitError extends TeleframeError {
    readonly limitType: RichLimitType;
    override readonly actual: number;
    override readonly limit: number;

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
        this.limitType = limitType;
        this.actual = actual;
        this.limit = limit;
    }
}

export class RichValidationError extends TeleframeError {
    constructor(message: string, context?: RichErrorContext) {
        super(message, {
            scope: 'Telegram Rich',
            code: 'VALIDATION',
            ...context,
        });
        this.name = 'RichValidationError';
    }
}
