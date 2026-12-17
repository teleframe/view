/**
 * @fileoverview Rich components barrel export
 * @module @teleframe/view/rich/components
 */

export {
    a,
    b,
    Bold,
    bold,
    Br,
    br,
    Break,
    Code,
    code,
    CodeBlock,
    codeBlock,
    codeblock,
    del,
    Emoji,
    emoji,
    i,
    Italic,
    italic,
    Link,
    link,
    Pre,
    pre,
    raw,
    RawHtml,
    rawHtml,
    s,
    Spoiler,
    spoiler,
    Strike,
    strike,
    Time,
    time,
    u,
    Underline,
    underline,
    User,
    user,
    type BrProps,
    type CodeBlockProps,
    type CodeProps,
    type EmojiProps,
    type LinkProps,
    type PreProps,
    type PrimitiveChildren,
    type RawHtmlProps,
    type TimeProps,
    type UserProps,
} from '@core';

export * from './advanced/index.ts';
export * from './buttons/index.ts';
export * from './media/index.ts';
export type { RichElement, RichTagComponent } from './shared.ts';
export * from './table/index.ts';
export * from './text/index.ts';
