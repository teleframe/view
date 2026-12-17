/**
 * @fileoverview Universal JSX Runtime for @teleframe/view
 * Supports both Telegram Bot API Native and Rich Messages intrinsic tags
 * without per-file JSX import source pragmas.
 * @module @teleframe/view/jsx-runtime
 */

import type { TeleframeElement } from '../packages/core/lib/index.ts';
import {
    normalizeTimeFormat,
    normalizeTimestamp,
    TelegramSecurityError,
    TelegramValidationError,
    validateCodeLanguage,
} from '../packages/core/lib/index.ts';
import type {
    RichBaseTagProps,
    RichButtonRowTagProps,
    RichButtonTagProps,
    RichCheckboxTagProps,
    RichDetailsTagProps,
    RichLiTagProps,
    RichMapTagProps,
    RichMediaTagProps,
    RichOlTagProps,
    RichReferenceTagProps,
    RichTableCellTagProps,
    RichTableTagProps,
} from '../packages/rich/lib/jsx-types.ts';

/**
 * Intrinsic tag alias map normalizing both Native and Rich shorthand tags
 * to their canonical `tg-*` or HTML tag names.
 */
const INTRINSIC_TAG_ALIASES: Record<string, string> = {
    // Native aliases
    spoiler: 'tg-spoiler',
    emoji: 'tg-emoji',
    time: 'tg-time',
    quote: 'blockquote',
    break: 'br',
    newline: 'br',
    // Rich aliases
    voice: 'tg-voice',
    animation: 'tg-animation',
    document: 'tg-document',
    'button-row': 'tg-button-row',
    button: 'tg-button',
    thinking: 'tg-thinking',
    math: 'tg-math',
    'math-block': 'tg-math-block',
    collage: 'tg-collage',
    slideshow: 'tg-slideshow',
    map: 'tg-map',
    reference: 'tg-reference',
};

const withKey = (key: unknown): { key?: string | number | null } =>
    key !== undefined ? { key: key as string | number | null } : {};

/**
 * Common props shared by intrinsic tags in the universal JSX runtime.
 */
export interface UniversalBaseTagProps {
    /** Child elements or text nodes. */
    children?: unknown;
    /** Optional JSX reconciliation key. */
    key?: string | number | null;
}

/**
 * Props for `<span>` tags in the universal JSX runtime.
 */
export interface UniversalSpanTagProps extends UniversalBaseTagProps {
    /** Optional CSS class (e.g. `'tg-spoiler'`). */
    class?: string;
    /** React-style alias for `class`. */
    className?: string;
}

/**
 * Props for `<code>` tags in the universal JSX runtime.
 */
export interface UniversalCodeTagProps extends UniversalBaseTagProps {
    /** Optional programming language identifier. */
    language?: string;
    /** Optional CSS class (e.g. `'language-ts'`). */
    class?: string;
    /** React-style alias for `class`. */
    className?: string;
}

/**
 * Props for `<pre>` and `<codeblock>` tags in the universal JSX runtime.
 */
export interface UniversalPreTagProps extends UniversalBaseTagProps {
    /** Optional programming language identifier. */
    language?: string;
}

/**
 * Props for `<a>` hyperlink and named anchor tags in the universal JSX runtime.
 */
export interface UniversalAnchorTagProps extends UniversalBaseTagProps {
    /** Target URL (`http:`, `https:`, `tg:`, `mailto:`, `tel:`, or `#anchor`). */
    href?: string;
    /** Alias for `href`. */
    url?: string;
    /** Named anchor target identifier (Rich Messages). */
    name?: string;
}

/**
 * Props for `<link>` hyperlink or user mention tags in the universal JSX runtime.
 */
export interface UniversalLinkTagProps extends UniversalAnchorTagProps {
    /** Telegram numeric user ID for mention links. */
    userId?: number | string | bigint;
}

/**
 * Props for `<user>` inline mention tags in the universal JSX runtime.
 */
export interface UniversalUserTagProps extends UniversalBaseTagProps {
    /** Telegram numeric user ID. */
    id: number | string | bigint;
}

