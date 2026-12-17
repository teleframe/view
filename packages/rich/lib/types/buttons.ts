/**
 * @fileoverview Rich Message button types and styles
 * @module @teleframe/view/rich/types/buttons
 */

import type { RichText } from './text.ts';

/**
 * Visual color/emphasis style for a Rich Message button.
 */
export type RichButtonStyle = 'primary' | 'success' | 'danger' | 'link';

/**
 * Supported interactive action types for `<Button>`.
 */
export type RichButtonType =
    | 'url'
    | 'callback_data'
    | 'web_app'
    | 'login_url'
    | 'switch_inline_query'
    | 'switch_inline_query_current_chat'
    | 'switch_inline_query_chosen_chat'
    | 'copy_text'
    | 'disabled';

/**
 * Common fields shared by all compiled Rich Message buttons.
 */
export interface RichMessageButtonBase {
    /** Button label text or nested inline `RichText` */
    text: RichText;
    /** Optional visual button style */
    style?: RichButtonStyle;
}

/**
 * Button opening an external URL (`url`).
 */
export interface RichMessageButtonUrl extends RichMessageButtonBase {
    /** Target HTTP(S) or `tg://` URL */
    url: string;
}

/**
 * Button sending callback query data (`callback_data`).
 */
export interface RichMessageButtonCallback extends RichMessageButtonBase {
    /** Callback payload (1-64 bytes) */
    callback_data: string;
}

/**
 * Button launching a Telegram Mini App (`web_app`).
 */
export interface RichMessageButtonWebApp extends RichMessageButtonBase {
    /** Mini App URL configuration */
    web_app: { url: string };
}

/**
 * Button initiating Telegram Seamless Login (`login_url`).
 */
export interface RichMessageButtonLoginUrl extends RichMessageButtonBase {
    /** Login URL configuration */
    login_url: {
        url: string;
        forward_text?: string;
        request_write_access?: boolean;
    };
}

/**
 * Button prompting the user to select a chat for an inline query (`switch_inline_query`).
 */
export interface RichMessageButtonSwitchInlineQuery extends RichMessageButtonBase {
    /** Pre-filled inline query string */
    switch_inline_query: string;
}

/**
 * Button inserting an inline query in the current chat (`switch_inline_query_current_chat`).
 */
export interface RichMessageButtonSwitchInlineQueryCurrentChat extends RichMessageButtonBase {
    /** Pre-filled inline query string */
    switch_inline_query_current_chat: string;
}

/**
 * Button prompting the user to pick a filtered chat for an inline query (`switch_inline_query_chosen_chat`).
 */
export interface RichMessageButtonSwitchInlineQueryChosenChat extends RichMessageButtonBase {
    /** Inline query and allowed target chat types */
    switch_inline_query_chosen_chat: {
        query?: string;
        allow_user_chats?: boolean;
        allow_bot_chats?: boolean;
        allow_group_chats?: boolean;
        allow_channel_chats?: boolean;
    };
}

/**
 * Button copying text to the user's clipboard (`copy_text`).
 */
export interface RichMessageButtonCopyText extends RichMessageButtonBase {
    /** Clipboard payload */
    copy_text: { text: string };
}

/**
 * Non-interactive disabled button (`disabled`).
 */
export interface RichMessageButtonDisabled extends RichMessageButtonBase {
    /** Empty marker object required by Telegram Rich Messages */
    disabled: Record<string, never>;
}

/**
 * Union of all compiled Rich Message button payloads.
 */
export type RichMessageButton =
    | RichMessageButtonUrl
    | RichMessageButtonCallback
    | RichMessageButtonWebApp
    | RichMessageButtonLoginUrl
    | RichMessageButtonSwitchInlineQuery
    | RichMessageButtonSwitchInlineQueryCurrentChat
    | RichMessageButtonSwitchInlineQueryChosenChat
    | RichMessageButtonCopyText
    | RichMessageButtonDisabled;
