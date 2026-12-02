/**
 * @fileoverview Rich Messages slash command registrations for the example bot
 * @module examples/src/rich-commands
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
} from './pages';
import { deliverRichMessage, runRichDraftStream } from './tasks';

/**
 * Registers all `/rich*` showcase commands onto the bot instance.
 */
export const registerRichCommands = (bot: Bot): void => {
    bot.command(['rich', 'rich_overview'], async (ctx) => {
        const firstName = ctx.from?.first_name ?? 'Explorer';
        await deliverRichMessage(
            ctx,
            compileRichOverviewBlocks({ firstName }),
            compileRichOverviewHtml({ firstName }),
            { title: 'Rich Messages Overview' },
        );
    });

    bot.command('rich_tables', async (ctx) => {
        await deliverRichMessage(ctx, compileRichTablesBlocks(), compileRichTablesHtml(), {
            title: 'Rich Tables, Details & Footnotes',
        });
    });

    bot.command(['rich_media', 'rich_math'], async (ctx) => {
        await deliverRichMessage(ctx, compileRichMediaMathBlocks(), compileRichMediaMathHtml(), {
            title: 'Rich Media, LaTeX Math & Map',
        });
    });

    bot.command('rich_buttons', async (ctx) => {
        await deliverRichMessage(
            ctx,
            compileRichButtonsBlocks(DEFAULT_RICH_BUTTONS_STATE),
            compileRichButtonsHtml(DEFAULT_RICH_BUTTONS_STATE),
            { title: 'Rich Buttons & Interaction Lab' },
        );
    });

    bot.command('rich_wizard', async (ctx) => {
        await deliverRichMessage(
            ctx,
            compileRichWizardBlocks(DEFAULT_RICH_WIZARD_STATE),
            compileRichWizardHtml(DEFAULT_RICH_WIZARD_STATE),
            { title: 'Interactive Rich Configurator' },
        );
    });

    bot.command('rich_draft', async (ctx) => {
        await runRichDraftStream(ctx);
    });

    bot.command('rich_functional', async (ctx) => {
        await deliverRichMessage(ctx, compileRichFunctionalBlocks(), compileRichFunctionalHtml(), {
            title: 'Zero-JSX Functional Rich Builder',
        });
    });

    bot.command('rich_inspect', async (ctx) => {
        const props = {
            target: 'overview' as const,
            mode: 'blocks' as const,
            compiledBlocks: compileRichOverviewBlocks(),
            compiledHtml: compileRichOverviewHtml(),
        };
        await deliverRichMessage(
            ctx,
            compileRichInspectorBlocks(props),
            compileRichInspectorHtml(props),
            { title: 'Rich IR & Payload Inspector' },
        );
    });
};
