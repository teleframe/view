/**
 * @fileoverview Rich Message inline formatting RichText node types
 * @module @teleframe/view/rich/types/text
 */

import type { MessageEntityType, TelegramUser } from '@core';
import type {
    RichTextAnchor,
    RichTextAnchorLink,
    RichTextBankCardNumber,
    RichTextBotCommand,
    RichTextButton,
    RichTextCashtag,
    RichTextEmailAddress,
    RichTextHashtag,
    RichTextMention,
    RichTextPhoneNumber,
    RichTextReference,
    RichTextReferenceLink,
    RichTextTonAddress,
    RichTextUrl,
} from './text-entities.ts';

/** Bold inline node (`<b>` / `<strong>`). */
export interface RichTextBold {
    /** Inline node discriminator */
    type: Extract<MessageEntityType, 'bold'>;
    /** Bolded inline content */
    text: RichText;
}

/** Italic inline node (`<i>` / `<em>`). */
export interface RichTextItalic {
    /** Inline node discriminator */
    type: Extract<MessageEntityType, 'italic'>;
    /** Italicized inline content */
    text: RichText;
}

/** Underlined inline node (`<u>` / `<ins>`). */
export interface RichTextUnderline {
    /** Inline node discriminator */
    type: Extract<MessageEntityType, 'underline'>;
    /** Underlined inline content */
    text: RichText;
}

/** Strikethrough inline node (`<s>` / `<strike>` / `<del>`). */
export interface RichTextStrikethrough {
    /** Inline node discriminator */
    type: Extract<MessageEntityType, 'strikethrough'>;
    /** Struck-through inline content */
    text: RichText;
}

/** Spoiler inline node (`<tg-spoiler>` / `<span class="tg-spoiler">`). */
export interface RichTextSpoiler {
    /** Inline node discriminator */
    type: Extract<MessageEntityType, 'spoiler'>;
    /** Hidden spoiler inline content */
    text: RichText;
}

/** Subscript inline node (`<sub>`). */
export interface RichTextSubscript {
    /** Inline node discriminator */
    type: 'subscript';
    /** Subscript inline content */
    text: RichText;
}

/** Superscript inline node (`<sup>`). */
export interface RichTextSuperscript {
    /** Inline node discriminator */
    type: 'superscript';
    /** Superscript inline content */
    text: RichText;
}

/** Highlighted inline node (`<mark>`). */
export interface RichTextMarked {
    /** Inline node discriminator */
    type: 'marked';
    /** Highlighted inline content */
    text: RichText;
}

/** Monospace code inline node (`<code>`). */
export interface RichTextCode {
    /** Inline node discriminator */
    type: Extract<MessageEntityType, 'code'>;
    /** Monospace inline content */
    text: RichText;
}

/** Formatted date/time inline node (`<tg-time>`). */
export interface RichTextDateTime {
    /** Inline node discriminator */
    type: Extract<MessageEntityType, 'date_time'>;
    /** Fallback inline text */
    text: RichText;
    /** Unix timestamp in seconds */
    unix_time: number;
    /** Telegram date/time format string */
    date_time_format: string;
}

/** Inline user mention node (`<User>` / `<a href="tg://user?id=...">`). */
export interface RichTextTextMention {
    /** Inline node discriminator */
    type: Extract<MessageEntityType, 'text_mention'>;
    /** Mention label content */
    text: RichText;
    /** Mentioned Telegram user descriptor */
    user: TelegramUser;
}

/** Custom animated emoji inline node (`<tg-emoji>`). */
export interface RichTextCustomEmoji {
    /** Inline node discriminator */
    type: Extract<MessageEntityType, 'custom_emoji'>;
    /** Unique Telegram custom emoji ID */
    custom_emoji_id: string;
    /** Fallback Unicode emoji character */
    alternative_text: string;
}

/** Inline LaTeX math expression node (`<tg-math>`). */
export interface RichTextMathematicalExpression {
    /** Inline node discriminator */
    type: 'mathematical_expression';
    /** Raw LaTeX expression */
    expression: string;
}

/** Union of plain text strings and structured inline RichText nodes. */
export type RichTextNode =
    | string
    | RichTextBold
    | RichTextItalic
    | RichTextUnderline
    | RichTextStrikethrough
    | RichTextSpoiler
    | RichTextSubscript
    | RichTextSuperscript
    | RichTextMarked
    | RichTextCode
    | RichTextDateTime
    | RichTextTextMention
    | RichTextCustomEmoji
    | RichTextMathematicalExpression
    | RichTextUrl
    | RichTextEmailAddress
    | RichTextPhoneNumber
    | RichTextBankCardNumber
    | RichTextTonAddress
    | RichTextMention
    | RichTextHashtag
    | RichTextCashtag
    | RichTextBotCommand
    | RichTextButton
    | RichTextAnchor
    | RichTextAnchorLink
    | RichTextReference
    | RichTextReferenceLink;

/** Recursive RichText representation: either a plain string or an array of `RichTextNode` items. */
export type RichText = string | RichTextNode[];