/**
 * Props for `<tg-emoji>` and `<emoji>` custom emoji tags in the universal JSX runtime.
 */
export interface UniversalEmojiTagProps extends UniversalBaseTagProps {
    /** Unique Telegram custom emoji identifier. */
    'emoji-id'?: string | number | bigint;
    /** Shorthand alias for `emoji-id`. */
    id?: string | number | bigint;
    /** CamelCase alias for `emoji-id`. */
    emojiId?: string | number | bigint;
}

/**
 * Props for `<tg-time>` and `<time>` formatted date/time tags in the universal JSX runtime.
 */
export interface UniversalTimeTagProps extends UniversalBaseTagProps {
    /** Unix timestamp in seconds or milliseconds. */
    unix?: string | number | bigint;
    /** Date instance, numeric string, or Unix timestamp shorthand. */
    date?: Date | string | number | bigint;
    /** Telegram date/time format string or human-readable alias. */
    format?: string;
}

/**
 * Props for `<blockquote>` and `<quote>` quotation tags in the universal JSX runtime.
 */
export interface UniversalBlockquoteTagProps extends UniversalBaseTagProps {
    /** Whether the quotation block is collapsible. */
    expandable?: boolean;
}

/**
 * Props for `<br>`, `<break>`, and `<newline>` line break tags in the universal JSX runtime.
 */
export interface UniversalBrTagProps {
    /** Number of consecutive line breaks (default: 1). */
    count?: number;
    /** Alias for `count`. */
    lines?: number;
    /** Serialization mode: newline character or `<br>` HTML tag. */
    as?: 'newline' | 'br';
    /** Optional JSX reconciliation key. */
    key?: string | number | null;
}

/**
 * Props for `<hr>` horizontal divider tags in the universal JSX runtime.
 */
export interface UniversalHrTagProps {
    /** Optional JSX reconciliation key. */
    key?: string | number | null;
}

/**
 * Fragment wrapper returning its inner children directly.
 */
export const Fragment = (props: {
    /** Child nodes wrapped by the fragment. */
    children?: unknown;
    /** Optional JSX reconciliation key. */
    key?: string | number | null;
}): unknown => props?.children ?? null;

/**
 * Creates and normalizes a universal TeleFrame virtual JSX element node
 * compatible with both Native and Rich rendering engines.
 */
