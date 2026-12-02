/**
 * @fileoverview Formatted date/time primitive (<tg-time>)
 * @module @teleframe/view/core/primitives/time
 */

import { normalizeTimeFormat, normalizeTimestamp, type TimeFormat } from '../time';
import type { TeleframeElement } from '../tree';
import type { PrimitiveChildren } from './shared';

export interface TimeProps {
    unix?: Date | number | string | bigint;
    date?: Date | number | string | bigint;
    format?: TimeFormat;
    relative?: boolean;
    weekday?: boolean;
    dateShort?: boolean;
    dateLong?: boolean;
    timeShort?: boolean;
    timeLong?: boolean;
    locale?: string;
    fallback?: string | ((date: Date) => string);
    children?: PrimitiveChildren;
}

export function Time(props: TimeProps): TeleframeElement;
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
