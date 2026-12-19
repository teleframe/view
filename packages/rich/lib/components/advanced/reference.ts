/**
 * @fileoverview Inline reference/footnote component (`<tg-reference>`)
 * @module @teleframe/view/rich/components/advanced/reference
 */

import { markTag } from '@core';
import type { RichChildren, RichReferenceTagProps } from '../../jsx-types.ts';
import type { RichElement } from '../shared.ts';

/**
 * Inline reference linking to an `<Anchor>` or footnote by `name` (`<tg-reference>`).
 *
 * @param propsOrName - Reference props `{ name, children }` or target anchor name string
 * @param children - Optional label text when called with a string name
 * @returns Rich element representing `<tg-reference>`
 */
export function Reference(props: RichReferenceTagProps): RichElement;
/** Functional overload rendering `<tg-reference>` from an anchor name and optional label. */
export function Reference(name: string, children?: RichChildren): RichElement;
export function Reference(
    propsOrName: RichReferenceTagProps | string,
    children?: RichChildren,
): RichElement {
    if (typeof propsOrName === 'string') {
        return {
            type: 'tg-reference',
            props: { name: propsOrName, children: children ?? propsOrName },
        };
    }
    const { key, name, children: c } = propsOrName;
    return {
        type: 'tg-reference',
        props: { name, children: c ?? name },
        ...(key !== undefined ? { key } : {}),
    };
}

/**
 * Functional helper for `<Reference>`.
 */
export const reference = Reference;
markTag(Reference, 'tg-reference');
