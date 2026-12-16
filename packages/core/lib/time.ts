/**
 * @fileoverview Formatted Date & Time format aliases, validation, and normalization for `<tg-time>`
 * @module @teleframe/view/core/time
 */

import { TeleframeError } from './errors.ts';

/**
 * Human-readable aliases mapped to Telegram Bot API raw time format strings:
 * Regex pattern: `r|w?[dD]?[tT]?`
 */
export const TIME_FORMAT_ALIASES = {
    relative: 'r',
    rel: 'r',
    ago: 'r',

    time: 't',
    'time-short': 't',
    'short-time': 't',
    'time-long': 'T',
    'long-time': 'T',
    'time-seconds': 'T',

    date: 'd',
    'date-short': 'd',
    'short-date': 'd',
    'date-long': 'D',
    'long-date': 'D',
    'date-full': 'D',

    weekday: 'w',
    day: 'w',
    'day-of-week': 'w',

    datetime: 'dt',
    'date-time': 'dt',
    short: 'dt',
    'short-datetime': 'dt',

    'date-time-long': 'dT',
    'long-time-date': 'dT',

    'date-long-time': 'Dt',
    'long-date-time': 'Dt',
    medium: 'Dt',

    'date-long-time-long': 'DT',
    'long-datetime': 'DT',

    'weekday-date': 'wd',
    'weekday-date-long': 'wD',
    'weekday-date-time': 'wdt',
    'weekday-date-long-time': 'wDt',
    'weekday-date-long-time-long': 'wDT',
    full: 'wDT',
} as const;

/**
 * Human-readable alias key from `TIME_FORMAT_ALIASES`.
 */
export type TimeFormatAlias = keyof typeof TIME_FORMAT_ALIASES;

/**
 * Exact raw format string accepted by Telegram Bot API for `<tg-time>`.
 * Pattern: `r|w?[dD]?[tT]?`
 */
export type TelegramRawTimeFormat =
    | 'r'
    | 'w'
    | 'd'
    | 'D'
    | 't'
    | 'T'
    | 'dt'
    | 'dT'
    | 'Dt'
    | 'DT'
    | 'wd'
    | 'wD'
    | 'wdt'
    | 'wdT'
    | 'wDt'
    | 'wDT';

/**
 * Strict union of supported time formats: human-readable alias or Telegram raw format string.
 */
export type TimeFormat = TimeFormatAlias | TelegramRawTimeFormat;

/**
 * Regular expression strictly enforcing Telegram Bot API date-time format rule.
 */
export const TELEGRAM_TIME_FORMAT_REGEX = /^(r|w?[dD]?[tT]?)$/;

/**
 * Normalizes a time format alias to the exact Telegram Bot API raw format string.
 */
export const normalizeTimeFormat = (format?: string): TelegramRawTimeFormat | undefined => {
    if (!format) return undefined;

    let raw = format;
    if (Object.prototype.hasOwnProperty.call(TIME_FORMAT_ALIASES, format)) {
        raw = TIME_FORMAT_ALIASES[format as TimeFormatAlias];
    }

    if (!TELEGRAM_TIME_FORMAT_REGEX.test(raw)) {
        throw new TeleframeError(
            `Invalid time format: "${format}". Telegram Bot API only accepts formats matching regex "r|w?[dD]?[tT]?" (or valid aliases).`,
            { scope: 'Telegram Markup', code: 'TIME', tagPath: 'tg-time', actual: format },
        );
    }

    return raw as TelegramRawTimeFormat;
};

/**
 * Normalizes Date instance, seconds, or milliseconds into an integer Unix timestamp in seconds.
 */
export const normalizeTimestamp = (input: unknown): number => {
    if (input === null || input === undefined) {
        throw new TeleframeError(
            'Missing timestamp: Time component requires a Date instance or unix timestamp.',
            { scope: 'Telegram Markup', code: 'TIME', tagPath: 'tg-time' },
        );
    }

    let timestamp: number;

    if (input instanceof Date) {
        const time = input.getTime();
        if (isNaN(time)) {
            throw new TeleframeError('Invalid Date instance passed to Time component.', {
                scope: 'Telegram Markup',
                code: 'TIME',
                tagPath: 'tg-time',
            });
        }
        timestamp = Math.floor(time / 1000);
    } else if (typeof input === 'bigint') {
        timestamp = Number(input);
    } else if (typeof input === 'string') {
        const parsed = Number(input);
        if (isNaN(parsed)) {
            throw new TeleframeError(`Non-numeric timestamp string passed to Time: "${input}".`, {
                scope: 'Telegram Markup',
                code: 'TIME',
                tagPath: 'tg-time',
                actual: input,
            });
        }
        timestamp = parsed;
    } else if (typeof input === 'number') {
        if (isNaN(input)) {
            throw new TeleframeError('NaN timestamp passed to Time component.', {
                scope: 'Telegram Markup',
                code: 'TIME',
                tagPath: 'tg-time',
            });
        }
        timestamp = input;
    } else {
        throw new TeleframeError(`Unsupported timestamp type: ${typeof input}.`, {
            scope: 'Telegram Markup',
            code: 'TIME',
            tagPath: 'tg-time',
            actual: typeof input,
        });
    }

    if (timestamp < 0) {
        throw new TeleframeError(
            `Negative timestamps are not supported by Telegram: ${timestamp}.`,
            {
                scope: 'Telegram Markup',
                code: 'TIME',
                tagPath: 'tg-time',
                actual: timestamp,
            },
        );
    }

    if (timestamp > 1e11) {
        timestamp = Math.floor(timestamp / 1000);
    } else {
        timestamp = Math.floor(timestamp);
    }

    if (timestamp > 253402300799) {
        throw new TeleframeError(`Timestamp out of supported range: ${timestamp}.`, {
            scope: 'Telegram Markup',
            code: 'TIME',
            tagPath: 'tg-time',
            actual: timestamp,
            limit: 253402300799,
        });
    }

    return timestamp;
};
