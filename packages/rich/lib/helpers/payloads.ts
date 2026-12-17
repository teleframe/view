/**
 * @fileoverview Bot API payload helpers (`asRichMessage`, `asRichHtml`, `toRichWebhookMessage`) for @teleframe/view/rich/helpers.
 * @module @teleframe/view/rich/helpers/payloads
 */

import { render } from '../render.ts';
import { renderHtml } from '../render-html.ts';
import type { InputRichMessage, InputRichMessageMedia, RichRenderOptions } from '../types/index.ts';

/** Telegram Bot API `sendRichMessage` JSON body returned by `asRichMessage()`. */
export interface RichMessageApiPayload {
    /** Compiled `InputRichMessage` payload */
    rich_message: InputRichMessage;
}

/** Telegram Bot API webhook response payload returned by `toRichWebhookMessage()`. */
export interface RichWebhookMessagePayload {
    /** Telegram Bot API method name fixed to `'sendRichMessage'` */
    method: 'sendRichMessage';
    /** Target chat identifier or `@username` */
    chat_id: number | string;
    /** Compiled `InputRichMessage` payload */
    rich_message: InputRichMessage;
    /** Additional Bot API parameters forwarded from `extra` */
    [key: string]: unknown;
}

/** Telegram Bot API `sendRichMessage` Rich HTML body returned by `asRichHtml()`. */
export interface RichHtmlApiPayload {
    /** Sanitized Rich HTML string */
    text: string;
    /** Parse mode fixed to `'RichHTML'` */
    parse_mode: 'RichHTML';
    /** Deduplicated `fileId` media entries (omitted when none are present) */
    media?: InputRichMessageMedia[];
    /** Whether the message layout is right-to-left */
    is_rtl?: boolean;
    /** Disable automatic Telegram entity detection on plain text */
    skip_entity_detection?: boolean;
}

/**
 * Compiles a Rich tree into `{ rich_message }` ready for Telegram Bot API `sendRichMessage` JSON.
 */
export const asRichMessage = (
    node: unknown,
    options?: RichRenderOptions,
): RichMessageApiPayload => ({
    rich_message: render(node, options),
});

/**
 * Compiles a Rich tree into a Telegram Bot API webhook reply body for `sendRichMessage`.
 *
 * @param chatId - Target chat ID or `@username`
 * @param node - JSX element, array, primitive, or functional tree
 * @param options - Optional Rich render flags
 * @param extra - Optional extra Bot API fields (e.g. `message_thread_id`, `reply_parameters`)
 * @returns Webhook response JSON payload
 */
export const toRichWebhookMessage = (
    chatId: number | string,
    node: unknown,
    options?: RichRenderOptions,
    extra?: Record<string, unknown>,
): RichWebhookMessagePayload => ({
    ...extra,
    method: 'sendRichMessage',
    chat_id: chatId,
    rich_message: render(node, options),
});

/**
 * Compiles a Rich tree into `{ text, parse_mode: 'RichHTML', media?, is_rtl?, skip_entity_detection? }`
 * ready for Telegram Bot API `sendRichMessage` HTML mode.
 */
export const asRichHtml = (node: unknown, options?: RichRenderOptions): RichHtmlApiPayload => {
    const { html, media, is_rtl, skip_entity_detection } = renderHtml(node, options);
    const payload: RichHtmlApiPayload = {
        text: html,
        parse_mode: 'RichHTML',
    };
    if (media !== undefined) payload.media = media;
    if (is_rtl !== undefined) payload.is_rtl = is_rtl;
    if (skip_entity_detection !== undefined) payload.skip_entity_detection = skip_entity_detection;
    return payload;
};
