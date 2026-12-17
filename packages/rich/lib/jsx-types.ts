/**
 * @fileoverview JSX namespace and intrinsic element declarations for @teleframe/view/rich
 * @module @teleframe/view/rich/jsx-types
 */

import type { TeleframeElement } from '@core';
import type { RichButtonStyle, RichButtonType } from './types/index.ts';

/** Valid child types accepted by Rich Message JSX elements. */
export type RichChildren = unknown;

/** Common props shared by Rich Message intrinsic tags and components. */
export interface RichBaseTagProps {
    /** Child elements or text nodes */
    children?: RichChildren;
    /** Optional JSX reconciliation key */
    key?: string | number | null;
}

/** Props for `<a>` / `<Link>` / `<Anchor>` elements. */
export interface RichLinkTagProps extends RichBaseTagProps {
    /** Target URL (`http:`, `https:`, `tg:`, `mailto:`, `tel:`, or `#anchor`) */
    href?: string;
    /** Alias for `href` */
    url?: string;
    /** Named anchor target identifier */
    name?: string;
}

/** Props for `<blockquote>` / `<Blockquote>` elements. */
export interface RichBlockquoteTagProps extends RichBaseTagProps {
    /** Whether the quotation block is collapsible */
    expandable?: boolean;
}

/** Props for Rich media elements (`<img>`, `<video>`, `<audio>`, `<Voice>`, `<Animation>`, `<Document>`). */
export interface RichMediaTagProps extends RichBaseTagProps {
    /** External HTTP(S) media URL */
    url?: string;
    /** Telegram `file_id` deduplicated into `media[]` */
    fileId?: string;
    /** Reserved attachment prop (currently unsupported) */
    attach?: unknown;
    /** Cover photo, video, or animation with a spoiler effect */
    spoiler?: boolean;
    /** HTML attribute alias for `spoiler` */
    'tg-spoiler'?: boolean;
}

/** Props for `<tg-button>` / `<Button>` interactive button elements. */
export interface RichButtonTagProps extends RichBaseTagProps {
    /** Interactive action type (default: `'callback_data'`) */
    type?: RichButtonType;
    /** Visual button color/emphasis style */
    style?: RichButtonStyle;
    /** Target URL for `url`, `web_app`, or `login_url` buttons */
    url?: string;
    /** Callback query payload for `callback_data` buttons */
    data?: string;
    /** Pre-filled inline query string */
    query?: string;
    /** Explicit button label or text payload for `copy_text` */
    text?: string;
    /** Forwarded message button text for `login_url` */
    forwardText?: string;
    /** Kebab-case alias for `forwardText` */
    'forward-text'?: string;
    /** Request permission to send messages for `login_url` */
    requestWriteAccess?: boolean;
    /** Kebab-case alias for `requestWriteAccess` */
    'request-write-access'?: boolean;
    /** Allow private user chats in `switch_inline_query_chosen_chat` */
    allowUserChats?: boolean;
    /** Kebab-case alias for `allowUserChats` */
    'allow-user-chats'?: boolean;
    /** Allow bot chats in `switch_inline_query_chosen_chat` */
    allowBotChats?: boolean;
    /** Kebab-case alias for `allowBotChats` */
    'allow-bot-chats'?: boolean;
    /** Allow group chats in `switch_inline_query_chosen_chat` */
    allowGroupChats?: boolean;
    /** Kebab-case alias for `allowGroupChats` */
    'allow-group-chats'?: boolean;
    /** Allow channel chats in `switch_inline_query_chosen_chat` */
    allowChannelChats?: boolean;
    /** Kebab-case alias for `allowChannelChats` */
    'allow-channel-chats'?: boolean;
}

/** Props for `<tg-button-row>` / `<ButtonRow>` elements. */
export interface RichButtonRowTagProps extends RichBaseTagProps {
    /** Horizontal alignment of buttons in the row */
    align?: 'left' | 'center' | 'right';
}

