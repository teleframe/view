/**
 * @fileoverview Formatted Date & Time component `<Time>` for Telegram messages
 * @module @teleframe/view/native/components/time/time
 */

import { Time as CoreTime, markTag } from '@core';
import type { TelegramNativeElement } from '../../tags/base.ts';
import type { TimeFormat } from '../../tags/time.ts';
import type { NativeTimeProps } from './types.ts';

/**
 * Formatted Date & Time component for Telegram Bot API 9.0 `<tg-time>`.
 * Supports both JSX `<Time date={d} />` and functional `time(new Date(), 'relative')`.
 *
 * @example
 * ```tsx
 * <Time date={new Date()} format="r" />
 * <Time unix={1718000000} shortDate shortTime locale="en-US">Jun 10</Time>
 * time(new Date(), 'wDt')
 * ```
 */
export function Time(props: NativeTimeProps): TelegramNativeElement;
/**
 * Functional overload rendering `<tg-time>` from a Date or Unix timestamp.
 */
export function Time(
    dateOrUnix: Date | number | string | bigint,
    format?: TimeFormat,
    fallback?: string,
): TelegramNativeElement;
export function Time(
    propsOrValue: NativeTimeProps | Date | number | string | bigint,
    formatArg?: TimeFormat,
    fallbackArg?: string,
): TelegramNativeElement {
    return CoreTime(propsOrValue as never, formatArg, fallbackArg) as TelegramNativeElement;
}
markTag(Time, 'tg-time');

/**
 * Functional helper for formatted date/time without JSX: `time(date, 'relative')` or `time(props)`.
 */
export const time = (
    dateOrUnixOrProps: Date | number | string | bigint | NativeTimeProps,
    format?: TimeFormat,
    fallback?: string,
): TelegramNativeElement => {
    if (typeof dateOrUnixOrProps === 'object' && !(dateOrUnixOrProps instanceof Date)) {
        return Time(dateOrUnixOrProps as NativeTimeProps);
    }
    return Time(dateOrUnixOrProps as Date | number | string | bigint, format, fallback);
};
markTag(time, 'tg-time');

export default Time;
