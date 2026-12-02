/**
 * @fileoverview Rich Message delivery helper using raw Bot API `sendRichMessage` / `editMessageText`
 * @module example/src/tasks/rich-delivery
 */

import type { InputRichMessage, RichHtmlResult } from '@teleframe/view/rich';
import type { Api, Context } from 'grammy';

export interface DeliverRichOptions {
    mode?: 'send' | 'edit';
    title?: string;
}

type RawBotApi = Record<string, (payload: Record<string, unknown>) => Promise<unknown>>;

export const sendRawRichMessage = async (
    api: Api,
    chatId: number | string,
    richMessage: InputRichMessage,
    extra: Record<string, unknown> = {},
): Promise<unknown> => {
    const raw = api.raw as unknown as RawBotApi;
    return raw.sendRichMessage!({
        chat_id: chatId,
        rich_message: richMessage,
        ...extra,
    });
};

export const editRawRichMessage = async (
    api: Api,
    chatId: number | string,
    messageId: number,
    richMessage: InputRichMessage,
    extra: Record<string, unknown> = {},
): Promise<unknown> => {
    const raw = api.raw as unknown as RawBotApi;
    return raw.editMessageText!({
        chat_id: chatId,
        message_id: messageId,
        rich_message: richMessage,
        ...extra,
    });
};

export const sendRawRichMessageDraft = async (
    api: Api,
    chatId: number | string,
    draftId: number,
    richMessage: InputRichMessage,
    extra: Record<string, unknown> = {},
): Promise<unknown> => {
    const raw = api.raw as unknown as RawBotApi;
    return raw.sendRichMessageDraft!({
        chat_id: chatId,
        draft_id: draftId,
        rich_message: richMessage,
        ...extra,
    });
};

/**
 * Delivers a compiled Rich Message directly via `sendRichMessage` / `editMessageText`
 * so Telegram renders the actual Rich Message blocks (tables, collapsible details,
 * math, maps, buttons, etc.) rather than a raw HTML code preview.
 */
export const deliverRichMessage = async (
    ctx: Context,
    blocksMsg: InputRichMessage,
    _htmlResult: RichHtmlResult,
    options: DeliverRichOptions = {},
): Promise<void> => {
    const { mode = 'send' } = options;
    const chatId = ctx.chat?.id;
    if (!chatId) return;

    const threadId = ctx.msg?.message_thread_id;
    const threadExtra = threadId !== undefined ? { message_thread_id: threadId } : {};

    if (mode === 'edit' && ctx.callbackQuery?.message) {
        await editRawRichMessage(ctx.api, chatId, ctx.callbackQuery.message.message_id, blocksMsg);
        return;
    }
    await sendRawRichMessage(ctx.api, chatId, blocksMsg, threadExtra);
};
