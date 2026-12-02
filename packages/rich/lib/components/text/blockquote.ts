/**
 * @fileoverview Rich blockquote block component (`<blockquote>`)
 * @module @teleframe/view/rich/components/text/blockquote
 */

import type { TeleframeElement } from '@core';
import type { RichBlockquoteTagProps, RichChildren } from '../../jsx-types';
import { isPropsObject } from '../shared';

/**
 * Quotation block (`<blockquote>`), compiled to `block_quotation` or `expandable_block_quotation`.
 *
 * @param props - Optional `expandable` flag and block/inline children
 * @returns Teleframe element representing `<blockquote>`
 */
export function Blockquote(props: RichBlockquoteTagProps): TeleframeElement;
/** Functional overload rendering `<blockquote>` from child nodes directly. */
export function Blockquote(children: RichChildren): TeleframeElement;
export function Blockquote(
    propsOrChildren: RichBlockquoteTagProps | RichChildren,
): TeleframeElement {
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
