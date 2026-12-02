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
        /**
         * Bold text (`<b>`). Equivalent to `<Bold>` / `bold()`.
         * @example `<b>Important</b>`
         */
        b: NativeBTagProps;
        /**
         * Bold text alias (`<strong>`). Equivalent to `<b>` / `<Bold>`.
         * @example `<strong>Important</strong>`
         */
        strong: NativeStrongTagProps;

        /**
         * Italic text (`<i>`). Equivalent to `<Italic>` / `italic()`.
         * @example `<i>Note</i>`
         */
        i: NativeITagProps;
        /**
         * Italic text alias (`<em>`). Equivalent to `<i>` / `<Italic>`.
         * @example `<em>Note</em>`
         */
        em: NativeEmTagProps;

        /**
         * Underlined text (`<u>`). Equivalent to `<Underline>` / `underline()`.
         * @example `<u>Underlined</u>`
         */
        u: NativeUTagProps;
        /**
         * Underlined text alias (`<ins>`). Equivalent to `<u>` / `<Underline>`.
         * @example `<ins>Added</ins>`
         */
        ins: NativeInsTagProps;

        /**
         * Strikethrough text (`<s>`). Equivalent to `<Strike>` / `strike()`.
         * @example `<s>Deprecated</s>`
         */
        s: NativeSTagProps;
        /**
         * Strikethrough text alias (`<strike>`). Equivalent to `<s>` / `<Strike>`.
         * @example `<strike>Old price</strike>`
         */
        strike: NativeStrikeTagProps;
        /**
         * Strikethrough text alias (`<del>`). Equivalent to `<s>` / `<Strike>`.
         * @example `<del>Removed</del>`
         */
        del: NativeDelTagProps;

        /**
         * Spoiler text (`<tg-spoiler>`). Equivalent to `<Spoiler>` / `spoiler()`.
         * @example `<tg-spoiler>Secret</tg-spoiler>`
         */
        'tg-spoiler': NativeTgSpoilerTagProps;
        /**
         * Legacy spoiler span (`<span class="tg-spoiler">`). Equivalent to `<tg-spoiler>` / `<Spoiler>`.
         * @example `<span class="tg-spoiler">Secret</span>`
         */
        span: NativeSpoilerSpanTagProps;

        /**
         * Hyperlink (`<a href="...">`). Equivalent to `<Link>` / `link()`.
         * @example `<a href="https://example.com">Docs</a>`
         */
        a: NativeDefaultLinkTagProps;
        /**
         * Inline user mention (`<user id="...">`). Equivalent to `<User>` / `user()`.
         * @example `<user id={123456789}>Alice</user>`
         */
        user: NativeUserLinkTagProps;

        /**
         * Custom animated emoji (`<tg-emoji>`). Equivalent to `<Emoji>` / `emoji()`.
         * @example `<tg-emoji emoji-id="5368324170671202286">👍</tg-emoji>`
         */
        'tg-emoji': NativeEmojiTagProps;

        /**
         * Formatted date and time (`<tg-time>`). Equivalent to `<Time>` / `time()`.
         * @example `<tg-time unix={1718000000} format="r">today</tg-time>`
         */
        'tg-time': NativeTgTimeTagProps;

        /**
         * Inline monospace text (`<mono>`). Equivalent to `<Mono>` / `mono()`.
         * @example `<mono>API_KEY</mono>`
         */
        mono: NativeMonoTagProps;

        /**
         * Inline code (`<code>`). Equivalent to `<Code>` / `code()`.
         * @example `<code>npm test</code>`
         */
        code: NativeCodeTagProps;
        /**
         * Multi-line code block (`<codeblock>`). Equivalent to `<CodeBlock>` / `codeblock()`.
         * @example `<codeblock language="ts">const x = 1;</codeblock>`
         */
        codeblock: NativeCodeblockTagProps;
        /**
         * Preformatted block (`<pre>`). Equivalent to `<Pre>` / `pre()`.
         * @example `<pre><code class="language-ts">const x = 1;</code></pre>`
         */
        pre: NativePreTagProps;

        /**
         * Block quotation (`<blockquote>`). Equivalent to `<Blockquote>` / `blockquote()`.
         * @example `<blockquote expandable>Quoted text</blockquote>`
         */
        blockquote: NativeBlockquoteTagProps;

        /**
         * Line break (`<br>`). Equivalent to `<Br>` / `br()`.
         * @example `<br count={2} />`
         */
        br: NativeBrTagProps;
    }
}