export const jsx = (
    type: unknown,
    props: Record<string, unknown> | null,
    key?: unknown,
): TeleframeElement => {
    const resolvedType = typeof type === 'string' ? (INTRINSIC_TAG_ALIASES[type] ?? type) : type;
    const sourceProps = props ? { ...props } : {};

    // 1. Transform virtual <user id={...}> into <a href="tg://user?id=...">
    if (resolvedType === 'user') {
        const { id, children, ...rest } = sourceProps;
        if (id === undefined || id === null || String(id).trim() === '') {
            throw new TelegramValidationError('<user> requires a valid "id" prop.', {
                tagPath: 'user',
            });
        }
        const numId = Number(id);
        if (!Number.isSafeInteger(numId) || numId <= 0) {
            throw new TelegramSecurityError(
                `Invalid user ID: "${String(id)}". Telegram user ID must be a positive integer.`,
                { tagPath: 'user', actual: String(id) },
            );
        }
        return {
            type: 'a',
            props: { ...rest, href: `tg://user?id=${numId}`, children },
            ...withKey(key),
        };
    }

    // 2. Transform virtual <link userId={...} | href={...} | url={...}> into <a>
    if (resolvedType === 'link') {
        const { href, url, userId, children, ...rest } = sourceProps;
        if (userId !== undefined) {
            return jsx('user', { ...rest, id: userId, children }, key);
        }
        const resolvedHref = href ?? url;
        return {
            type: 'a',
            props: {
                ...rest,
                ...(resolvedHref !== undefined ? { href: resolvedHref } : {}),
                children,
            },
            ...withKey(key),
        };
    }

    // 3. Normalize <a url="..."> to <a href="..."> when href is omitted
    if (resolvedType === 'a') {
        if (sourceProps.url !== undefined && sourceProps.href === undefined) {
            sourceProps.href = sourceProps.url;
            delete sourceProps.url;
        }
        return {
            type: 'a',
            props: sourceProps,
            ...withKey(key),
        };
    }

    // 4. Transform virtual <mono> into inline <code>
    if (resolvedType === 'mono') {
        return {
            type: 'code',
            props: sourceProps,
            ...withKey(key),
        };
    }

    // 5. Normalize <emoji id|emojiId="..."> / <tg-emoji id|emojiId="..."> to emoji-id
    if (resolvedType === 'tg-emoji') {
        const { id, emojiId, 'emoji-id': attrEmojiId, ...rest } = sourceProps;
        const resolvedEmojiId = attrEmojiId ?? id ?? emojiId;
        return {
            type: 'tg-emoji',
            props: {
                ...rest,
                ...(resolvedEmojiId !== undefined ? { 'emoji-id': resolvedEmojiId } : {}),
            },
            ...withKey(key),
        };
    }

    // 6. Normalize date and format aliases on <tg-time> / <time>
    if (resolvedType === 'tg-time') {
        const { date, unix, format, ...rest } = sourceProps;
        const nextProps: Record<string, unknown> = { ...rest };
        if (unix !== undefined) {
            nextProps.unix = unix;
        } else if (date !== undefined) {
            nextProps.unix = normalizeTimestamp(date);
        }
        if (typeof format === 'string') {
            const normalizedFormat = normalizeTimeFormat(format);
            if (normalizedFormat !== undefined) {
                nextProps.format = normalizedFormat;
            }
        } else if (format !== undefined) {
            nextProps.format = format;
        }
        return {
            type: 'tg-time',
            props: nextProps,
            ...withKey(key),
        };
    }

    // 7. Transform <codeblock>, <code>, and <pre> with a language prop into <pre><code class="language-...">
    if (resolvedType === 'codeblock' || resolvedType === 'code' || resolvedType === 'pre') {
        const { language, children, ...rest } = sourceProps;
        const safeLang = language !== undefined ? validateCodeLanguage(language) : undefined;
        if (safeLang) {
            return {
                type: 'pre',
                props: {
                    ...rest,
                    children: {
                        type: 'code',
                        props: {
                            class: `language-${safeLang}`,
                            children,
                        },
                    },
                },
                ...withKey(key),
            };
        }
        return {
            type: resolvedType === 'codeblock' ? 'pre' : resolvedType,
            props: { ...rest, children },
            ...withKey(key),
        };
    }

    return {
        type: resolvedType as TeleframeElement['type'],
        props: sourceProps,
        ...withKey(key),
    };
};

/**
 * Creates static children JSX elements (aliased to `jsx`).
 */
export const jsxs: typeof jsx = jsx;

/**
 * Development JSX element factory (delegates to `jsx`).
 */
export const jsxDEV = (
    type: unknown,
    props: Record<string, unknown> | null,
    key?: unknown,
    _isStaticChildren?: boolean,
    _source?: unknown,
    _self?: unknown,
): TeleframeElement => jsx(type, props, key);

/**
 * Classic JSX factory function for `/** @jsx h * /` pragmas and direct calls.
 */
export const h = (
    type: unknown,
    props: Record<string, unknown> | null,
    ...children: unknown[]
): TeleframeElement => {
    const finalProps: Record<string, unknown> = props ? { ...props } : {};
    if (children.length === 1) {
        finalProps.children = children[0];
    } else if (children.length > 1) {
        finalProps.children = children;
    }
    const key = finalProps.key;
    if (key !== undefined) {
        delete finalProps.key;
    }
    return jsx(type, finalProps, key);
};

/**
 * Universal TypeScript JSX namespace merging all Native and Rich intrinsic tags.
 */
export namespace JSX {
    /** Return element type for universal TeleFrame JSX expressions. */
    export type Element = TeleframeElement<Record<string, unknown>, 'universal'>;

