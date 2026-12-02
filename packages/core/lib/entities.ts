/**
 * @fileoverview Shared MessageEntity type definitions for Telegram Bot API
 * @module @teleframe/view/core/entities
 */

/** Common fields shared by all Telegram Bot API `MessageEntity` objects. */
export interface BaseMessageEntity {
    /** Entity kind discriminator */
    type: string;
    /** UTF-16 code unit offset in the message text */
    offset: number;
    /** Length of the entity in UTF-16 code units */
    length: number;
}

/** Standard inline formatting or auto-detected entity without extra payload fields. */
export interface CommonMessageEntity extends BaseMessageEntity {
    /** Entity kind discriminator */
    type:
        | 'mention'
        | 'hashtag'
        | 'cashtag'
        | 'bot_command'
        | 'url'
        | 'email'
        | 'phone_number'
        | 'bold'
        | 'italic'
        | 'underline'
        | 'strikethrough'
        | 'spoiler'
        | 'blockquote'
        | 'expandable_blockquote'
        | 'code'
        | 'bank_card_number'
        | 'ton_address';
}

/** Union of all supported Telegram Bot API `MessageEntity` type strings. */
export type MessageEntityType =
    | CommonMessageEntity['type']
    | 'pre'
    | 'text_link'
    | 'text_mention'
    | 'custom_emoji'
    | 'date_time';

/** Preformatted code block entity (`<pre><code class="language-...">`). */
export interface PreMessageEntity extends BaseMessageEntity {
    /** Entity kind discriminator */
    type: 'pre';
    /** Optional programming language identifier */
    language?: string;
}

/** Clickable text link entity (`<a href="...">`). */
export interface TextLinkMessageEntity extends BaseMessageEntity {
    /** Entity kind discriminator */
    type: 'text_link';
    /** Target URL opened when tapped */
    url: string;
}

/** Telegram user descriptor attached to `text_mention` entities. */
export interface TelegramUser {
    /** Unique Telegram user identifier */
    id: number;
    /** User's first name */
    first_name?: string;
    /** Whether this account is a bot */
    is_bot?: boolean;
    /** Optional last name */
    last_name?: string;
    /** Optional Telegram `@username` */
    username?: string;
    /** Additional Telegram Bot API user fields */
    [key: string]: unknown;
}

/** Inline user mention entity (`<a href="tg://user?id=...">`). */
export interface TextMentionMessageEntity extends BaseMessageEntity {
    /** Entity kind discriminator */
    type: 'text_mention';
    /** Mentioned Telegram user object */
    user: TelegramUser;
}

/** Custom animated emoji entity (`<tg-emoji emoji-id="...">`). */
export interface CustomEmojiMessageEntity extends BaseMessageEntity {
    /** Entity kind discriminator */
    type: 'custom_emoji';
    /** Unique custom emoji identifier */
    custom_emoji_id: string;
}

/** Formatted date/time entity (`<tg-time unix="...">`). */
export interface DateTimeMessageEntity extends BaseMessageEntity {
    /** Entity kind discriminator */
    type: 'date_time';
    /** Unix timestamp in seconds */
    unix_time: number;
    /** Telegram date/time format string (`r|w?[dD]?[tT]?`) */
    date_time_format?: string;
}

/** Discriminated union of all Telegram Bot API `MessageEntity` variants. */
export type MessageEntity =
    | CommonMessageEntity
    | PreMessageEntity
    | TextLinkMessageEntity
    | TextMentionMessageEntity
    | CustomEmojiMessageEntity
    | DateTimeMessageEntity;

/** Output produced by `render()` containing plain text and `MessageEntity[]`. */
export interface RenderResult {
    /** Plain UTF-16 message text */
    text: string;
    /** Compiled Telegram Bot API message entities */
    entities: MessageEntity[];
}
