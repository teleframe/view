/**
 * @fileoverview `join()` helper for @teleframe/view/native/helpers.
 * @module @teleframe/view/native/helpers/join
 */

import type { NativeChildren } from '../tags/base.ts';

const isPresent = (item: NativeChildren): boolean =>
    item !== null && item !== undefined && typeof item !== 'boolean';

/**
 * Joins non-empty items with `separator` (defaults to `' '`).
 * Ignores `null`, `undefined`, and boolean values.
 *
 * @example
 * ```ts
 * join([bold('v1.2.0'), italic('ready')], ' — ')
 * ```
 */
export const join = (
    items: readonly NativeChildren[],
    separator: NativeChildren = ' ',
): NativeChildren[] => {
    const filtered = items.filter(isPresent);
    const out: NativeChildren[] = [];
    for (let i = 0; i < filtered.length; i++) {
        if (i > 0) out.push(separator);
        out.push(filtered[i]);
    }
    return out;
};
