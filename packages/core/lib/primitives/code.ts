/**
 * @fileoverview Code and preformatted block primitives (Code, Pre, CodeBlock)
 * @module @teleframe/view/core/primitives/code
 */

import type { TeleframeElement } from '../tree';
import { isPropsObject, type PrimitiveChildren } from './shared';

/** Properties for `<Code>` inline or language-highlighted code primitive. */
export interface CodeProps {
    /** Optional programming language identifier (promotes to `<pre><code class="language-...">`) */
    language?: string;
    /** Plain code content */
    children?: PrimitiveChildren;
    /** Optional reconciliation key */
    key?: string | number | null;
}

/** Inline monospace code component (`<code>`), or `<pre><code class="language-...">` when `language` is set. */
export function Code(props: CodeProps): TeleframeElement;
/** Inline monospace code component accepting child nodes directly. */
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
/** Functional helper for `<Code>`. */
export const code: typeof Code = Code;

/** Properties for `<Pre>` preformatted code block primitive. */
export interface PreProps {
    /** Optional programming language identifier for syntax highlighting */
    language?: string;
    /** Preformatted code content */
    children?: PrimitiveChildren;
    /** Optional reconciliation key */
    key?: string | number | null;
}

/** Preformatted code block component (`<pre>`). */
export function Pre(props: PreProps): TeleframeElement;
/** Preformatted code block component accepting child nodes directly. */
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
/** Functional helper for `<Pre>`. */
export const pre: typeof Pre = Pre;

/** Properties for `<CodeBlock>` multi-line code block primitive. */
export interface CodeBlockProps {
    /** Optional programming language identifier for syntax highlighting */
    language?: string;
    /** Code string alternative to `children` */
    code?: string;
    /** Preformatted code content */
    children?: PrimitiveChildren;
    /** Optional reconciliation key */
    key?: string | number | null;
}

/** Multi-line preformatted code block component (`<pre>`). */
export function CodeBlock(props: CodeBlockProps): TeleframeElement;
/** Multi-line preformatted code block component accepting source text and optional language directly. */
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
/** Functional helper for `<CodeBlock>`. */
export const codeblock: typeof CodeBlock = CodeBlock;
/** Camel-case alias for `codeblock`. */
export const codeBlock: typeof CodeBlock = CodeBlock;
