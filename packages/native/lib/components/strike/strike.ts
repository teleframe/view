/**
 * @fileoverview Strikethrough formatting component and function for Telegram messages
 * @module @teleframe/view/native/components/strike/strike
 */

import { markTag } from '@core';
import type { NativeChildren, TelegramNativeElement } from '../../tags/base.ts';
import type { NativeStrikeProps } from './types.ts';

/**
 * Strikethrough text component rendering `<s>`, `<strike>`, or `<del>`.
 * Supports both JSX usage `<Strike>text</Strike>` and functional usage `Strike('text')`.
 */
export function Strike(props: NativeStrikeProps): TelegramNativeElement;
/** Strikethrough text component accepting child nodes directly. */
export function Strike(children: NativeChildren): TelegramNativeElement;
export function Strike(propsOrChildren: NativeStrikeProps | NativeChildren): TelegramNativeElement {
    if (
        propsOrChildren &&
        typeof propsOrChildren === 'object' &&
        !Array.isArray(propsOrChildren) &&
        ('children' in propsOrChildren || 'tagName' in propsOrChildren)
    ) {
        const { children, tagName = 's' } = propsOrChildren as NativeStrikeProps;
        return {
            type: tagName === 'strike' ? 'strike' : tagName === 'del' ? 'del' : 's',
            props: { children },
        };
    }
    return {
        type: 's',
        props: { children: propsOrChildren as NativeChildren },
    };
}
markTag(Strike, 's');

/**
 * Functional helper for strikethrough text without JSX: `strike('Hello')`.
 */
export const strike = (
    children: NativeChildren,
    tagName?: 's' | 'strike' | 'del',
): TelegramNativeElement => {
    return tagName ? Strike({ children, tagName }) : Strike(children);
};
markTag(strike, 's');

/** Alias for `<Strike>`. */
export const Strikethrough: typeof Strike = Strike;
/** Functional alias for `strike`. */
export const strikethrough: typeof strike = strike;

export default Strike;
