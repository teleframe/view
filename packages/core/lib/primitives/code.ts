/**
 * @fileoverview Code and preformatted block primitives (Code, Pre, CodeBlock)
 * @module @teleframe/view/core/primitives/code
 */

import type { TeleframeElement } from '../tree';
import { isPropsObject, type PrimitiveChildren } from './shared';

export interface CodeProps {
    language?: string;
    children?: PrimitiveChildren;
    key?: string | number | null;
}

export function Code(props: CodeProps): TeleframeElement;
export function Code(children: PrimitiveChildren): TeleframeElement;
export function Code(propsOrChildren: CodeProps | PrimitiveChildren): TeleframeElement {
    if (isPropsObject(propsOrChildren, ['children', 'language', 'key'])) {
        const { children, language, key } = propsOrChildren as CodeProps;
        if (language) {
            return {
                type: 'pre',
                props: {
                    children: {
                        type: 'code',
                        props: { class: `language-${language}`, children },
                    },
                },
                ...(key !== undefined ? { key } : {}),
            };
        }
        return {
            type: 'code',
            props: { children },
            ...(key !== undefined ? { key } : {}),
        };
    }
    return { type: 'code', props: { children: propsOrChildren } };
}
export const code = Code;

export interface PreProps {
    language?: string;
    children?: PrimitiveChildren;
    key?: string | number | null;
}

export function Pre(props: PreProps): TeleframeElement;
export function Pre(children: PrimitiveChildren): TeleframeElement;
export function Pre(propsOrChildren: PreProps | PrimitiveChildren): TeleframeElement {
    if (isPropsObject(propsOrChildren, ['children', 'language', 'key'])) {
        const { children, language, key } = propsOrChildren as PreProps;
        if (language) {
            return {
                type: 'pre',
                props: {
                    children: {
                        type: 'code',
                        props: { class: `language-${language}`, children },
                    },
                },
                ...(key !== undefined ? { key } : {}),
            };
        }
        return {
            type: 'pre',
            props: { children },
            ...(key !== undefined ? { key } : {}),
        };
    }
    return { type: 'pre', props: { children: propsOrChildren } };
}
export const pre = Pre;

export interface CodeBlockProps {
    language?: string;
    code?: string;
    children?: PrimitiveChildren;
    key?: string | number | null;
}

export function CodeBlock(props: CodeBlockProps): TeleframeElement;
export function CodeBlock(codeText: string, language?: string): TeleframeElement;
export function CodeBlock(
    propsOrCode: CodeBlockProps | string,
    language?: string,
): TeleframeElement {
    let content: unknown;
    let lang: string | undefined;
    let key: string | number | null | undefined;

    if (typeof propsOrCode === 'string') {
        content = propsOrCode;
        lang = language;
    } else {
        content = propsOrCode?.children ?? propsOrCode?.code;
        lang = propsOrCode?.language ?? language;
        key = propsOrCode?.key;
    }

    if (lang) {
        return {
            type: 'pre',
            props: {
                children: {
                    type: 'code',
                    props: { class: `language-${lang}`, children: content },
                },
            },
            ...(key !== undefined ? { key } : {}),
        };
    }

    return {
        type: 'pre',
        props: { children: content },
        ...(key !== undefined ? { key } : {}),
    };
}
export const codeblock = CodeBlock;
export const codeBlock = CodeBlock;
