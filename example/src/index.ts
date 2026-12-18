/**
 * @fileoverview Main entry point and bot controller with forum topics & interactive markup
 * @module examples/src/index
 */

import { Bold } from '@teleframe/view/native';
import { toHtmlPayload } from '@teleframe/view/native/helpers';
import type { Context } from 'grammy';
import { bot } from './bot';
import { registerCallbacks } from './callbacks';
import { env } from './env';
import { getMenuKeyboard, getRichMenuKeyboard } from './keyboards';
import {
    renderCodePage,
    renderDatesPage,
    renderEntitiesPage,
    renderLimitsPage,
    renderListsPage,
    renderManifestoPage,
    renderProfilePage,
    renderSafetyPage,
    renderStartPage,
    renderTopicHubPage,
    renderTypographyPage,
    renderWidgetsPage,
} from './pages';
import { registerRichCommands } from './rich-commands';
import { startLiveProgressTask } from './tasks';
import { TOPIC_SPECS, ensureForumTopics, renameTopic } from './topics';
import type { ChatForumTopics, TopicCategory } from './topics/types';

const initializeNewTopics = async (
    ctx: Context,
    topics: ChatForumTopics,
    newCreated: TopicCategory[],
): Promise<void> => {
    const chatId = ctx.chat?.id;
    if (!chatId) return;

    for (const category of newCreated) {
        const topic = topics[category];
        if (!topic?.threadId) continue;

        const spec = TOPIC_SPECS[category];
        const html = renderTopicHubPage({
            category,
            topicName: spec.name,
            description: spec.description,
        });

        await ctx.api.sendMessage(chatId, html, {
            message_thread_id: topic.threadId,
            parse_mode: 'HTML',
            reply_markup:
                category === 'native'
                    ? getMenuKeyboard()
                    : category === 'rich-text'
                      ? getRichMenuKeyboard()
                      : undefined,
        });
    }
};

bot.command(['start', 'setup', 'help'], async (ctx) => {
    const userId = ctx.from?.id ?? 0;
    const firstName = ctx.from?.first_name ?? 'Friend';
    const currentThreadId = ctx.message?.message_thread_id;
    const isForum = Boolean(
        ctx.chat?.type === 'supergroup' &&
        (ctx.chat?.is_forum || ctx.message?.is_topic_message || currentThreadId !== undefined),
    );

    if (isForum) {
        const { topics, newCreated } = await ensureForumTopics(ctx);
        await initializeNewTopics(ctx, topics, newCreated);
    }

    const html = renderStartPage({ userId, firstName, isForum });
    await ctx.reply(html, { parse_mode: 'HTML', reply_markup: getMenuKeyboard() });
});

bot.command('rename', async (ctx) => {
    const threadId = ctx.message?.message_thread_id;
    if (threadId) {
        const name = ctx.match?.trim() || 'Native Components';
        await renameTopic(ctx, threadId, name);
        const renamed = toHtmlPayload(['✅ Topic renamed to ', Bold(name)]);
        await ctx.reply(renamed.text, { parse_mode: renamed.parse_mode });
    }
});

bot.command('profile', async (ctx) => {
    const html = renderProfilePage({
        userId: ctx.from?.id ?? 0,
        firstName: ctx.from?.first_name ?? 'Friend',
        username: ctx.from?.username,
    });
    await ctx.reply(html, { parse_mode: 'HTML', reply_markup: getMenuKeyboard() });
});

bot.command('progress', async (ctx) => {
    await startLiveProgressTask(ctx);
});

bot.command(['demo', 'typography'], async (ctx) => {
    await ctx.reply(renderTypographyPage(), {
        parse_mode: 'HTML',
        reply_markup: getMenuKeyboard(),
    });
});

bot.command('code', async (ctx) => {
    await ctx.reply(renderCodePage(), { parse_mode: 'HTML', reply_markup: getMenuKeyboard() });
});

bot.command('lists', async (ctx) => {
    await ctx.reply(renderListsPage(), { parse_mode: 'HTML', reply_markup: getMenuKeyboard() });
});

bot.command(['widgets', 'bars'], async (ctx) => {
    const { text, entities } = renderWidgetsPage();
    // grammy@1.35.0 @grammyjs/types predates Bot API 9.0/10.4 entity variants (e.g. date_time)
    await ctx.reply(text, { entities: entities as never, reply_markup: getMenuKeyboard() });
});

bot.command(['dates', 'time'], async (ctx) => {
    await ctx.reply(renderDatesPage(), { parse_mode: 'HTML', reply_markup: getMenuKeyboard() });
});

bot.command('entities', async (ctx) => {
    await ctx.reply(renderEntitiesPage(), { parse_mode: 'HTML', reply_markup: getMenuKeyboard() });
});

bot.command('safety', async (ctx) => {
    await ctx.reply(renderSafetyPage(), { parse_mode: 'HTML', reply_markup: getMenuKeyboard() });
});

bot.command('limits', async (ctx) => {
    await ctx.reply(renderLimitsPage(), { parse_mode: 'HTML', reply_markup: getMenuKeyboard() });
});

bot.command('manifesto', async (ctx) => {
    await ctx.reply(renderManifestoPage(), { parse_mode: 'HTML', reply_markup: getMenuKeyboard() });
});

registerRichCommands(bot);
registerCallbacks(bot);

console.log(`🤖 Starting bot in ${env.isTestEnv ? 'TEST' : 'PRODUCTION'} environment...`);
await bot.api.deleteWebhook({ drop_pending_updates: true });

bot.start({
    onStart: (info) => {
        console.log(`✨ Bot started as @${info.username} (ID: ${info.id})`);
        console.log('👉 Send /start in DM or add bot to a Forum Supergroup to test topics!');
    },
});