/** Props for `<ol>` / `<Ol>` ordered list elements. */
export interface RichOlTagProps extends RichBaseTagProps {
    /** Starting counter value */
    start?: number;
    /** List numbering marker style */
    type?: '1' | 'a' | 'A' | 'i' | 'I';
    /** Render list items in descending order */
    reversed?: boolean;
}

/** Props for `<checkbox>` / `<Checkbox>` task list item elements. */
export interface RichCheckboxTagProps extends RichBaseTagProps {
    /** Whether the task checkbox is checked */
    checked?: boolean;
}

/** Props for `<li>` / `<Li>` list item elements. */
export interface RichLiTagProps extends RichBaseTagProps {
    /** Explicit ordinal value override for ordered lists */
    value?: number;
    /** Per-item marker style override */
    type?: string;
}

/** Props for `<table>` / `<Table>` elements. */
export interface RichTableTagProps extends RichBaseTagProps {
    /** Render borders around table cells */
    bordered?: boolean;
    /** Alternate row background shading */
    striped?: boolean;
    /** Reduce cell padding for dense tables */
    compact?: boolean;
    /** Table caption text or inline nodes */
    caption?: RichChildren;
}

/** Props for `<th>` / `<td>` / `<Th>` / `<Td>` table cell elements. */
export interface RichTableCellTagProps extends RichBaseTagProps {
    /** Number of columns spanned by this cell */
    colspan?: number;
    /** Number of rows spanned by this cell */
    rowspan?: number;
    /** Horizontal cell text alignment */
    align?: 'left' | 'center' | 'right';
    /** Vertical cell content alignment */
    valign?: 'top' | 'middle' | 'bottom';
}

/** Props for `<details>` / `<Details>` collapsible disclosure elements. */
export interface RichDetailsTagProps extends RichBaseTagProps {
    /** Whether the disclosure block is expanded by default */
    open?: boolean;
    /** Summary heading text or inline nodes */
    summary?: RichChildren;
}

/** Props for `<tg-map>` / `<Map>` geographic map elements. */
export interface RichMapTagProps extends RichBaseTagProps {
    /** Latitude in degrees (`-90..90`) */
    lat: number;
    /** Longitude in degrees (`-180..180`) */
    long: number;
    /** Map zoom level (`0..24`) */
    zoom?: number;
    /** Map viewport width in pixels (`0..10000`, width + height <= 10000, ratio <= 20) */
    width?: number;
    /** Map viewport height in pixels (`0..10000`, width + height <= 10000, ratio <= 20) */
    height?: number;
    /** Optional map caption text or inline nodes */
    caption?: RichChildren;
}

/** Props for `<tg-reference>` / `<Reference>` footnote marker elements. */
export interface RichReferenceTagProps extends RichBaseTagProps {
    /** Target reference or anchor identifier */
    name: string;
}

/** TypeScript JSX namespace for `@teleframe/view/rich`. */
export namespace JSX {
    /** Compiled JSX element type accepting universal and Rich-branded elements. */
    export type Element = TeleframeElement<Record<string, unknown>, 'universal' | 'rich'>;

    /** JSX children attribute configuration. */
    export interface ElementChildrenAttribute {
        /** Child nodes property */
        children: {};
    }

