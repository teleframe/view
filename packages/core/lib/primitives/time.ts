/**
 * @fileoverview Formatted date/time primitive (<tg-time>)
 * @module @teleframe/view/core/primitives/time
 */

import { normalizeTimeFormat, normalizeTimestamp, type TimeFormat } from '../time.ts';
import { TELEFRAME_TAG_SYMBOL, type TeleframeElement } from '../tree.ts';
import type { PrimitiveChildren } from './shared.ts';

/** Properties for `<Time>` formatted date/time primitive. */
export interface TimeProps {
    /** Unix timestamp in seconds or milliseconds */
    unix?: Date | number | string | bigint;
    /** `Date` instance or timestamp alias for `unix` */
    date?: Date | number | string | bigint;
    /** Telegram date/time format string or human-readable alias */
    format?: TimeFormat;
    /** Render as relative time (`'r'`) */
    relative?: boolean;
    /** Include day of week (`'w'`) */
    weekday?: boolean;
    /** Short date format (`'d'`) */
    dateShort?: boolean;
    /** Long date format (`'D'`) */
    dateLong?: boolean;
    /** Short time without seconds (`'t'`) */
    timeShort?: boolean;
    /** Long time with seconds (`'T'`) */
    timeLong?: boolean;
    /** Locale passed to `Date.prototype.toLocaleString` for fallback generation */
    locale?: string;
    /** Custom fallback string or formatter callback for older Telegram clients */
    fallback?: string | ((date: Date) => string);
    /** Explicit fallback text children */
    children?: PrimitiveChildren;
}

/** Formatted date/time component (`<tg-time>`). */
export function Time(props: TimeProps): TeleframeElement;
/** Formatted date/time component accepting a date/timestamp, format, and fallback directly. */
export function Time(
    dateOrUnix: Date | number | string | bigint,
    format?: TimeFormat,
    fallback?: string,
): TeleframeElement;
export function Time(
    propsOrValue: TimeProps | Date | number | string | bigint,
    formatArg?: TimeFormat,
    fallbackArg?: string,
): TeleframeElement {
    let props: TimeProps;
    if (propsOrValue instanceof Date) {
        props = { date: propsOrValue, format: formatArg, fallback: fallbackArg };
    } else if (
        typeof propsOrValue === 'number' ||
        typeof propsOrValue === 'bigint' ||
        typeof propsOrValue === 'string'
    ) {
        props = { unix: propsOrValue, format: formatArg, fallback: fallbackArg };
    } else {
        props = propsOrValue ?? {};
    }

    const {
        children,
        unix,
        date,
        format,
        relative,
        weekday,
        dateShort,
        dateLong,
        timeShort,
        timeLong,
        locale,
        fallback: fallbackProp,
    } = props;

    const timestamp = normalizeTimestamp(unix !== undefined ? unix : date);
    const dateObj = new Date(timestamp * 1000);

    let resolvedFormat = format;
    if (!resolvedFormat) {
        if (relative) {
            resolvedFormat = 'r';
        } else {
            let parts = '';
            if (weekday) parts += 'w';
            if (dateLong) parts += 'D';
            else if (dateShort) parts += 'd';
            if (timeLong) parts += 'T';
            else if (timeShort) parts += 't';
            if (parts) resolvedFormat = parts as TimeFormat;
        }
    }

    const normalizedFormat = normalizeTimeFormat(resolvedFormat);

    let resolvedFallback = children;
    if (resolvedFallback === undefined || resolvedFallback === null) {
        if (typeof fallbackProp === 'function') {
            resolvedFallback = fallbackProp(dateObj);
        } else if (typeof fallbackProp === 'string') {
            resolvedFallback = fallbackProp;
        } else {
            resolvedFallback = locale ? dateObj.toLocaleString(locale) : dateObj.toLocaleString();
        }
    }

    return {
        type: 'tg-time',
        props: {
            unix: timestamp,
            format: normalizedFormat,
            children: resolvedFallback,
        },
    };
}
(Time as unknown as Record<symbol, unknown>)[TELEFRAME_TAG_SYMBOL] = 'tg-time';

/** Functional helper for `<Time>`. */
export const time = (
    dateOrUnixOrProps: Date | number | string | bigint | TimeProps,
    format?: TimeFormat,
    fallback?: string,
): TeleframeElement => {
    if (typeof dateOrUnixOrProps === 'object' && !(dateOrUnixOrProps instanceof Date)) {
        return Time(dateOrUnixOrProps as TimeProps);
    }
    return Time(dateOrUnixOrProps as Date | number | string | bigint, format, fallback);
};
(time as unknown as Record<symbol, unknown>)[TELEFRAME_TAG_SYMBOL] = 'tg-time';