    /** Children attribute configuration for the JSX compiler. */
    export interface ElementChildrenAttribute {
        /** Child nodes property. */
        children: {};
    }

    /** Intrinsic HTML and `tg-*` elements recognized by the universal JSX runtime. */
    export interface IntrinsicElements {
        // --- Shared tags (Native & Rich) ---
        /** Bold text (`<b>`). */
        b: UniversalBaseTagProps;
        /** Bold text alias (`<strong>`). */
        strong: UniversalBaseTagProps;
        /** Italic text (`<i>`). */
        i: UniversalBaseTagProps;
        /** Italic text alias (`<em>`). */
        em: UniversalBaseTagProps;
        /** Underlined text (`<u>`). */
        u: UniversalBaseTagProps;
        /** Underlined text alias (`<ins>`). */
        ins: UniversalBaseTagProps;
        /** Strikethrough text (`<s>`). */
        s: UniversalBaseTagProps;
        /** Strikethrough text alias (`<strike>`). */
        strike: UniversalBaseTagProps;
        /** Strikethrough text alias (`<del>`). */
        del: UniversalBaseTagProps;
        /** Spoiler text (`<tg-spoiler>`). */
        'tg-spoiler': UniversalBaseTagProps;
        /** Unprefixed spoiler alias (`<spoiler>`). */
        spoiler: UniversalBaseTagProps;
        /** Inline span or legacy spoiler (`<span class="tg-spoiler">`). */
        span: UniversalSpanTagProps;
        /** Inline monospace code (`<code>`). */
        code: UniversalCodeTagProps;
        /** Preformatted code block (`<pre>`). */
        pre: UniversalPreTagProps;
        /** Hyperlink or named anchor (`<a>`). */
        a: UniversalAnchorTagProps;
        /** Custom animated emoji (`<tg-emoji>`). */
        'tg-emoji': UniversalEmojiTagProps;
        /** Unprefixed custom emoji alias (`<emoji>`). */
        emoji: UniversalEmojiTagProps;
        /** Formatted date and time (`<tg-time>`). */
        'tg-time': UniversalTimeTagProps;
        /** Unprefixed date and time alias (`<time>`). */
        time: UniversalTimeTagProps;
        /** Line break (`<br>`). */
        br: UniversalBrTagProps;
        /** Block quotation (`<blockquote>`). */
        blockquote: UniversalBlockquoteTagProps;

        // --- Native-specific tags ---
        /** Hyperlink or user mention alias (`<link>`). */
        link: UniversalLinkTagProps;
        /** Inline user mention (`<user id="...">`). */
        user: UniversalUserTagProps;
        /** Inline monospace alias (`<mono>`). */
        mono: UniversalBaseTagProps;
        /** Multi-line code block alias (`<codeblock>`). */
        codeblock: UniversalPreTagProps;
        /** Block quotation alias (`<quote>`). */
        quote: UniversalBlockquoteTagProps;
        /** Line break alias (`<break>`). */
        break: UniversalBrTagProps;
        /** Line break alias (`<newline>`). */
        newline: UniversalBrTagProps;

