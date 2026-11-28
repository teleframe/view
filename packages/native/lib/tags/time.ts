/**
 * @fileoverview Re-exports time format aliases, validation, and normalization from @core
 * @module @teleframe/view/native/tags/time
 */

export {
    normalizeTimeFormat,
    normalizeTimestamp,
    TELEGRAM_TIME_FORMAT_REGEX,
    TIME_FORMAT_ALIASES,
    type TelegramRawTimeFormat,
    type TimeFormat,
    type TimeFormatAlias,
} from '@core';
