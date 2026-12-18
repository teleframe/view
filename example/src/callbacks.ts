/**
 * @fileoverview Interactive navigation callback query routing
 * @module examples/src/callbacks
 */

import type { RenderResult } from '@teleframe/view/native';
import { isSameMessage } from '@teleframe/view/native/helpers';
import { type Bot, type Context, GrammyError } from 'grammy';
import { env } from './env';
import { getMenuKeyboard } from './keyboards';
import {
    renderCodePage,
    renderDatesPage,
    renderEntitiesPage,
    renderFunctionalPage,
    renderLimitsPage,
    renderListsPage,
    renderManifestoPage,
    renderProfilePage,
    renderRefreshPage,
    renderSafetyPage,
    renderStartPage,
    renderTypographyPage,
    renderWidgetsPage,
} from './pages';
import { registerRichCallbacks } from './rich-callbacks';
import { cancelLiveProgressTask, startLiveProgressTask } from './tasks';

const lastNativeMessage = new Map<string, RenderResult | string>();

const getMessageKey = (ctx: Context): string | undefined => {
    const chatId = ctx.chat?.id;
    const messageId = ctx.callbackQuery?.message?.message_id;
    return chatId !== undefined && messageId !== undefined ? `${chatId}:${messageId}` : undefined;
};

const isMessageNotModified = (err: unknown): boolean =>
    err instanceof GrammyError && err.description.toLowerCase().includes('message is not modified');

const safeAnswer = async (ctx: Context, text?: string): Promise<void> => {
    try {
        await ctx.answerCallbackQuery(text ? { text } : undefined);
    } catch {
        // Callback query may already be answered or expired; ignore cleanly
    }
};

/**
 * Edits a callback message with compiled HTML or `MessageEntity[]`, skipping redundant calls
 * via `isSameMessage()` and swallowing Telegram's `'message is not modified'` error.
 */
const safeEditText = async (
    ctx: Context,
    content: string | RenderResult,
    toastText?: string,
): Promise<void> => {
    const key = getMessageKey(ctx);
    if (key && isSameMessage(lastNativeMessage.get(key), content)) {
        await safeAnswer(ctx, toastText);
        return;
    }

    try {
        if (typeof content === 'string') {
            await ctx.editMessageText(content, {
                parse_mode: 'HTML',
                reply_markup: getMenuKeyboard(),
            });
        } else {
            await ctx.editMessageText(content.text, {
                // grammy@1.35.0 @grammyjs/types predates Bot API 9.0/10.4 entity variants (e.g. date_time)
                entities: content.entities as never,
                reply_markup: getMenuKeyboard(),
            });
        }
        if (key) {
            lastNativeMessage.set(key, content);
        }
    } catch (err) {
        if (!isMessageNotModified(err)) {
            throw err;
        }
    } finally {
        await safeAnswer(ctx, toastText);
    }
};

/**
 * Registers all interactive callbackQuery handlers onto the bot instance
 */
export const registerCallbacks = (bot: Bot): void => {
    registerRichCallbacks(bot);

    bot.callbackQuery('page_home', async (ctx) => {
        const html = renderStartPage({
            userId: ctx.from?.id ?? 0,
            firstName: ctx.from?.first_name ?? 'Friend',
            isForum: Boolean(ctx.chat?.type === 'supergroup' && ctx.chat?.is_forum),
        });
        await safeEditText(ctx, html);
    });

    bot.callbackQuery('page_profile', async (ctx) => {
        const html = renderProfilePage({
            userId: ctx.from?.id ?? 0,
            firstName: ctx.from?.first_name ?? 'Friend',
            username: ctx.from?.username,
        });
        await safeEditText(ctx, html);
    });

    bot.callbackQuery('page_live_progress', async (ctx) => {
        const messageId = ctx.callbackQuery.message?.message_id;
        await safeAnswer(ctx, 'Starting live task simulation...');
        await startLiveProgressTask(ctx, messageId);
    });

    bot.callbackQuery('task_restart', async (ctx) => {
        const messageId = ctx.callbackQuery.message?.message_id;
        await safeAnswer(ctx, 'Restarting task simulation...');
        await startLiveProgressTask(ctx, messageId);
    });

    bot.callbackQuery('task_cancel', async (ctx) => {
        const messageId = ctx.callbackQuery.message?.message_id;
        if (messageId) {
            await cancelLiveProgressTask(ctx, messageId);
        }
        await safeAnswer(ctx, 'Task cancelled');
    });

    bot.callbackQuery('page_typography', async (ctx) => {
        await safeEditText(ctx, renderTypographyPage());
    });

    bot.callbackQuery('page_code', async (ctx) => {
        await safeEditText(ctx, renderCodePage());
    });

    bot.callbackQuery('page_lists', async (ctx) => {
        await safeEditText(ctx, renderListsPage());
    });

    bot.callbackQuery('page_widgets', async (ctx) => {
        await safeEditText(ctx, renderWidgetsPage());
    });

    bot.callbackQuery('page_dates', async (ctx) => {
        await safeEditText(ctx, renderDatesPage());
    });

    bot.callbackQuery('page_entities', async (ctx) => {
        await safeEditText(ctx, renderEntitiesPage());
    });

    bot.callbackQuery('page_safety', async (ctx) => {
        await safeEditText(ctx, renderSafetyPage());
    });

    bot.callbackQuery('page_limits', async (ctx) => {
        await safeEditText(ctx, renderLimitsPage());
    });

    bot.callbackQuery('page_functional', async (ctx) => {
        const html = renderFunctionalPage({
            userId: ctx.from?.id ?? 0,
            firstName: ctx.from?.first_name ?? 'Friend',
        });
        await safeEditText(ctx, html);
    });

    bot.callbackQuery('page_manifesto', async (ctx) => {
        await safeEditText(ctx, renderManifestoPage());
    });

    bot.callbackQuery('page_refresh', async (ctx) => {
        await safeEditText(
            ctx,
            renderRefreshPage({ isTestEnv: env.isTestEnv }),
            'Screen refreshed live!',
        );
    });
};

export default registerCallbacks;
