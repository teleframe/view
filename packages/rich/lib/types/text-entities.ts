/**
 * @fileoverview Rich Message inline entity and interactive node types
 * @module @teleframe/view/rich/types/text-entities
 */

import type { MessageEntityType } from '@core';
import type { RichMessageButton } from './buttons.ts';
import type { RichText } from './text.ts';

/** Hyperlink inline node (`<a href="...">`). */
export interface RichTextUrl {
    /** Inline node discriminator */
    type: Extract<MessageEntityType, 'url'>;
    /** Link label content */
    text: RichText;
    /** Target URL */
    url: string;
}

/** Email link inline node (`<a href="mailto:...">`). */
export interface RichTextEmailAddress {
    /** Inline node discriminator */
    type: 'email_address';
    /** Email address text */
    text: RichText;
}

/** Telephone link inline node (`<a href="tel:...">`). */
export interface RichTextPhoneNumber {
    /** Inline node discriminator */
    type: Extract<MessageEntityType, 'phone_number'>;
    /** Phone number text */
    text: RichText;
}

/** Bank card number inline entity node. */
export interface RichTextBankCardNumber {
    /** Inline node discriminator */
    type: Extract<MessageEntityType, 'bank_card_number'>;
    /** Card number text */
    text: RichText;
}

/** TON cryptocurrency address inline entity node. */
export interface RichTextTonAddress {
    /** Inline node discriminator */
    type: Extract<MessageEntityType, 'ton_address'>;
    /** TON address text */
    text: RichText;
}

/** Username mention (`@username`) inline entity node. */
export interface RichTextMention {
    /** Inline node discriminator */
    type: Extract<MessageEntityType, 'mention'>;
    /** Mention text */
    text: RichText;
}

/** Hashtag (`#tag`) inline entity node. */
export interface RichTextHashtag {
    /** Inline node discriminator */
    type: Extract<MessageEntityType, 'hashtag'>;
    /** Hashtag text */
    text: RichText;
}

/** Cashtag (`$TICKER`) inline entity node. */
export interface RichTextCashtag {
    /** Inline node discriminator */
    type: Extract<MessageEntityType, 'cashtag'>;
    /** Cashtag text */
    text: RichText;
}

/** Bot command (`/start`) inline entity node. */
export interface RichTextBotCommand {
    /** Inline node discriminator */
    type: Extract<MessageEntityType, 'bot_command'>;
    /** Command text */
    text: RichText;
}

/** Inline interactive button node (`<tg-button>`). */
export interface RichTextButton {
    /** Inline node discriminator */
    type: 'button';
    /** Button payload */
    button: RichMessageButton;
}

/** Inline named anchor target node (`<a name="...">`). */
export interface RichTextAnchor {
    /** Inline node discriminator */
    type: 'anchor';
    /** Anchor identifier */
    name: string;
}

/** Internal anchor link node (`<a href="#...">`). */
export interface RichTextAnchorLink {
    /** Inline node discriminator */
    type: 'anchor_link';
    /** Link label content */
    text: RichText;
    /** Target anchor identifier */
    anchor_name: string;
}

/** Footnote/reference marker node (`<tg-reference>`). */
export interface RichTextReference {
    /** Inline node discriminator */
    type: 'reference';
    /** Reference marker label */
    text: RichText;
    /** Target reference identifier */
    name: string;
}

/** Reference link node pointing to a named reference. */
export interface RichTextReferenceLink {
    /** Inline node discriminator */
    type: 'reference_link';
    /** Link label content */
    text: RichText;
    /** Target reference identifier */
    reference_name: string;
}
