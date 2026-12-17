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
    NativeLinkTagProps,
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
} from './tags/index.ts';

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
         * Unprefixed spoiler alias (`<spoiler>`). Equivalent to `<tg-spoiler>` / `<Spoiler>`.
         * @example `<spoiler>Secret</spoiler>`
         */
        spoiler: NativeTgSpoilerTagProps;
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
         * Hyperlink or user mention alias (`<link>`). Equivalent to `<Link>` / `link()`.
         * @example `<link href="https://example.com">Docs</link>`
         */
        link: NativeLinkTagProps;
        /**
         * Inline user mention (`<user id="...">`). Equivalent to `<User>` / `user()`.
         * @example `<user id={123456789}>Alice</user>`
         */
        user: NativeUserLinkTagProps;

        /**
         * Custom animated emoji (`<tg-emoji>`). Equivalent to `<Emoji>` / `emoji()`.
         * @example `<tg-emoji emoji-id="5368324170671202286">👍</tg-emoji>`
         */
        'tg-emoji': NativeTgEmojiTagProps;
        /**
         * Unprefixed custom emoji alias (`<emoji>`). Equivalent to `<tg-emoji>` / `<Emoji>`.
         * @example `<emoji id="5368324170671202286">👍</emoji>`
         */
        emoji: NativeEmojiTagProps;

        /**
         * Formatted date and time (`<tg-time>`). Equivalent to `<Time>` / `time()`.
         * @example `<tg-time unix={1718000000} format="r">today</tg-time>`
         */
        'tg-time': NativeTgTimeTagProps;
        /**
         * Unprefixed date and time alias (`<time>`). Equivalent to `<tg-time>` / `<Time>`.
         * @example `<time date={new Date()} format="relative" />`
         */
        time: NativeTgTimeTagProps;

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
         * Block quotation alias (`<quote>`). Equivalent to `<blockquote>` / `<Blockquote>`.
         * @example `<quote expandable>Quoted text</quote>`
         */
        quote: NativeBlockquoteTagProps;

        /**
         * Line break (`<br>`). Equivalent to `<Br>` / `br()`.
         * @example `<br count={2} />`
         */
        br: NativeBrTagProps;
        /**
         * Line break alias (`<break>`). Equivalent to `<br>` / `<Br>`.
         * @example `<break count={2} />`
         */
        break: NativeBrTagProps;
        /**
         * Line break alias (`<newline>`). Equivalent to `<br>` / `<Br>`.
         * @example `<newline />`
         */
        newline: NativeBrTagProps;
    }
}
