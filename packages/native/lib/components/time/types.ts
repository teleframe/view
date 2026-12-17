/**
 * @fileoverview Type definitions for Telegram formatted date & time component
 * @module @teleframe/view/native/components/time/types
 */

import type { TimeChildren } from '../../tags/base.ts';
import type { TimeFormat } from '../../tags/time.ts';

/**
 * Common properties shared across all `<Time>` prop variants.
 */
export interface TimeBaseProps {
    /** Optional locale for fallback date/time string representation */
    locale?: string;
    /** Optional custom fallback text or generator callback */
    fallback?: string | ((date: Date) => string);
    /** Text-only fallback content (formatting tags are forbidden) */
    children?: TimeChildren;
    /** Optional JSX reconciliation key */
    key?: string | number | null;
}

/**
 * Timestamp source properties for `<Time>` (mutually exclusive `date` or `unix`).
 */
export type TimeValueProps =
    { date: Date; unix?: never } | { unix: number | string | bigint; date?: never };

/**
 * Relative-time mode properties for `<Time>` (`relative={true}`).
 */
export type TimeRelativeProps = {
    /** Render as relative time (e.g., "5 minutes ago") -> 'r' */
    relative: true;
    /** Optional relative format alias or raw code */
    format?: 'relative' | 'rel' | 'ago' | 'r';
    /** Disallowed in relative mode */
    weekday?: never;
    /** Disallowed in relative mode */
    dateShort?: never;
    /** Disallowed in relative mode */
    dateLong?: never;
    /** Disallowed in relative mode */
    timeShort?: never;
    /** Disallowed in relative mode */
    timeLong?: never;
};

/**
 * Explicit date/time component flags for `<Time>` (`relative` false or omitted).
 */
export type TimeFlagsProps = {
    /** Must be false or omitted when using date/time component flags */
    relative?: false;
    /** Explicit format alias or Telegram raw format string */
    format?: TimeFormat;
    /** Include day of week (e.g., "Monday") -> 'w' */
    weekday?: boolean;
    /** Short date format (e.g., "24/07/2024") -> 'd' */
    dateShort?: boolean;
    /** Long full date format (e.g., "24 July 2024") -> 'D' */
    dateLong?: boolean;
    /** Short time without seconds (e.g., "14:30") -> 't' */
    timeShort?: boolean;
    /** Long time with seconds (e.g., "14:30:45") -> 'T' */
    timeLong?: boolean;
};

/**
 * Properties for `<Time>` formatted date and time component.
 *
 * Guarantees compile-time safety:
 * - Mutually exclusive `date` and `unix`.
 * - Mutually exclusive `relative` and date/time sub-flags.
 * - Format must be a valid alias or Telegram raw format.
 */
export type NativeTimeProps = TimeBaseProps & TimeValueProps & (TimeRelativeProps | TimeFlagsProps);
