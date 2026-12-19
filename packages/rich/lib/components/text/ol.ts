/**
 * @fileoverview Ordered list block component (`<ol>`)
 * @module @teleframe/view/rich/components/text/ol
 */

import { markTag } from '@core';
import type { RichChildren, RichOlTagProps } from '../../jsx-types.ts';
import { isPropsObject, type RichElement } from '../shared.ts';

/**
 * Ordered list block (`<ol>`), compiled to `InputRichBlockList` with `value` and `type` on items.
 * Supports `start`, `type` (`'1' | 'a' | 'A' | 'i' | 'I'`), and `reversed`.
 *
 * @param props - List numbering options and `<Li>` children
 * @returns Rich element representing `<ol>`
 */
export function Ol(props: RichOlTagProps): RichElement;
/** Functional overload rendering `<ol>` from `<Li>` children directly. */
export function Ol(children: RichChildren): RichElement;
export function Ol(propsOrChildren: RichOlTagProps | RichChildren): RichElement {
    if (
        isPropsObject<RichOlTagProps>(propsOrChildren, [
            'children',
            'start',
            'type',
            'reversed',
            'key',
        ])
    ) {
        const { children, start, type, reversed, key } = propsOrChildren;
        return {
            type: 'ol',
            props: {
                ...(start !== undefined ? { start } : {}),
                ...(type !== undefined ? { type } : {}),
                ...(reversed !== undefined ? { reversed } : {}),
                children,
            },
            ...(key !== undefined ? { key } : {}),
        };
    }
    return { type: 'ol', props: { children: propsOrChildren } };
}

/**
 * Functional helper for `<Ol>`.
 */
export const ol = Ol;
markTag(Ol, 'ol');
