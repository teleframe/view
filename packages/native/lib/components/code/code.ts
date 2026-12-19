/**
 * @fileoverview Inline code formatting component and function for Telegram messages
 * @module @teleframe/view/native/components/code/code
 */

import { markTag } from '@core';
import type { CodeChildren, TelegramNativeElement } from '../../tags/base.ts';
import type { Language } from '../../tags/languages.ts';
import type { NativeCodeProps } from './types.ts';

/**
 * Monospace code component rendering `<code>`.
 * Supports both JSX usage `<Code>text</Code>` and functional usage `Code('text')`.
 */
export function Code(props: NativeCodeProps): TelegramNativeElement;
/**
 * Functional overload rendering `<code>` from plain text children directly.
 */
export function Code(children: CodeChildren): TelegramNativeElement;
export function Code(propsOrChildren: NativeCodeProps | CodeChildren): TelegramNativeElement {
    if (
        propsOrChildren &&
        typeof propsOrChildren === 'object' &&
        !Array.isArray(propsOrChildren) &&
        ('children' in propsOrChildren || 'language' in propsOrChildren)
    ) {
        const { children, language } = propsOrChildren as NativeCodeProps;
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
            type: 'code',
            props: { children },
        };
    }
    return {
        type: 'code',
        props: { children: propsOrChildren as CodeChildren },
    };
}
markTag(Code, 'code');

/**
 * Functional helper for monospace code without JSX: `code('const x = 1')`.
 */
export const code = (children: CodeChildren, language?: Language): TelegramNativeElement => {
    return language ? Code({ children, language }) : Code(children);
};
markTag(code, 'code');

export default Code;
