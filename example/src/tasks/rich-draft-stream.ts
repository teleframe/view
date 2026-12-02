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
    'Разбираем JSX-дерево в узлы Rich IR...',
    'Проверяем лимит 32 768 байт UTF-8 и глубину вложенности блоков...',
    'Компилируем блок <Thinking> с параметром { draft: true }...',
    'Формируем финальный InputRichMessage без <Thinking>...',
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
            answerText: `Генерация структурированного ответа (${i}/3)...`,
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
            'Стриминг завершён! Временные черновики с <Thinking> рендерятся с { draft: true } через sendRichMessageDraft(), а финальное сообщение сохраняется с { draft: false } через sendRichMessage().',
        isFinal: true,
    };

    const finalBlocks = compileRichDraftBlocks(finalProps);
    const finalHtml = compileRichDraftHtml(finalProps);

    await deliverRichMessage(ctx, finalBlocks, finalHtml, {
        mode: 'send',
        title: 'Стриминг Rich-черновика завершён',
    });
};