        // --- Rich-specific tags ---
        /** Highlighted text (`<mark>`). */
        mark: RichBaseTagProps;
        /** Subscript text (`<sub>`). */
        sub: RichBaseTagProps;
        /** Superscript text (`<sup>`). */
        sup: RichBaseTagProps;
        /** Citation / attribution (`<cite>`). */
        cite: RichBaseTagProps;
        /** Heading level 1 (`<h1>`). */
        h1: RichBaseTagProps;
        /** Heading level 2 (`<h2>`). */
        h2: RichBaseTagProps;
        /** Heading level 3 (`<h3>`). */
        h3: RichBaseTagProps;
        /** Heading level 4 (`<h4>`). */
        h4: RichBaseTagProps;
        /** Heading level 5 (`<h5>`). */
        h5: RichBaseTagProps;
        /** Heading level 6 (`<h6>`). */
        h6: RichBaseTagProps;
        /** Paragraph block (`<p>`). */
        p: RichBaseTagProps;
        /** Horizontal divider (`<hr>`). */
        hr: UniversalHrTagProps;
        /** Footer block (`<footer>`). */
        footer: RichBaseTagProps;
        /** Pull-quotation block (`<aside>`). */
        aside: RichBaseTagProps;
        /** Unordered list (`<ul>`). */
        ul: RichBaseTagProps;
        /** Ordered list (`<ol>`). */
        ol: RichOlTagProps;
        /** List item (`<li>`). */
        li: RichLiTagProps;
        /** Task list item (`<checkbox>`). */
        checkbox: RichCheckboxTagProps;
        /** Photo attachment (`<img>`). */
        img: RichMediaTagProps;
        /** Video attachment (`<video>`). */
        video: RichMediaTagProps;
        /** Audio attachment (`<audio>`). */
        audio: RichMediaTagProps;
        /** Voice note attachment (`<tg-voice>`). */
        'tg-voice': RichMediaTagProps;
        /** Alias for `<tg-voice>`. */
        voice: RichMediaTagProps;
        /** Animation attachment (`<tg-animation>`). */
        'tg-animation': RichMediaTagProps;
        /** Alias for `<tg-animation>`. */
        animation: RichMediaTagProps;
        /** Document attachment (`<tg-document>`). */
        'tg-document': RichMediaTagProps;
        /** Alias for `<tg-document>`. */
        document: RichMediaTagProps;
        /** Captioned media/map figure (`<figure>`). */
        figure: RichBaseTagProps;
        /** Figure caption (`<figcaption>`). */
        figcaption: RichBaseTagProps;
        /** Button row container (`<tg-button-row>`). */
        'tg-button-row': RichButtonRowTagProps;
        /** Alias for `<tg-button-row>`. */
        'button-row': RichButtonRowTagProps;
        /** Interactive button (`<tg-button>`). */
        'tg-button': RichButtonTagProps;
        /** Alias for `<tg-button>`. */
        button: RichButtonTagProps;
        /** Draft thinking block (`<tg-thinking>`). */
        'tg-thinking': RichBaseTagProps;
        /** Alias for `<tg-thinking>`. */
        thinking: RichBaseTagProps;
        /** Table block (`<table>`). */
        table: RichTableTagProps;
        /** Table row (`<tr>`). */
        tr: RichBaseTagProps;
        /** Table header cell (`<th>`). */
        th: RichTableCellTagProps;
        /** Table data cell (`<td>`). */
        td: RichTableCellTagProps;
        /** Table caption (`<caption>`). */
        caption: RichBaseTagProps;
        /** Collapsible disclosure block (`<details>`). */
        details: RichDetailsTagProps;
        /** Disclosure summary (`<summary>`). */
        summary: RichBaseTagProps;
        /** Inline LaTeX math (`<tg-math>`). */
        'tg-math': RichBaseTagProps;
        /** Alias for `<tg-math>`. */
        math: RichBaseTagProps;
        /** Block LaTeX math (`<tg-math-block>`). */
        'tg-math-block': RichBaseTagProps;
        /** Alias for `<tg-math-block>`. */
        'math-block': RichBaseTagProps;
        /** Media collage grid (`<tg-collage>`). */
        'tg-collage': RichBaseTagProps;
        /** Alias for `<tg-collage>`. */
        collage: RichBaseTagProps;
        /** Media slideshow (`<tg-slideshow>`). */
        'tg-slideshow': RichBaseTagProps;
        /** Alias for `<tg-slideshow>`. */
        slideshow: RichBaseTagProps;
        /** Embedded map (`<tg-map>`). */
        'tg-map': RichMapTagProps;
        /** Alias for `<tg-map>`. */
        map: RichMapTagProps;
        /** Footnote/reference marker (`<tg-reference>`). */
        'tg-reference': RichReferenceTagProps;
        /** Alias for `<tg-reference>`. */
        reference: RichReferenceTagProps;
    }
}
