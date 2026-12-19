/**
 * @fileoverview Blockquote formatting component and function for Telegram messages
 * @module @teleframe/view/native/components/blockquote/blockquote
 */

import { markTag } from '@core';
import type { NativeChildren, TelegramNativeElement } from '../../tags/base.ts';
import type { NativeBlockquoteProps } from './types.ts';

/**
 * Block quotation component rendering `<blockquote>`.
 * Supports both JSX usage `<Blockquote>quote</Blockquote>` and functional usage `blockquote('quote', true)`.
 *
 * @example
 * ```tsx
 * <Blockquote expandable>Long quoted output...</Blockquote>
 * blockquote('Short quote')
 * ```
 */
export function Blockquote(props: NativeBlockquoteProps): TelegramNativeElement;
/**
 * Functional overload rendering `<blockquote>` from child nodes directly.
 */
export function Blockquote(children: NativeChildren): TelegramNativeElement;
export function Blockquote(
    propsOrChildren: NativeBlockquoteProps | NativeChildren,
): TelegramNativeElement {
    if (
        propsOrChildren &&
        typeof propsOrChildren === 'object' &&
        !Array.isArray(propsOrChildren) &&
        ('children' in propsOrChildren || 'expandable' in propsOrChildren)
    ) {
        const { children, expandable } = propsOrChildren as NativeBlockquoteProps;
        return {
            type: 'blockquote',
            props: { expandable, children },
        };
    }
    return {
        type: 'blockquote',
        props: { children: propsOrChildren as NativeChildren },
    };
}
markTag(Blockquote, 'blockquote');

/**
 * Functional helper for blockquote without JSX: `blockquote('Quote text', true)`.
 */
export const blockquote = (
    children: NativeChildren,
    expandable?: boolean,
): TelegramNativeElement => {
    return expandable !== undefined ? Blockquote({ children, expandable }) : Blockquote(children);
};
markTag(blockquote, 'blockquote');

/**
 * Shorthand functional alias for `blockquote()`.
 */
export const quote: (children: NativeChildren, expandable?: boolean) => TelegramNativeElement =
    blockquote;

export default Blockquote;
