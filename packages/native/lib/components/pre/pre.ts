/**
 * @fileoverview Preformatted code block component and function for Telegram messages
 * @module @teleframe/view/native/components/pre/pre
 */

import { markTag } from '@core';
import type { NativeChildren, TelegramNativeElement } from '../../tags/base.ts';
import type { Language } from '../../tags/languages.ts';
import type { NativePreProps } from './types.ts';

/**
 * Preformatted code block component rendering `<pre>`.
 * Supports both JSX usage `<Pre>code</Pre>` and functional usage `Pre('code')`.
 */
export function Pre(props: NativePreProps): TelegramNativeElement;
/**
 * Functional overload rendering `<pre>` from child nodes directly.
 */
export function Pre(children: NativeChildren): TelegramNativeElement;
export function Pre(propsOrChildren: NativePreProps | NativeChildren): TelegramNativeElement {
    if (
        propsOrChildren &&
        typeof propsOrChildren === 'object' &&
        !Array.isArray(propsOrChildren) &&
        ('children' in propsOrChildren || 'language' in propsOrChildren)
    ) {
        const { children, language } = propsOrChildren as NativePreProps;
        if (language) {
            return {
                type: 'pre',
                props: {
                    children: {
                        type: 'code',
                        props: {
                            class: `language-${language}`,
                            children,
                        },
                    },
                },
            };
        }
        return {
            type: 'pre',
            props: { children },
        };
    }
    return {
        type: 'pre',
        props: { children: propsOrChildren as NativeChildren },
    };
}
markTag(Pre, 'pre');

/**
 * Functional helper for preformatted block without JSX: `pre('code', 'typescript')`.
 */
export const pre = (children: NativeChildren, language?: Language): TelegramNativeElement => {
    return language ? Pre({ children, language }) : Pre(children);
};
markTag(pre, 'pre');

export default Pre;