    /** Intrinsic HTML and `tg-*` elements supported in Rich JSX trees. */
    export interface IntrinsicElements {
        /** Bold text (`<b>`). Equivalent to `<Bold>` / `bold()`. @example `<b>Important</b>` */
        b: RichBaseTagProps;
        /** Bold text alias (`<strong>`). Equivalent to `<b>` / `<Bold>`. @example `<strong>Important</strong>` */
        strong: RichBaseTagProps;
        /** Italic text (`<i>`). Equivalent to `<Italic>` / `italic()`. @example `<i>Note</i>` */
        i: RichBaseTagProps;
        /** Italic text alias (`<em>`). Equivalent to `<i>` / `<Italic>`. @example `<em>Note</em>` */
        em: RichBaseTagProps;
        /** Underlined text (`<u>`). Equivalent to `<Underline>` / `underline()`. @example `<u>Underlined</u>` */
        u: RichBaseTagProps;
        /** Underlined text alias (`<ins>`). Equivalent to `<u>` / `<Underline>`. @example `<ins>Added</ins>` */
        ins: RichBaseTagProps;
        /** Strikethrough text (`<s>`). Equivalent to `<Strike>` / `strike()`. @example `<s>Old</s>` */
        s: RichBaseTagProps;
        /** Strikethrough text alias (`<strike>`). Equivalent to `<s>` / `<Strike>`. @example `<strike>Old</strike>` */
        strike: RichBaseTagProps;
        /** Strikethrough text alias (`<del>`). Equivalent to `<s>` / `<Strike>`. @example `<del>Removed</del>` */
        del: RichBaseTagProps;
        /** Spoiler text (`<tg-spoiler>`). Alias: `<spoiler>`. Component: `<Spoiler>`. @example `<tg-spoiler>Secret</tg-spoiler>` */
        'tg-spoiler': RichBaseTagProps;
        /** Inline span or `<span class="tg-spoiler">`. @example `<span class="tg-spoiler">Secret</span>` */
        span: RichBaseTagProps & {
            class?: string;
            className?: string;
        };
        /** Inline monospace code (`<code>`). Equivalent to `<Code>` / `code()`. @example `<code>npm test</code>` */
        code: RichBaseTagProps & {
            language?: string;
            class?: string;
            className?: string;
        };
        /** Preformatted code block (`<pre>`). Equivalent to `<Pre>` / `pre()`. @example `<pre language="ts">const x = 1;</pre>` */
        pre: RichBaseTagProps & { language?: string };
        /** Hyperlink or named anchor (`<a>`). Equivalent to `<Link>` / `link()`. @example `<a href="https://example.com">Docs</a>` */
        a: RichLinkTagProps;
        /** Custom animated emoji (`<tg-emoji>`). Alias: `<emoji>`. Component: `<Emoji>`. @example `<tg-emoji emoji-id="5368324170671202286">👍</tg-emoji>` */
        'tg-emoji': RichBaseTagProps & {
            /** Telegram custom emoji identifier (digits only) */
            'emoji-id'?: string | number | bigint;
            /** CamelCase alias for `emoji-id` */
            emojiId?: string | number | bigint;
            /** Shorthand alias for `emoji-id` */
            id?: string | number | bigint;
        };
        /** Formatted date/time (`<tg-time>`). Alias: `<time>`. Component: `<Time>`. @example `<tg-time unix={1718000000} format="r">today</tg-time>` */
        'tg-time': RichBaseTagProps & {
            /** Unix timestamp in seconds */
            unix?: string | number | bigint;
            /** Date value alias normalized to `unix` */
            date?: string | number | bigint | Date;
            /** Optional Telegram date/time format token */
            format?: string;
        };
        /** Line break (`<br>`). Equivalent to `<Br>` / `br()`. @example `<br count={2} />` */
        br: { count?: number; lines?: number; as?: 'newline' | 'br' };
        /** Highlighted text (`<mark>`). Equivalent to `<Mark>` / `mark()`. @example `<mark>Highlighted</mark>` */
        mark: RichBaseTagProps;
        /** Subscript text (`<sub>`). Equivalent to `<Sub>` / `sub()`. @example `H<sub>2</sub>O` */
        sub: RichBaseTagProps;
        /** Superscript text (`<sup>`). Equivalent to `<Sup>` / `sup()`. @example `x<sup>2</sup>` */
        sup: RichBaseTagProps;
        /** Citation / attribution (`<cite>`). Equivalent to `<Cite>` / `cite()`. @example `<cite>Release Notes</cite>` */
        cite: RichBaseTagProps;
        /** Heading level 1 (`<h1>`). Equivalent to `<H1>` / `h1()`. @example `<h1>Overview</h1>` */
        h1: RichBaseTagProps;
        /** Heading level 2 (`<h2>`). Equivalent to `<H2>` / `h2()`. @example `<h2>Setup</h2>` */
        h2: RichBaseTagProps;
        /** Heading level 3 (`<h3>`). Equivalent to `<H3>` / `h3()`. @example `<h3>Options</h3>` */
        h3: RichBaseTagProps;
        /** Heading level 4 (`<h4>`). Equivalent to `<H4>` / `h4()`. @example `<h4>Details</h4>` */
        h4: RichBaseTagProps;
        /** Heading level 5 (`<h5>`). Equivalent to `<H5>` / `h5()`. @example `<h5>Notes</h5>` */
        h5: RichBaseTagProps;
        /** Heading level 6 (`<h6>`). Equivalent to `<H6>` / `h6()`. @example `<h6>Footnote</h6>` */
        h6: RichBaseTagProps;
        /** Paragraph block (`<p>`). Equivalent to `<P>` / `p()`. @example `<p>Status: OK</p>` */
        p: RichBaseTagProps;
        /** Horizontal divider (`<hr>`). Equivalent to `<Hr>` / `hr()`. @example `<hr />` */
        hr: { key?: string | number | null };
        /** Footer block (`<footer>`). Equivalent to `<Footer>` / `footer()`. @example `<footer>Updated 2m ago</footer>` */
        footer: RichBaseTagProps;
        /** Quotation block (`<blockquote>`). Equivalent to `<Blockquote>` / `blockquote()`. @example `<blockquote expandable>Quoted text</blockquote>` */
        blockquote: RichBlockquoteTagProps;
        /** Pull-quotation block (`<aside>`). Equivalent to `<Aside>` / `aside()`. @example `<aside>Key takeaway</aside>` */
        aside: RichBaseTagProps;
        /** Unordered list (`<ul>`). Equivalent to `<Ul>` / `ul()`. @example `<ul><li>Item</li></ul>` */
        ul: RichBaseTagProps;
        /** Ordered list (`<ol>`). Equivalent to `<Ol>` / `ol()`. @example `<ol start={1}><li>First</li></ol>` */
        ol: RichOlTagProps;
        /** List item (`<li>`). Equivalent to `<Li>` / `li()`. @example `<li>Item</li>` */
        li: RichLiTagProps;
        /** Task list item (`<checkbox>`). Equivalent to `<Checkbox>` / `checkbox()`. Standalone element (forbidden inside `<ul>`, `<ol>`, `<li>`); consecutive items group into `<ul><li><input type="checkbox">...</li></ul>`. @example `<checkbox checked>Done</checkbox>` */
        checkbox: RichCheckboxTagProps;
        /** Photo attachment (`<img>`). Equivalent to `<Img>` / `img()`. @example `<img url="https://example.com/photo.jpg" />` */
        img: RichMediaTagProps;
        /** Video attachment (`<video>`). Equivalent to `<Video>` / `video()`. @example `<video url="https://example.com/clip.mp4" />` */
        video: RichMediaTagProps;
        /** Audio attachment (`<audio>`). Equivalent to `<Audio>` / `audio()`. @example `<audio url="https://example.com/track.mp3" />` */
        audio: RichMediaTagProps;
        /** Voice note attachment (`<tg-voice>`). Alias: `<voice>`. Component: `<Voice>`. @example `<tg-voice fileId="AwAC..." />` */
        'tg-voice': RichMediaTagProps;
        /** Animation attachment (`<tg-animation>`). Alias: `<animation>`. Component: `<Animation>`. @example `<tg-animation url="https://example.com/anim.mp4" />` */
        'tg-animation': RichMediaTagProps;
        /** Document attachment (`<tg-document>`). Alias: `<document>`. Component: `<Document>`. @example `<tg-document fileId="BQAC..." />` */
        'tg-document': RichMediaTagProps;
        /** Captioned media/map figure (`<figure>`). Equivalent to `<Figure>` / `figure()`. @example `<figure><img url="..." /><figcaption>Chart</figcaption></figure>` */
        figure: RichBaseTagProps;
        /** Figure caption (`<figcaption>`). Equivalent to `<Figcaption>` / `figcaption()`. @example `<figcaption>Latency</figcaption>` */
        figcaption: RichBaseTagProps;
        /**
         * Button row container (`<tg-button-row>`). Alias: `<button-row>`. Component: `<ButtonRow>`.
         * @example
         * ```tsx
         * <tg-button-row align="center">
         *     <tg-button type="callback_data" data="ack" style="success">OK</tg-button>
         * </tg-button-row>
         * ```
         */
        'tg-button-row': RichButtonRowTagProps;
        /**
         * Interactive button (`<tg-button>`). Alias: `<button>`. Component: `<Button>`.
         * @example
         * ```tsx
         * <tg-button type="callback_data" data="confirm" style="primary">Confirm</tg-button>
         * <tg-button type="url" url="https://example.com" style="link">Open</tg-button>
         * ```
         */
        'tg-button': RichButtonTagProps;
        /** Draft thinking block (`<tg-thinking>`). Alias: `<thinking>`. Component: `<Thinking>`. Requires `{ draft: true }`. @example `<tg-thinking>Checking...</tg-thinking>` */
        'tg-thinking': RichBaseTagProps;
        /** Table block (`<table>`). Equivalent to `<Table>` / `table()`. @example `<table bordered striped><tr><th>Name</th></tr></table>` */
        table: RichTableTagProps;
        /** Table row (`<tr>`). Equivalent to `<Tr>` / `tr()`. @example `<tr><td>API</td></tr>` */
        tr: RichBaseTagProps;
        /** Table header cell (`<th>`). Equivalent to `<Th>` / `th()`. @example `<th align="right">p95</th>` */
        th: RichTableCellTagProps;
        /** Table data cell (`<td>`). Equivalent to `<Td>` / `td()`. @example `<td colspan={2}>Summary</td>` */
        td: RichTableCellTagProps;
        /** Table caption (`<caption>`). Equivalent to `<Caption>` / `caption()`. @example `<caption>Service Latency</caption>` */
        caption: RichBaseTagProps;
        /** Collapsible disclosure block (`<details>`). Equivalent to `<Details>` / `details()`. @example `<details open><summary>Logs</summary><p>OK</p></details>` */
        details: RichDetailsTagProps;
        /** Disclosure summary (`<summary>`). Equivalent to `<Summary>` / `summary()`. @example `<summary>Logs</summary>` */
        summary: RichBaseTagProps;
        /** Inline LaTeX math (`<tg-math>`). Alias: `<math>`. Component: `<Math>`. @example `<tg-math>E = mc^2</tg-math>` */
        'tg-math': RichBaseTagProps;
        /** Block LaTeX math (`<tg-math-block>`). Alias: `<math-block>`. Component: `<MathBlock>`. @example `<tg-math-block>\sum_{i=1}^n i</tg-math-block>` */
        'tg-math-block': RichBaseTagProps;
        /** Media collage grid (`<tg-collage>`). Alias: `<collage>`. Component: `<Collage>`. @example `<tg-collage><img url="..." /><img url="..." /></tg-collage>` */
        'tg-collage': RichBaseTagProps;
        /** Media slideshow (`<tg-slideshow>`). Alias: `<slideshow>`. Component: `<Slideshow>`. @example `<tg-slideshow><img url="..." /><img url="..." /></tg-slideshow>` */
        'tg-slideshow': RichBaseTagProps;
        /** Embedded map (`<tg-map>`). Alias: `<map>`. Component: `<Map>`. @example `<tg-map lat={55.7558} long={37.6173} zoom={12} />` */
        'tg-map': RichMapTagProps;
        /** Footnote/reference marker (`<tg-reference>`). Alias: `<reference>`. Component: `<Reference>`. @example `<tg-reference name="note-1">1</tg-reference>` */
        'tg-reference': RichReferenceTagProps;
        /** Alias for `<tg-spoiler>`. Equivalent to `<Spoiler>` / `spoiler()`. @example `<spoiler>Secret</spoiler>` */
        spoiler: RichBaseTagProps;
        /** Alias for `<tg-emoji>`. Equivalent to `<Emoji>` / `emoji()`. @example `<emoji emoji-id="5368324170671202286">👍</emoji>` */
        emoji: RichBaseTagProps & {
            /** Telegram custom emoji identifier (digits only) */
            'emoji-id'?: string | number | bigint;
            /** CamelCase alias for `emoji-id` */
            emojiId?: string | number | bigint;
            /** Shorthand alias for `emoji-id` */
            id?: string | number | bigint;
        };
        /** Alias for `<tg-time>`. Equivalent to `<Time>` / `time()`. @example `<time unix={1718000000} format="r">today</time>` */
        time: RichBaseTagProps & {
            /** Unix timestamp in seconds */
            unix?: string | number | bigint;
            /** Date value alias normalized to `unix` */
            date?: string | number | bigint | Date;
            /** Optional Telegram date/time format token */
            format?: string;
        };
        /** Alias for `<tg-voice>`. Equivalent to `<Voice>` / `voice()`. @example `<voice fileId="AwAC..." />` */
        voice: RichMediaTagProps;
        /** Alias for `<tg-animation>`. Equivalent to `<Animation>` / `animation()`. @example `<animation url="https://example.com/anim.mp4" />` */
        animation: RichMediaTagProps;
        /** Alias for `<tg-document>`. Equivalent to `<Document>` / `document()`. @example `<document fileId="BQAC..." />` */
        document: RichMediaTagProps;
        /** Alias for `<tg-button-row>`. Equivalent to `<ButtonRow>` / `buttonRow()`. @example `<button-row align="center"><button type="url" url="https://example.com">Open</button></button-row>` */
        'button-row': RichButtonRowTagProps;
        /**
         * Alias for `<tg-button>`. Equivalent to `<Button>` / `button()`.
         * @example
         * ```tsx
         * <button type="callback_data" data="ack" style="success">OK</button>
         * <button type="copy_text" text="PROMO-2026" style="primary">Copy</button>
         * ```
         */
        button: RichButtonTagProps;
        /** Alias for `<tg-thinking>`. Equivalent to `<Thinking>` / `thinking()`. Requires `{ draft: true }`. @example `<thinking>Checking...</thinking>` */
        thinking: RichBaseTagProps;
        /** Alias for `<tg-math>`. Equivalent to `<Math>` / `math()`. @example `<math>a^2 + b^2 = c^2</math>` */
        math: RichBaseTagProps;
        /** Alias for `<tg-math-block>`. Equivalent to `<MathBlock>` / `mathBlock()`. @example `<math-block>\int_0^1 x\,dx</math-block>` */
        'math-block': RichBaseTagProps;
        /** Alias for `<tg-collage>`. Equivalent to `<Collage>` / `collage()`. @example `<collage><img url="..." /><img url="..." /></collage>` */
        collage: RichBaseTagProps;
        /** Alias for `<tg-slideshow>`. Equivalent to `<Slideshow>` / `slideshow()`. @example `<slideshow><img url="..." /><img url="..." /></slideshow>` */
        slideshow: RichBaseTagProps;
        /** Alias for `<tg-map>`. Equivalent to `<Map>` / `map()`. @example `<map lat={55.7558} long={37.6173} zoom={12} />` */
        map: RichMapTagProps;
        /** Alias for `<tg-reference>`. Equivalent to `<Reference>` / `reference()`. @example `<reference name="note-1">1</reference>` */
        reference: RichReferenceTagProps;
    }
}
