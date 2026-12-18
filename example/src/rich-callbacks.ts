/**
 * @fileoverview Interactive callback query routing for Rich Messages showcases
 * @module examples/src/rich-callbacks
 */

import type { InputRichMessage, RichHtmlResult } from '@teleframe/view/rich';
import { isSameRichMessage } from '@teleframe/view/rich/helpers';
import { type Bot, type Context, GrammyError } from 'grammy';
import {
    DEFAULT_RICH_WIZARD_STATE,
    compileRichButtonsBlocks,
    compileRichButtonsHtml,
    compileRichFunctionalBlocks,
    compileRichFunctionalHtml,
    compileRichInspectorBlocks,
    compileRichInspectorHtml,
    compileRichMediaMathBlocks,
    compileRichMediaMathHtml,
    compileRichOverviewBlocks,
    compileRichOverviewHtml,
    compileRichTablesBlocks,
    compileRichTablesHtml,
    compileRichWizardBlocks,
    compileRichWizardHtml,
    type RichButtonsState,
    type RichInspectorMode,
    type RichInspectorTarget,
    type RichWizardState,
} from './pages';
import {
    getButtonState,
    getInspectorTargetPayload,
    getSessionKey,
    getWizardState,
} from './rich-callback-state';
import { deliverRichMessage, runRichDraftStream } from './tasks';

const lastRichMessage = new Map<string, InputRichMessage>();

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
 * Edits a Rich callback message, skipping redundant API calls via `isSameRichMessage()`
 * and swallowing Telegram's `'message is not modified'` error while always answering the callback.
 */
