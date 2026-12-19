/**
 * @fileoverview Rich blockquote block component (`<blockquote>`)
 * @module @teleframe/view/rich/components/text/blockquote
 */

import { markTag } from '@core';
import type { RichBlockquoteTagProps, RichChildren } from '../../jsx-types.ts';
import { isPropsObject, type RichElement } from '../shared.ts';

/**
 * Quotation block (`<blockquote>`), compiled to `block_quotation` or `expandable_block_quotation`.
 *
 * @param props - Optional `expandable` flag and block/inline children
 * @returns Rich element representing `<blockquote>`
 */
export function Blockquote(props: RichBlockquoteTagProps): RichElement;
/** Functional overload rendering `<blockquote>` from child nodes directly. */
export function Blockquote(children: RichChildren): RichElement;
export function Blockquote(propsOrChildren: RichBlockquoteTagProps | RichChildren): RichElement {
    if (isPropsObject<RichBlockquoteTagProps>(propsOrChildren, ['children', 'expandable', 'key'])) {
        const { children, expandable, key } = propsOrChildren;
        return {
            type: 'blockquote',
            props: { ...(expandable !== undefined ? { expandable } : {}), children },
            ...(key !== undefined ? { key } : {}),
        };
    }
    return { type: 'blockquote', props: { children: propsOrChildren } };
}

/**
 * Functional helper for `<Blockquote>`.
 */
export const blockquote = Blockquote;
markTag(Blockquote, 'blockquote');
