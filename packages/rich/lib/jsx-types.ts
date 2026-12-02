/**
 * @fileoverview JSX namespace and intrinsic element declarations for @teleframe/view/rich
 * @module @teleframe/view/rich/jsx-types
 */

import type { TeleframeElement } from '@core';
import type { RichButtonStyle, RichButtonType } from './types';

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

/** Props for `<li>` / `<Li>` list item elements. */
export interface RichLiTagProps extends RichBaseTagProps {
    /** Explicit ordinal value override for ordered lists */
    value?: number;
    /** Per-item marker style override */
    type?: string;
    /** Task list checkbox state (`true` = checked, `false` = unchecked) */
    checked?: boolean;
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

/** Props for `<tg-map>` / `` geographic map elements. */
export interface RichMapTagProps extends RichBaseTagProps {
    /** Latitude in degrees (`-90..90`) */
    lat: number;
    /** Longitude in degrees (`-180..180`) */
    long: number;
    /** Map zoom level (`1..20`) */
    zoom?: number;
}

/** Props for `<tg-reference>` / `<Reference>` footnote marker elements. */
export interface RichReferenceTagProps extends RichBaseTagProps {
    /** Target reference or anchor identifier */
    name: string;
}

/** TypeScript JSX namespace for `@teleframe/view/rich`. */
export namespace JSX {
    /** Compiled JSX element type. */
    export type Element = TeleframeElement;

    /** JSX children attribute configuration. */
    export interface ElementChildrenAttribute {
        /** Child nodes property */
        children: {};
    }

    /** Intrinsic HTML and `tg-*` elements supported in Rich JSX trees. */
    export interface IntrinsicElements {
        /** Bold text */ b: RichBaseTagProps;
        /** Strong bold text */ strong: RichBaseTagProps;
        /** Italic text */ i: RichBaseTagProps;
        /** Emphasized italic text */ em: RichBaseTagProps;
        /** Underlined text */ u: RichBaseTagProps;
        /** Inserted underlined text */ ins: RichBaseTagProps;
        /** Strikethrough text */ s: RichBaseTagProps;
        /** Strikethrough text */ strike: RichBaseTagProps;
        /** Deleted strikethrough text */ del: RichBaseTagProps;
        /** Spoiler text */ 'tg-spoiler': RichBaseTagProps;
        /** Inline span or `<span class="tg-spoiler">` */ span: RichBaseTagProps & {
            class?: string;
            className?: string;
        };
        /** Inline monospace code */ code: RichBaseTagProps & {
            language?: string;
            class?: string;
            className?: string;
        };
        /** Preformatted code block */ pre: RichBaseTagProps & { language?: string };
        /** Hyperlink or named anchor */ a: RichLinkTagProps;
        /** Custom animated emoji */ 'tg-emoji': RichBaseTagProps & {
            'emoji-id': string | number | bigint;
        };
        /** Formatted date/time */ 'tg-time': RichBaseTagProps & {
            unix: string | number | bigint;
            format?: string;
        };
        /** Line break */ br: { count?: number; lines?: number; as?: 'newline' | 'br' };
        /** Highlighted text */ mark: RichBaseTagProps;
        /** Subscript text */ sub: RichBaseTagProps;
        /** Superscript text */ sup: RichBaseTagProps;
        /** Citation / attribution */ cite: RichBaseTagProps;
        /** Heading level 1 */ h1: RichBaseTagProps;
        /** Heading level 2 */ h2: RichBaseTagProps;
        /** Heading level 3 */ h3: RichBaseTagProps;
        /** Heading level 4 */ h4: RichBaseTagProps;
        /** Heading level 5 */ h5: RichBaseTagProps;
        /** Heading level 6 */ h6: RichBaseTagProps;
        /** Paragraph block */ p: RichBaseTagProps;
        /** Horizontal divider */ hr: { key?: string | number | null };
        /** Footer block */ footer: RichBaseTagProps;
        /** Quotation block */ blockquote: RichBlockquoteTagProps;
        /** Pull-quotation block */ aside: RichBaseTagProps;
        /** Unordered list */ ul: RichBaseTagProps;
        /** Ordered list */ ol: RichOlTagProps;
        /** List item */ li: RichLiTagProps;
        /** Photo attachment */ img: RichMediaTagProps;
        /** Video attachment */ video: RichMediaTagProps;
        /** Audio attachment */ audio: RichMediaTagProps;
        /** Voice note attachment */ 'tg-voice': RichMediaTagProps;
        /** Animation attachment */ 'tg-animation': RichMediaTagProps;
        /** Document attachment */ 'tg-document': RichMediaTagProps;
        /** Captioned media/map figure */ figure: RichBaseTagProps;
        /** Figure caption */ figcaption: RichBaseTagProps;
        /** Button row container */ 'tg-button-row': RichButtonRowTagProps;
        /** Interactive button */ 'tg-button': RichButtonTagProps;
        /** Draft thinking block */ 'tg-thinking': RichBaseTagProps;
        /** Table block */ table: RichTableTagProps;
        /** Table row */ tr: RichBaseTagProps;
        /** Table header cell */ th: RichTableCellTagProps;
        /** Table data cell */ td: RichTableCellTagProps;
        /** Table caption */ caption: RichBaseTagProps;
        /** Collapsible disclosure block */ details: RichDetailsTagProps;
        /** Disclosure summary */ summary: RichBaseTagProps;
        /** Inline LaTeX math */ 'tg-math': RichBaseTagProps;
        /** Block LaTeX math */ 'tg-math-block': RichBaseTagProps;
        /** Media collage grid */ 'tg-collage': RichBaseTagProps;
        /** Media slideshow */ 'tg-slideshow': RichBaseTagProps;
        /** Embedded map */ 'tg-map': RichMapTagProps;
        /** Footnote/reference marker */ 'tg-reference': RichReferenceTagProps;
        /** Alias for `tg-spoiler` */ spoiler: RichBaseTagProps;
        /** Alias for `tg-emoji` */ emoji: RichBaseTagProps & {
            'emoji-id': string | number | bigint;
        };
        /** Alias for `tg-time` */ time: RichBaseTagProps & {
            unix: string | number | bigint;
            format?: string;
        };
        /** Alias for `tg-voice` */ voice: RichMediaTagProps;
        /** Alias for `tg-animation` */ animation: RichMediaTagProps;
        /** Alias for `tg-document` */ document: RichMediaTagProps;
        /** Alias for `tg-button-row` */ 'button-row': RichButtonRowTagProps;
        /** Alias for `tg-button` */ button: RichButtonTagProps;
        /** Alias for `tg-thinking` */ thinking: RichBaseTagProps;
        /** Alias for `tg-math` */ math: RichBaseTagProps;
        /** Alias for `tg-math-block` */ 'math-block': RichBaseTagProps;
        /** Alias for `tg-collage` */ collage: RichBaseTagProps;
        /** Alias for `tg-slideshow` */ slideshow: RichBaseTagProps;
        /** Alias for `tg-map` */ map: RichMapTagProps;
        /** Alias for `tg-reference` */ reference: RichReferenceTagProps;
    }
}
