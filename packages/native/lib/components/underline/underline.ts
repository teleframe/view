/**
 * @fileoverview Underline formatting component and function for Telegram messages
 * @module @teleframe/view/native/components/underline/underline
 */

import { markTag } from '@core';
import type { NativeChildren, TelegramNativeElement } from '../../tags/base.ts';
import type { NativeUnderlineProps } from './types.ts';

/**
 * Underline text component rendering `<u>` or `<ins>`.
 * Supports both JSX usage `<Underline>text</Underline>` and functional usage `Underline('text')`.
 */
export function Underline(props: NativeUnderlineProps): TelegramNativeElement;
/**
 * Functional overload rendering `<u>` from child nodes directly.
 */
export function Underline(children: NativeChildren): TelegramNativeElement;
export function Underline(
    propsOrChildren: NativeUnderlineProps | NativeChildren,
): TelegramNativeElement {
    if (
        propsOrChildren &&
        typeof propsOrChildren === 'object' &&
        !Array.isArray(propsOrChildren) &&
        ('children' in propsOrChildren || 'tagName' in propsOrChildren)
    ) {
        const { children, tagName = 'u' } = propsOrChildren as NativeUnderlineProps;
        return {
            type: tagName === 'ins' ? 'ins' : 'u',
            props: { children },
        };
    }
    return {
        type: 'u',
        props: { children: propsOrChildren as NativeChildren },
    };
}
markTag(Underline, 'u');

/**
 * Functional helper for underline text without JSX: `underline('Hello')` or `underline('Hello', 'ins')`.
 */
export const underline = (
    children: NativeChildren,
    tagName?: 'u' | 'ins',
): TelegramNativeElement => {
    return tagName ? Underline({ children, tagName }) : Underline(children);
};
markTag(underline, 'u');

export default Underline;
