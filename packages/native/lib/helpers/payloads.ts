/**
 * @fileoverview Payload helpers (`toMessagePayload`, `toHtmlPayload`, `toWebhookMessage`, `toWebhookHtml`) for @teleframe/view/native/helpers.
 * @module @teleframe/view/native/helpers/payloads
 */

import { type RenderOptions, type RenderResult, render, renderToString } from '../render.ts';
import type { RenderToStringOptions } from '../render-html.ts';
import type { NativeRenderable } from '../tags/base.ts';

/** Telegram Bot API HTML message payload returned by `toHtmlPayload()`. */
export interface NativeHtmlPayload {
    /** Sanitized Telegram HTML string */
    text: string;
    /** Parse mode fixed to `'HTML'` */
    parse_mode: 'HTML';
}

/** Telegram Bot API webhook payload for `sendMessage` using compiled `MessageEntity[]`. */
export interface NativeWebhookMessagePayload extends RenderResult {
    /** Telegram Bot API method name fixed to `'sendMessage'` */
    method: 'sendMessage';
    /** Target chat identifier or `@username` */
    chat_id: number | string;
    /** Additional Telegram Bot API `sendMessage` options */
    [key: string]: unknown;
}

/** Telegram Bot API webhook payload for `sendMessage` using `parse_mode: 'HTML'`. */
export interface NativeWebhookHtmlPayload extends NativeHtmlPayload {
    /** Telegram Bot API method name fixed to `'sendMessage'` */
    method: 'sendMessage';
    /** Target chat identifier or `@username` */
    chat_id: number | string;
    /** Additional Telegram Bot API `sendMessage` options */
    [key: string]: unknown;
}

/**
 * Compiles a tree into `{ text, entities }` for `sendMessage` / `editMessageText`.
 * Enforces `'message'` length validation (`1..4096`) by default unless `options.validate` is overridden.
 */
export const toMessagePayload = (node: NativeRenderable, options?: RenderOptions): RenderResult =>
    render(node, { validate: 'message', ...options });

/**
 * Compiles a tree into `{ text, parse_mode: 'HTML' }` for `sendMessage` / `editMessageText`.
 * Enforces `'message'` length validation (`1..4096`) by default unless `options.validate` is overridden.
 */
export const toHtmlPayload = (
    node: NativeRenderable,
    options?: RenderToStringOptions,
): NativeHtmlPayload => ({
    text: renderToString(node, { validate: 'message', ...options }),
    parse_mode: 'HTML',
});

/**
 * Compiles a tree into a Telegram Bot API webhook response payload using `MessageEntity[]`.
 */
export const toWebhookMessage = (
    chatId: number | string,
    node: NativeRenderable,
    extra?: Record<string, unknown>,
): NativeWebhookMessagePayload => ({
    ...extra,
    method: 'sendMessage' as const,
    chat_id: chatId,
    ...toMessagePayload(node),
});

/**
 * Compiles a tree into a Telegram Bot API webhook response payload using `parse_mode: 'HTML'`.
 */
export const toWebhookHtml = (
    chatId: number | string,
    node: NativeRenderable,
    extra?: Record<string, unknown>,
): NativeWebhookHtmlPayload => ({
    ...extra,
    method: 'sendMessage' as const,
    chat_id: chatId,
    ...toHtmlPayload(node),
});
