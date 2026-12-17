/**
 * @fileoverview `kv()` and `<KeyValue>` helpers for @teleframe/view/rich/helpers.
 * @module @teleframe/view/rich/helpers/kv
 */

import { Caption, Table, Td, Th, Tr, type RichElement } from '../components/index.ts';
import type { RichChildren } from '../jsx-types.ts';

/** Options for `kv()` / `<KeyValue>` helper. */
export interface KeyValueOptions {
    /** Optional table caption */
    caption?: string;
    /** Optional column header labels (`[keyHeader, valueHeader]`) */
    headers?: [string, string];
    /** Render outer/inner borders (default: `true`) */
    bordered?: boolean;
    /** Alternate row shading */
    striped?: boolean;
    /** Compact cell padding (default: `true`) */
    compact?: boolean;
    /** Right-align the value column */
    alignRight?: boolean;
}

/** Props for `<KeyValue>` JSX helper component. */
export interface KeyValueProps extends KeyValueOptions {
    /** Key-value entries as `[key, value]` pairs or a plain object */
    items: readonly (readonly [string, RichChildren])[] | Record<string, RichChildren>;
}

/**
 * Builds a compact `<Table>` from key-value pairs or a plain record.
 *
 * @example
 * ```ts
 * kv({ Region: 'EU-Central', Latency: '12 ms' }, { caption: 'Health', alignRight: true })
 * ```
 */
export const kv = (items: KeyValueProps['items'], options?: KeyValueOptions): RichElement => {
    const entries: readonly (readonly [string, RichChildren])[] = Array.isArray(items)
        ? items
        : Object.entries(items);

    const children: RichElement[] = [];
    if (options?.caption) {
        children.push(Caption(options.caption));
    }
    if (options?.headers) {
        children.push(
            Tr([
                Th(options.headers[0]),
                Th({
                    ...(options.alignRight ? { align: 'right' } : {}),
                    children: options.headers[1],
                }),
            ]),
        );
    }
    for (const [key, value] of entries) {
        children.push(
            Tr([
                Td(key),
                Td({
                    ...(options?.alignRight ? { align: 'right' } : {}),
                    children: value,
                }),
            ]),
        );
    }

    return Table({
        bordered: options?.bordered ?? true,
        striped: options?.striped ?? false,
        compact: options?.compact ?? true,
        children,
    });
};

/**
 * JSX component wrapper for `kv()`: `<KeyValue items={...} compact />`.
 */
export function KeyValue(props: KeyValueProps): RichElement {
    const { items, ...options } = props;
    return kv(items, options);
}
