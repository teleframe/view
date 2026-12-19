/**
 * @fileoverview Bold formatting component and function for Telegram messages
 * @module @teleframe/view/native/components/bold/bold
 */

import { markTag } from '@core';
import type { NativeChildren, TelegramNativeElement } from '../../tags/base.ts';
import type { NativeBoldProps } from './types.ts';

/**
 * Bold text component rendering `<b>` or `<strong>`.
 * Supports both JSX usage `<Bold>text</Bold>` and functional usage `Bold('text')`.
 */
export function Bold(props: NativeBoldProps): TelegramNativeElement;
/**
 * Functional overload rendering `<b>` from child nodes directly.
 */
export function Bold(children: NativeChildren): TelegramNativeElement;
export function Bold(propsOrChildren: NativeBoldProps | NativeChildren): TelegramNativeElement {
    if (
        propsOrChildren &&
        typeof propsOrChildren === 'object' &&
        !Array.isArray(propsOrChildren) &&
        ('children' in propsOrChildren || 'tagName' in propsOrChildren)
    ) {
        const { children, tagName = 'b' } = propsOrChildren as NativeBoldProps;
        return {
            type: tagName === 'strong' ? 'strong' : 'b',
            props: { children },
        };
    }
    return {
        type: 'b',
        props: { children: propsOrChildren as NativeChildren },
    };
}
markTag(Bold, 'b');

/**
 * Functional helper for bold text without JSX: `bold('Hello')` or `bold('Hello', 'strong')`.
 */
export const bold = (children: NativeChildren, tagName?: 'b' | 'strong'): TelegramNativeElement => {
    return tagName ? Bold({ children, tagName }) : Bold(children);
};
markTag(bold, 'b');

export default Bold;
