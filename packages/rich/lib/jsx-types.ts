/**
 * @fileoverview JSX namespace and intrinsic element declarations for @teleframe/view/rich
 * @module @teleframe/view/rich/jsx-types
 */

import type { TeleframeElement } from '@core';
import type { RichButtonStyle, RichButtonType } from './types';

export type RichChildren = unknown;

export interface RichBaseTagProps {
    children?: RichChildren;
    key?: string | number | null;
}

export interface RichLinkTagProps extends RichBaseTagProps {
    href?: string;
    url?: string;
    name?: string;
}

export interface RichBlockquoteTagProps extends RichBaseTagProps {
    expandable?: boolean;
}

export interface RichMediaTagProps extends RichBaseTagProps {
    url?: string;
    fileId?: string;
    attach?: unknown;
    spoiler?: boolean;
    'tg-spoiler'?: boolean;
}

export interface RichButtonTagProps extends RichBaseTagProps {
    type?: RichButtonType;
    style?: RichButtonStyle;
    url?: string;
    data?: string;
    query?: string;
    text?: string;
    forwardText?: string;
    'forward-text'?: string;
    requestWriteAccess?: boolean;
    'request-write-access'?: boolean;
    allowUserChats?: boolean;
    'allow-user-chats'?: boolean;
    allowBotChats?: boolean;
    'allow-bot-chats'?: boolean;
    allowGroupChats?: boolean;
    'allow-group-chats'?: boolean;
    allowChannelChats?: boolean;
    'allow-channel-chats'?: boolean;
}

export interface RichButtonRowTagProps extends RichBaseTagProps {
    align?: 'left' | 'center' | 'right';
}

export interface RichOlTagProps extends RichBaseTagProps {
    start?: number;
    type?: '1' | 'a' | 'A' | 'i' | 'I';
    reversed?: boolean;
}

export interface RichLiTagProps extends RichBaseTagProps {
    value?: number;
    type?: string;
    checked?: boolean;
}

export interface RichTableTagProps extends RichBaseTagProps {
    bordered?: boolean;
    striped?: boolean;
    compact?: boolean;
    caption?: RichChildren;
}

export interface RichTableCellTagProps extends RichBaseTagProps {
    colspan?: number;
    rowspan?: number;
    align?: 'left' | 'center' | 'right';
    valign?: 'top' | 'middle' | 'bottom';
}

export interface RichDetailsTagProps extends RichBaseTagProps {
    open?: boolean;
    summary?: RichChildren;
}

export interface RichMapTagProps extends RichBaseTagProps {
    lat: number;
    long: number;
    zoom?: number;
}

export interface RichReferenceTagProps extends RichBaseTagProps {
    name: string;
}

export namespace JSX {
    export type Element = TeleframeElement;

    export interface ElementChildrenAttribute {
        children: {};
    }

    export interface IntrinsicElements {
        // Inline formatting (core-compatible)
        b: RichBaseTagProps;
        strong: RichBaseTagProps;
        i: RichBaseTagProps;
        em: RichBaseTagProps;
        u: RichBaseTagProps;
        ins: RichBaseTagProps;
        s: RichBaseTagProps;
        strike: RichBaseTagProps;
        del: RichBaseTagProps;
        'tg-spoiler': RichBaseTagProps;
        span: RichBaseTagProps & { class?: string; className?: string };
        code: RichBaseTagProps & { language?: string; class?: string; className?: string };
        pre: RichBaseTagProps & { language?: string };
        a: RichLinkTagProps;
        'tg-emoji': RichBaseTagProps & { 'emoji-id': string | number | bigint };
        'tg-time': RichBaseTagProps & { unix: string | number | bigint; format?: string };
        br: { count?: number; lines?: number; as?: 'newline' | 'br' };
        mark: RichBaseTagProps;
        sub: RichBaseTagProps;
        sup: RichBaseTagProps;
        cite: RichBaseTagProps;

        // Headings & blocks (Stage 1)
        h1: RichBaseTagProps;
        h2: RichBaseTagProps;
        h3: RichBaseTagProps;
        h4: RichBaseTagProps;
        h5: RichBaseTagProps;
        h6: RichBaseTagProps;
        p: RichBaseTagProps;
        hr: { key?: string | number | null };
        footer: RichBaseTagProps;
        blockquote: RichBlockquoteTagProps;
        aside: RichBaseTagProps;
        ul: RichBaseTagProps;
        ol: RichOlTagProps;
        li: RichLiTagProps;

        // Media & captions (Stage 1)
        img: RichMediaTagProps;
        video: RichMediaTagProps;
        audio: RichMediaTagProps;
        'tg-voice': RichMediaTagProps;
        'tg-animation': RichMediaTagProps;
        'tg-document': RichMediaTagProps;
        figure: RichBaseTagProps;
        figcaption: RichBaseTagProps;

        // Buttons & drafts (Stage 1)
        'tg-button-row': RichButtonRowTagProps;
        'tg-button': RichButtonTagProps;
        'tg-thinking': RichBaseTagProps;

        // Stage 2 blocks & inline
        table: RichTableTagProps;
        tr: RichBaseTagProps;
        th: RichTableCellTagProps;
        td: RichTableCellTagProps;
        caption: RichBaseTagProps;
        details: RichDetailsTagProps;
        summary: RichBaseTagProps;
        'tg-math': RichBaseTagProps;
        'tg-math-block': RichBaseTagProps;
        'tg-collage': RichBaseTagProps;
        'tg-slideshow': RichBaseTagProps;
        'tg-map': RichMapTagProps;
        'tg-reference': RichReferenceTagProps;

        // Unprefixed intrinsic aliases for tg-* tags
        spoiler: RichBaseTagProps;
        emoji: RichBaseTagProps & { 'emoji-id': string | number | bigint };
        time: RichBaseTagProps & { unix: string | number | bigint; format?: string };
        voice: RichMediaTagProps;
        animation: RichMediaTagProps;
        document: RichMediaTagProps;
        'button-row': RichButtonRowTagProps;
        button: RichButtonTagProps;
        thinking: RichBaseTagProps;
        math: RichBaseTagProps;
        'math-block': RichBaseTagProps;
        collage: RichBaseTagProps;
        slideshow: RichBaseTagProps;
        map: RichMapTagProps;
        reference: RichReferenceTagProps;
    }
}
