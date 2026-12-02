/**
 * @fileoverview Streaming Rich Message Draft simulation (<Thinking> + sendRichMessageDraft)
 * @module example/src/tasks/rich-draft-stream
 */

import type { Context } from 'grammy';
import {
    compileRichDraftBlocks,
    compileRichDraftHtml,
    type RichDraftProps,
} from '../pages/rich-draft';
import { deliverRichMessage, sendRawRichMessageDraft } from './rich-delivery';

const REASONING_STEPS = [
    'Parsing JSX element tree into Rich IR nodes...',
    'Validating 32,768-byte UTF-8 limit and block nesting depth...',
    'Compiling <Thinking> block with { draft: true }...',
    'Building final InputRichMessage without <Thinking>...',
];

const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Streams 3 ephemeral draft updates via raw Bot API `sendRichMessageDraft` containing
 * `<Thinking>`, then persists the final answer via `deliverRichMessage(...)` (`draft: false`).
 */
export const runRichDraftStream = async (ctx: Context): Promise<void> => {
    const chatId = ctx.chat?.id;
    if (!chatId) return;

    const draftId = Math.floor(Date.now() / 1000) & 0x7fffffff || 1;

    for (let i = 1; i <= 3; i++) {
        const draftProps: RichDraftProps = {
            step: i,
            thinkingSteps: REASONING_STEPS.slice(0, i),
            answerText: `Generating structured response (${i}/3)...`,
            isFinal: false,
        };
        const draftMsg = compileRichDraftBlocks(draftProps);
        await sendRawRichMessageDraft(ctx.api, chatId, draftId, draftMsg);
        await sleep(650);
    }

    const finalProps: RichDraftProps = {
        step: REASONING_STEPS.length,
        thinkingSteps: REASONING_STEPS,
        answerText:
            'Streaming complete! Ephemeral drafts with <Thinking> render with { draft: true } via sendRichMessageDraft(), while the final message is persisted with { draft: false } via sendRichMessage().',
        isFinal: true,
    };

    const finalBlocks = compileRichDraftBlocks(finalProps);
    const finalHtml = compileRichDraftHtml(finalProps);

    await deliverRichMessage(ctx, finalBlocks, finalHtml, {
        mode: 'send',
        title: 'Rich draft streaming completed',
    });
};
