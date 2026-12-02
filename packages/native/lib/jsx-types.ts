/**
 * @fileoverview JSX namespace and intrinsic element declarations for Telegram Native JSX runtime
 * @module @teleframe/view/native/jsx-runtime/types
 */

import type {
    NativeBlockquoteTagProps,
    NativeBrTagProps,
    NativeBTagProps,
    NativeCodeblockTagProps,
    NativeCodeTagProps,
    NativeDefaultLinkTagProps,
    NativeDelTagProps,
    NativeEmojiTagProps,
    NativeEmTagProps,
    NativeInsTagProps,
    NativeITagProps,
    NativeMonoTagProps,
    NativePreTagProps,
    NativeSpoilerSpanTagProps,
    NativeSTagProps,
    NativeStrikeTagProps,
    NativeStrongTagProps,
    NativeTgEmojiTagProps,
    NativeTgSpoilerTagProps,
    NativeTgTimeTagProps,
    NativeUserLinkTagProps,
    NativeUTagProps,
    TelegramNativeElement,
} from './tags';

/**
 * JSX namespace and intrinsic element types for Telegram Native markup.
 */
export namespace JSX {
    /**
     * Return element type for Telegram Native JSX expressions.
     */
    export type Element = TelegramNativeElement;

    /**
     * Children attribute configuration for JSX compiler.
     */
    export interface ElementChildrenAttribute {
        /** Child nodes property */
        children: {};
    }

    /**
     * Intrinsic HTML tags recognized by Telegram Bot API HTML formatting mode.
     */
    export interface IntrinsicElements {
        /** Bold text (`<b>`) */
        b: NativeBTagProps;
        /** Strong bold text (`<strong>`) */
        strong: NativeStrongTagProps;

        /** Italic text (`<i>`) */
        i: NativeITagProps;
        /** Emphasized italic text (`<em>`) */
        em: NativeEmTagProps;

        /** Underlined text (`<u>`) */
        u: NativeUTagProps;
        /** Inserted underlined text (`<ins>`) */
        ins: NativeInsTagProps;

        /** Strikethrough text (`<s>`) */
        s: NativeSTagProps;
        /** Legacy strikethrough text (`<strike>`) */
        strike: NativeStrikeTagProps;
        /** Deleted strikethrough text (`<del>`) */
        del: NativeDelTagProps;

        /** Spoiler text (`<tg-spoiler>`) */
        'tg-spoiler': NativeTgSpoilerTagProps;
        /** Legacy spoiler span (`<span class="tg-spoiler">`) */
        span: NativeSpoilerSpanTagProps;

        /** Hyperlink (`<a href="...">`) */
        a: NativeDefaultLinkTagProps;
        /** Inline user mention (`<user id="...">`) */
        user: NativeUserLinkTagProps;

        /** Custom animated emoji (`<tg-emoji>`) */
        'tg-emoji': NativeEmojiTagProps;

        /** Formatted date and time (`<tg-time>`) */
        'tg-time': NativeTgTimeTagProps;

        /** Inline monospace text (`<mono>`) */
        mono: NativeMonoTagProps;

        /** Inline code (`<code>`) */
        code: NativeCodeTagProps;
        /** Multi-line code block (`<codeblock>`) */
        codeblock: NativeCodeblockTagProps;
        /** Preformatted block (`<pre>`) */
        pre: NativePreTagProps;

        /** Block quotation (`<blockquote>`) */
        blockquote: NativeBlockquoteTagProps;

        /** Line break (`<br>`) */
        br: NativeBrTagProps;
    }
}
