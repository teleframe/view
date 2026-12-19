/**
 * @fileoverview Multi-line code block component for Telegram messages
 * @module @teleframe/view/native/components/codeblock/codeblock
 */

import { markTag } from '@core';
import type { TelegramNativeElement } from '../../tags/base.ts';
import type { NativeCodeblockProps } from './types.ts';

/**
 * Multi-line code block component with syntax highlighting.
 * Supports both JSX `<CodeBlock language="typescript">code</CodeBlock>` and functional `codeblock(code, 'typescript')`.
 *
 * @example
 * ```tsx
 * <CodeBlock language="ts">const x = 1;</CodeBlock>
 * codeblock('const x = 1;', 'ts')
 * ```
 */
export function CodeBlock(props: NativeCodeblockProps): TelegramNativeElement;
/** Multi-line code block component accepting source text and optional language directly. */
export function CodeBlock(code: string, language?: string): TelegramNativeElement;
export function CodeBlock(
    propsOrCode: NativeCodeblockProps | string,
    language?: string,
): TelegramNativeElement {
    let code: any;
    let lang: string | undefined;
    if (typeof propsOrCode === 'string') {
        code = propsOrCode;
        lang = language;
    } else {
        code = propsOrCode?.children;
        lang = propsOrCode?.language ?? language;
    }

    if (lang) {
        return {
            type: 'pre',
            props: {
                children: {
                    type: 'code',
                    props: {
                        class: `language-${lang}`,
                        children: code,
                    },
                },
            },
        };
    }

    return {
        type: 'pre',
        props: { children: code },
    };
}
markTag(CodeBlock, 'pre');

/**
 * Functional helper for code block without JSX: `codeblock('const x = 1;', 'typescript')`.
 */
export const codeBlock = (
    codeOrProps: string | NativeCodeblockProps,
    language?: string,
): TelegramNativeElement => {
    if (typeof codeOrProps === 'string') {
        return CodeBlock(codeOrProps, language);
    }
    return CodeBlock(codeOrProps);
};
markTag(codeBlock, 'pre');

/**
 * Shorthand alias for `<CodeBlock>`.
 */
export const Codeblock: typeof CodeBlock = CodeBlock;

/**
 * Functional shorthand alias for `codeBlock`.
 */
export const codeblock: typeof codeBlock = codeBlock;

export default CodeBlock;
