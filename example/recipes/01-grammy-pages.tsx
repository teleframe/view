/**
 * @fileoverview Recipe 01 — "Every Message is a Page" with grammY
 *
 * Demonstrates:
 * - Compiling JSX screens to `{ text, entities }` with `toMessagePayload()`
 * - In-place screen editing guarded by `isSameMessage()` + `'message is not modified'`
 * - Splitting long logs/reports safely across Telegram's 4,096 UTF-16 limit via `renderChunks()`
 *
 * Run:
 *   TELEGRAM_BOT_TOKEN=123:abc bun run example/recipes/01-grammy-pages.tsx
 */

import {
    Blockquote,
    Bold,
    Br,
    Code,
    Italic,
    renderChunks,
    type RenderResult,
} from '@teleframe/view/native';
import { isSameMessage, toMessagePayload } from '@teleframe/view/native/helpers';
import { Bot, type Context, GrammyError, InlineKeyboard } from 'grammy';

type Tab = 'overview' | 'metrics' | 'logs';

interface PageState {
    tab: Tab;
    refreshCount: number;
    lastPayload?: RenderResult;
}

const sessions = new Map<string, PageState>();

const getSession = (chatId: number, messageId: number): PageState => {
    const key = `${chatId}:${messageId}`;
    let state = sessions.get(key);
    if (!state) {
        state = { tab: 'overview', refreshCount: 0 };
        sessions.set(key, state);
    }
    return state;
};

const DashboardPage = ({ tab, refreshCount }: Pick<PageState, 'tab' | 'refreshCount'>) => (
    <>
        <Bold>📦 Deployment Control Panel</Bold>
        <Br />
        Active tab: <Code>{tab}</Code> · Refreshes: <Code>{refreshCount}</Code>
        <Br count={2} />
        {tab === 'overview' ? (
            <Blockquote>
                <Bold>Cluster Health</Bold>
                <Br />
                API Gateway: <Code>200 OK</Code>
                <Br />
                Queue Lag: <Code>12 ms</Code>
            </Blockquote>
        ) : tab === 'metrics' ? (
            <Blockquote>
                <Bold>Throughput (5m avg)</Bold>
                <Br />
                Requests: <Code>4,820 req/s</Code>
                <Br />
                Error Rate: <Code>0.03%</Code>
            </Blockquote>
        ) : (
            <Blockquote expandable>
                <Bold>Recent Events</Bold>
                <Br />
                [12:00:01] Released <Code>v2.4.0</Code> to eu-central-1
                <Br />
                [12:00:14] Health probes passed (12/12)
                <Br />
                [12:01:02] Autoscaler steady at 6 replicas
            </Blockquote>
        )}
        <Br count={2} />
        <Italic>Tap a button below to edit this message in place.</Italic>
    </>
);

const buildNavKeyboard = (activeTab: Tab): InlineKeyboard => {
    const label = (tab: Tab, title: string) => (tab === activeTab ? `• ${title}` : title);
    return new InlineKeyboard()
        .text(label('overview', 'Overview'), 'tab:overview')
        .text(label('metrics', 'Metrics'), 'tab:metrics')
        .text(label('logs', 'Logs'), 'tab:logs')
        .row()
        .text('🔄 Refresh', 'action:refresh');
};

const editPage = async (
    ctx: Context,
    state: PageState,
    nextPayload: RenderResult,
): Promise<void> => {
    // Skip the Bot API call entirely if text and entities are structurally unchanged.
    if (isSameMessage(state.lastPayload, nextPayload)) {
        await ctx.answerCallbackQuery({ text: 'Already up to date' });
        return;
    }

    try {
        await ctx.editMessageText(nextPayload.text, {
            // grammy@1.35.0 @grammyjs/types predates Bot API 9.0/10.4 entity variants (e.g. date_time)
            entities: nextPayload.entities as never,
            reply_markup: buildNavKeyboard(state.tab),
        });
        state.lastPayload = nextPayload;
    } catch (err) {
        const isUnchanged =
            err instanceof GrammyError &&
            err.description.toLowerCase().includes('message is not modified');
        if (!isUnchanged) throw err;
    } finally {
        await ctx.answerCallbackQuery();
    }
};

const LongReport = ({ entries }: { entries: string[] }) => (
    <>
        <Bold>📜 Full Deployment Audit Log</Bold>
        <Br count={2} />
        {entries.map((line, i) => (
            <>
                <Code>{String(i + 1).padStart(3, '0')}</Code> {line}
                <Br />
            </>
        ))}
    </>
);

export const createPagesBot = (token: string): Bot => {
    const bot = new Bot(token);

    bot.command('start', async (ctx) => {
        const payload = toMessagePayload(<DashboardPage tab="overview" refreshCount={0} />);
        const sent = await ctx.reply(payload.text, {
            // grammy@1.35.0 @grammyjs/types predates Bot API 9.0/10.4 entity variants (e.g. date_time)
            entities: payload.entities as never,
            reply_markup: buildNavKeyboard('overview'),
        });
        sessions.set(`${sent.chat.id}:${sent.message_id}`, {
            tab: 'overview',
            refreshCount: 0,
            lastPayload: payload,
        });
    });

    bot.callbackQuery(/^tab:(overview|metrics|logs)$/, async (ctx) => {
        const chatId = ctx.chat?.id;
        const messageId = ctx.callbackQuery.message?.message_id;
        if (chatId === undefined || messageId === undefined) return;

        const state = getSession(chatId, messageId);
        state.tab = ctx.match[1] as Tab;
        await editPage(ctx, state, toMessagePayload(<DashboardPage {...state} />));
    });

    bot.callbackQuery('action:refresh', async (ctx) => {
        const chatId = ctx.chat?.id;
        const messageId = ctx.callbackQuery.message?.message_id;
        if (chatId === undefined || messageId === undefined) return;

        const state = getSession(chatId, messageId);
        state.refreshCount += 1;
        await editPage(ctx, state, toMessagePayload(<DashboardPage {...state} />));
    });

    // Automatically splits long reports into multiple entity-safe Telegram messages.
    bot.command('logs', async (ctx) => {
        const entries = Array.from(
            { length: 120 },
            (_, idx) =>
                `worker-${(idx % 6) + 1} processed job #${1000 + idx} in ${10 + (idx % 40)}ms`,
        );
        const chunks = renderChunks(<LongReport entries={entries} />);
        for (const chunk of chunks) {
            await ctx.reply(chunk.text, {
                // grammy@1.35.0 @grammyjs/types predates Bot API 9.0/10.4 entity variants (e.g. date_time)
                entities: chunk.entities as never,
            });
        }
    });

    return bot;
};

if (import.meta.main) {
    const token = process.env.TELEGRAM_BOT_TOKEN;
    if (!token) {
        throw new Error('Set TELEGRAM_BOT_TOKEN before running this recipe.');
    }
    const bot = createPagesBot(token);
    await bot.start();
}
