/**
 * @fileoverview Interactive callback query routing for Rich Messages showcases
 * Handles navigation across all Rich screens, stateful button interactions,
 * multi-step wizard state transitions, streaming drafts, and Rich IR inspection.
 * @module examples/src/rich-callbacks
 */

import type { Bot } from 'grammy';
import {
    DEFAULT_RICH_BUTTONS_STATE,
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
import { deliverRichMessage, runRichDraftStream } from './tasks';

const buttonStates = new Map<string, RichButtonsState>();
const wizardStates = new Map<string, RichWizardState>();

const getSessionKey = (chatId?: number, userId?: number): string => `${chatId ?? 0}:${userId ?? 0}`;

const getButtonState = (key: string): RichButtonsState => {
    const existing = buttonStates.get(key);
    if (existing) return existing;
    const fresh: RichButtonsState = { ...DEFAULT_RICH_BUTTONS_STATE };
    buttonStates.set(key, fresh);
    return fresh;
};

const getWizardState = (key: string): RichWizardState => {
    const existing = wizardStates.get(key);
    if (existing) return existing;
    const fresh: RichWizardState = { ...DEFAULT_RICH_WIZARD_STATE };
    wizardStates.set(key, fresh);
    return fresh;
};

const getInspectorTargetPayload = (target: RichInspectorTarget) => {
    switch (target) {
        case 'tables':
            return {
                blocks: compileRichTablesBlocks(),
                html: compileRichTablesHtml(),
            };
        case 'media_math':
            return {
                blocks: compileRichMediaMathBlocks(),
                html: compileRichMediaMathHtml(),
            };
        case 'buttons':
            return {
                blocks: compileRichButtonsBlocks(),
                html: compileRichButtonsHtml(),
            };
        case 'functional':
            return {
                blocks: compileRichFunctionalBlocks(),
                html: compileRichFunctionalHtml(),
            };
        case 'overview':
        default:
            return {
                blocks: compileRichOverviewBlocks(),
                html: compileRichOverviewHtml(),
            };
    }
};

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
        const key = getSessionKey(ctx.chat?.id, ctx.from?.id);
        const state = getButtonState(key);
        await deliverRichMessage(
            ctx,
            compileRichButtonsBlocks(state),
            compileRichButtonsHtml(state),
            { mode: 'edit', title: 'Rich Buttons & Interaction Lab' },
        );
        await ctx.answerCallbackQuery();
    });

    bot.callbackQuery(/^rbtn:/, async (ctx) => {
        const key = getSessionKey(ctx.chat?.id, ctx.from?.id);
        const state = getButtonState(key);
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
            { mode: 'edit', title: 'Rich Buttons & Interaction Lab' },
        );
        await ctx.answerCallbackQuery({ text: state.lastAction });
    });

    bot.callbackQuery('rich_wizard', async (ctx) => {
        const key = getSessionKey(ctx.chat?.id, ctx.from?.id);
        const state = getWizardState(key);
        await deliverRichMessage(
            ctx,
            compileRichWizardBlocks(state),
            compileRichWizardHtml(state),
            { mode: 'edit', title: 'Interactive Rich Configurator' },
        );
        await ctx.answerCallbackQuery();
    });

    bot.callbackQuery(/^rwiz:/, async (ctx) => {
        const key = getSessionKey(ctx.chat?.id, ctx.from?.id);
        const state = getWizardState(key);
        const data = ctx.callbackQuery.data;

        if (data === 'rwiz:reset') {
            Object.assign(state, DEFAULT_RICH_WIZARD_STATE);
        } else if (data.startsWith('rwiz:step:')) {
            const nextStep = Number(data.slice('rwiz:step:'.length));
            if (nextStep === 1 || nextStep === 2 || nextStep === 3) {
                state.step = nextStep;
            }
        } else if (data.startsWith('rwiz:target:')) {
            const target = data.slice('rwiz:target:'.length) as RichWizardState['targetApi'];
            state.targetApi = target;
        } else if (data === 'rwiz:toggle:rtl') {
            state.isRtl = !state.isRtl;
        } else if (data === 'rwiz:toggle:skip_entities') {
            state.skipEntityDetection = !state.skipEntityDetection;
        } else if (data === 'rwiz:toggle:draft') {
            state.useDraftThinking = !state.useDraftThinking;
        }

        await deliverRichMessage(
            ctx,
            compileRichWizardBlocks(state),
            compileRichWizardHtml(state),
            { mode: 'edit', title: 'Interactive Rich Configurator' },
        );
        await ctx.answerCallbackQuery();
    });

    bot.callbackQuery('rich_draft_start', async (ctx) => {
        await ctx.answerCallbackQuery({ text: 'Стриминг Rich-черновика с <Thinking>...' });
        await runRichDraftStream(ctx);
    });

    bot.callbackQuery('rich_inspect_payload', async (ctx) => {
        const payload = getInspectorTargetPayload('overview');
        const inspectorProps = {
            target: 'overview' as RichInspectorTarget,
            mode: 'blocks' as RichInspectorMode,
            compiledBlocks: payload.blocks,
            compiledHtml: payload.html,
        };
        await deliverRichMessage(
            ctx,
            compileRichInspectorBlocks(inspectorProps),
            compileRichInspectorHtml(inspectorProps),
            { mode: 'edit', title: 'Rich IR & Payload Inspector' },
        );
        await ctx.answerCallbackQuery();
    });

    bot.callbackQuery(/^rinsp:/, async (ctx) => {
        const [, rawTarget, rawMode] = ctx.callbackQuery.data.split(':');
        const target = (rawTarget || 'overview') as RichInspectorTarget;
        const mode = (rawMode === 'html' ? 'html' : 'blocks') as RichInspectorMode;
        const payload = getInspectorTargetPayload(target);
        const inspectorProps = {
            target,
            mode,
            compiledBlocks: payload.blocks,
            compiledHtml: payload.html,
        };
        await deliverRichMessage(
            ctx,
            compileRichInspectorBlocks(inspectorProps),
            compileRichInspectorHtml(inspectorProps),
            { mode: 'edit', title: 'Rich IR & Payload Inspector' },
        );
        await ctx.answerCallbackQuery();
    });
};

export default registerRichCallbacks;