const safeEditRich = async (
    ctx: Context,
    blocksMsg: InputRichMessage,
    htmlResult: RichHtmlResult,
    title: string,
    toastText?: string,
): Promise<void> => {
    const key = getMessageKey(ctx);
    if (key && isSameRichMessage(lastRichMessage.get(key), blocksMsg)) {
        await safeAnswer(ctx, toastText);
        return;
    }

    try {
        await deliverRichMessage(ctx, blocksMsg, htmlResult, {
            mode: 'edit',
            title,
        });
        if (key) {
            lastRichMessage.set(key, blocksMsg);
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
 * Registers all Rich Message interactive callback handlers onto the bot instance.
 */
export const registerRichCallbacks = (bot: Bot): void => {
    bot.callbackQuery('rich_overview', async (ctx) => {
        const firstName = ctx.from?.first_name ?? 'Explorer';
        await safeEditRich(
            ctx,
            compileRichOverviewBlocks({ firstName }),
            compileRichOverviewHtml({ firstName }),
            'Rich Messages Overview',
        );
    });

    bot.callbackQuery('rich_tables', async (ctx) => {
        await safeEditRich(
            ctx,
            compileRichTablesBlocks(),
            compileRichTablesHtml(),
            'Rich Tables, Details & Footnotes',
        );
    });

    bot.callbackQuery('rich_media_math', async (ctx) => {
        await safeEditRich(
            ctx,
            compileRichMediaMathBlocks(),
            compileRichMediaMathHtml(),
            'Rich Media, LaTeX Math & Map',
        );
    });

    bot.callbackQuery('rich_functional', async (ctx) => {
        await safeEditRich(
            ctx,
            compileRichFunctionalBlocks(),
            compileRichFunctionalHtml(),
            'Zero-JSX Functional Rich Builder',
        );
    });

    bot.callbackQuery('rich_buttons_hub', async (ctx) => {
        const state = getButtonState(getSessionKey(ctx.chat?.id, ctx.from?.id));
        await safeEditRich(
            ctx,
            compileRichButtonsBlocks(state),
            compileRichButtonsHtml(state),
            'Rich Buttons & Interaction Lab',
        );
    });

    bot.callbackQuery(/^rbtn:/, async (ctx) => {
        const state = getButtonState(getSessionKey(ctx.chat?.id, ctx.from?.id));
        const data = ctx.callbackQuery.data;
        if (data === 'rbtn:inc') {
            state.counter += 1;
            state.lastAction = `Incremented counter to ${state.counter}`;
        } else if (data === 'rbtn:dec') {
            state.counter = Math.max(0, state.counter - 1);
            state.lastAction = `Decremented counter to ${state.counter}`;
        } else if (data === 'rbtn:toggle_notify') {
            state.notificationsEnabled = !state.notificationsEnabled;
            state.lastAction = `Notifications ${state.notificationsEnabled ? 'enabled' : 'muted'}`;
        } else if (data.startsWith('rbtn:plan:')) {
            const plan = data.slice('rbtn:plan:'.length) as RichButtonsState['selectedPlan'];
            state.selectedPlan = plan;
            state.lastAction = `Selected tier: ${plan.toUpperCase()}`;
        }
        await safeEditRich(
            ctx,
            compileRichButtonsBlocks(state),
            compileRichButtonsHtml(state),
            'Rich Buttons & Interaction Lab',
            state.lastAction,
        );
    });

    bot.callbackQuery('rich_wizard', async (ctx) => {
        const state = getWizardState(getSessionKey(ctx.chat?.id, ctx.from?.id));
        await safeEditRich(
            ctx,
            compileRichWizardBlocks(state),
            compileRichWizardHtml(state),
            'Interactive Rich Configurator',
        );
    });

    bot.callbackQuery(/^rwiz:/, async (ctx) => {
        const state = getWizardState(getSessionKey(ctx.chat?.id, ctx.from?.id));
        const data = ctx.callbackQuery.data;
        if (data === 'rwiz:reset') Object.assign(state, DEFAULT_RICH_WIZARD_STATE);
        else if (data.startsWith('rwiz:step:')) {
            const nextStep = Number(data.slice('rwiz:step:'.length));
            if (nextStep === 1 || nextStep === 2 || nextStep === 3) state.step = nextStep;
        } else if (data.startsWith('rwiz:target:')) {
            state.targetApi = data.slice('rwiz:target:'.length) as RichWizardState['targetApi'];
        } else if (data === 'rwiz:toggle:rtl') state.isRtl = !state.isRtl;
        else if (data === 'rwiz:toggle:skip_entities')
            state.skipEntityDetection = !state.skipEntityDetection;
        else if (data === 'rwiz:toggle:draft') state.useDraftThinking = !state.useDraftThinking;
        await safeEditRich(
            ctx,
            compileRichWizardBlocks(state),
            compileRichWizardHtml(state),
            'Interactive Rich Configurator',
        );
    });

    bot.callbackQuery('rich_draft_start', async (ctx) => {
        await safeAnswer(ctx, 'Streaming Rich draft with <Thinking>...');
        await runRichDraftStream(ctx);
    });

    bot.callbackQuery('rich_inspect_payload', async (ctx) => {
        const payload = getInspectorTargetPayload('overview');
        const props = {
            target: 'overview' as RichInspectorTarget,
            mode: 'blocks' as RichInspectorMode,
            compiledBlocks: payload.blocks,
            compiledHtml: payload.html,
        };
        await safeEditRich(
            ctx,
            compileRichInspectorBlocks(props),
            compileRichInspectorHtml(props),
            'Rich IR & Payload Inspector',
        );
    });

    bot.callbackQuery(/^rinsp:/, async (ctx) => {
        const [, rawTarget, rawMode] = ctx.callbackQuery.data.split(':');
        const target = (rawTarget || 'overview') as RichInspectorTarget;
        const mode = (rawMode === 'html' ? 'html' : 'blocks') as RichInspectorMode;
        const payload = getInspectorTargetPayload(target);
        const props = { target, mode, compiledBlocks: payload.blocks, compiledHtml: payload.html };
        await safeEditRich(
            ctx,
            compileRichInspectorBlocks(props),
            compileRichInspectorHtml(props),
            'Rich IR & Payload Inspector',
        );
    });
};

export default registerRichCallbacks;
