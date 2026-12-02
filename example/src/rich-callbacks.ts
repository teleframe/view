/**
 * @fileoverview Interactive callback query routing for Rich Messages showcases
 * @module examples/src/rich-callbacks
 */

import type { Bot } from 'grammy';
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

/**
 * Registers all Rich Message interactive callback handlers onto the bot instance.
 */
export const registerRichCallbacks = (bot: Bot): void => {
    bot.callbackQuery('rich_overview', async (ctx) => {
        const firstName = ctx.from?.first_name ?? 'Explorer';
        await deliverRichMessage(
            ctx,
            compileRichOverviewBlocks({ firstName }),
            compileRichOverviewHtml({ firstName }),
            { mode: 'edit', title: 'Rich Messages Overview' },
        );
        await ctx.answerCallbackQuery();
    });

    bot.callbackQuery('rich_tables', async (ctx) => {
        await deliverRichMessage(ctx, compileRichTablesBlocks(), compileRichTablesHtml(), {
            mode: 'edit',
            title: 'Rich Tables, Details & Footnotes',
        });
        await ctx.answerCallbackQuery();
    });

    bot.callbackQuery('rich_media_math', async (ctx) => {
        await deliverRichMessage(ctx, compileRichMediaMathBlocks(), compileRichMediaMathHtml(), {
            mode: 'edit',
            title: 'Rich Media, LaTeX Math & Map',
        });
        await ctx.answerCallbackQuery();
    });

    bot.callbackQuery('rich_functional', async (ctx) => {
        await deliverRichMessage(ctx, compileRichFunctionalBlocks(), compileRichFunctionalHtml(), {
            mode: 'edit',
            title: 'Zero-JSX Functional Rich Builder',
        });
        await ctx.answerCallbackQuery();
    });

    bot.callbackQuery('rich_buttons_hub', async (ctx) => {
        const state = getButtonState(getSessionKey(ctx.chat?.id, ctx.from?.id));
        await deliverRichMessage(
            ctx,
            compileRichButtonsBlocks(state),
            compileRichButtonsHtml(state),
            {
                mode: 'edit',
                title: 'Rich Buttons & Interaction Lab',
            },
        );
        await ctx.answerCallbackQuery();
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
        await deliverRichMessage(
            ctx,
            compileRichButtonsBlocks(state),
            compileRichButtonsHtml(state),
            {
                mode: 'edit',
                title: 'Rich Buttons & Interaction Lab',
            },
        );
        await ctx.answerCallbackQuery({ text: state.lastAction });
    });

    bot.callbackQuery('rich_wizard', async (ctx) => {
        const state = getWizardState(getSessionKey(ctx.chat?.id, ctx.from?.id));
        await deliverRichMessage(
            ctx,
            compileRichWizardBlocks(state),
            compileRichWizardHtml(state),
            {
                mode: 'edit',
                title: 'Interactive Rich Configurator',
            },
        );
        await ctx.answerCallbackQuery();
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
        await deliverRichMessage(
            ctx,
            compileRichWizardBlocks(state),
            compileRichWizardHtml(state),
            {
                mode: 'edit',
                title: 'Interactive Rich Configurator',
            },
        );
        await ctx.answerCallbackQuery();
    });

    bot.callbackQuery('rich_draft_start', async (ctx) => {
        await ctx.answerCallbackQuery({ text: 'Streaming Rich draft with <Thinking>...' });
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
        await deliverRichMessage(
            ctx,
            compileRichInspectorBlocks(props),
            compileRichInspectorHtml(props),
            {
                mode: 'edit',
                title: 'Rich IR & Payload Inspector',
            },
        );
        await ctx.answerCallbackQuery();
    });

    bot.callbackQuery(/^rinsp:/, async (ctx) => {
        const [, rawTarget, rawMode] = ctx.callbackQuery.data.split(':');
        const target = (rawTarget || 'overview') as RichInspectorTarget;
        const mode = (rawMode === 'html' ? 'html' : 'blocks') as RichInspectorMode;
        const payload = getInspectorTargetPayload(target);
        const props = { target, mode, compiledBlocks: payload.blocks, compiledHtml: payload.html };
        await deliverRichMessage(
            ctx,
            compileRichInspectorBlocks(props),
            compileRichInspectorHtml(props),
            {
                mode: 'edit',
                title: 'Rich IR & Payload Inspector',
            },
        );
        await ctx.answerCallbackQuery();
    });
};

export default registerRichCallbacks;
