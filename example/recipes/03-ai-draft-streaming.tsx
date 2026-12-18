/** @jsxImportSource @teleframe/view/rich */
/**
 * @fileoverview Recipe 03 — AI Reasoning `<Thinking>` Draft Streaming
 *
 * Demonstrates:
 * - Throttled, diff-aware draft streaming with `createRichDraftStream()`
 * - Streaming ephemeral `<Thinking>` traces via raw Bot API `sendRichMessageDraft`
 * - Persisting the clean final answer via `stream.complete()` (uses `renderFinal()` to strip `<Thinking>`)
 *
 * Run dry-run (logs compiled payloads without hitting Telegram):
 *   bun run example/recipes/03-ai-draft-streaming.tsx
 *
 * Run live against Telegram Bot API:
 *   TELEGRAM_BOT_TOKEN=123:abc TELEGRAM_CHAT_ID=123456789 bun run example/recipes/03-ai-draft-streaming.tsx
 */

import {
    Bold,
    Checkbox,
    Footer,
    H2,
    Italic,
    P,
    Thinking,
    type InputRichMessage,
} from '@teleframe/view/rich';
import { createRichDraftStream } from '@teleframe/view/rich/helpers';

const callBotApi = async (
    token: string,
    method: 'sendRichMessageDraft' | 'sendRichMessage',
    body: Record<string, unknown>,
): Promise<unknown> => {
    const response = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
    });
    if (!response.ok) {
        const text = await response.text();
        throw new Error(`Telegram ${method} failed (${response.status}): ${text}`);
    }
    return response.json();
};

const AssistantResponse = ({
    reasoningSteps,
    answer,
}: {
    reasoningSteps: string[];
    answer: string;
}) => (
    <>
        <H2>🤖 Release Risk Summary</H2>
        {/* Automatically allowed when draft: true and stripped by renderFinal() on complete(). */}
        <Thinking>
            <P>
                <Bold>Chain of Thought</Bold>
            </P>
        </Thinking>
        {reasoningSteps.map((step, idx) => (
            <Checkbox key={idx} checked={idx < reasoningSteps.length - 1}>
                {step}
            </Checkbox>
        ))}
        <P>{answer}</P>
        <Footer>
            <Italic>Generated with @teleframe/view/rich streaming drafts</Italic>
        </Footer>
    </>
);

export interface StreamOptions {
    chatId: number | string;
    token?: string;
    minIntervalMs?: number;
}

export async function runAiDraftDemo({
    chatId,
    token,
    minIntervalMs = 700,
}: StreamOptions): Promise<InputRichMessage> {
    let finalPayload: InputRichMessage | undefined;

    const stream = createRichDraftStream({
        minIntervalMs,
        sendDraft: async (draftId, payload) => {
            if (!token) {
                console.log(
                    `[dry-run] sendRichMessageDraft #${draftId} (${payload.blocks?.length ?? 0} blocks)`,
                );
                return;
            }
            await callBotApi(token, 'sendRichMessageDraft', {
                chat_id: chatId,
                draft_id: draftId,
                rich_message: payload,
            });
        },
        sendFinal: async (payload) => {
            finalPayload = payload;
            if (!token) {
                console.log(
                    `[dry-run] sendRichMessage FINAL (${payload.blocks?.length ?? 0} blocks)`,
                );
                return payload;
            }
            return callBotApi(token, 'sendRichMessage', {
                chat_id: chatId,
                rich_message: payload,
            });
        },
    });

    const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
    const steps = [
        'Reading deployment diff and changelog...',
        'Checking canary latency and error budget...',
        'Synthesizing recommendation...',
    ];

    for (let i = 1; i <= steps.length; i++) {
        const tree = (
            <AssistantResponse
                reasoningSteps={steps.slice(0, i)}
                answer={`Drafting summary (${i}/${steps.length})...`}
            />
        );
        const sent = await stream.update(tree);
        if (!sent) {
            console.log(`Skipped update ${i} (deduplicated or throttled)`);
        }
        await sleep(minIntervalMs + 50);
    }

    // renderFinal() automatically removes <Thinking> blocks from the persisted message.
    await stream.complete(
        <AssistantResponse
            reasoningSteps={steps}
            answer={
                'Canary is green: p95 latency improved 14% and error rate stayed at 0.02%. Safe to promote to 100%.'
            }
        />,
    );

    if (!finalPayload) {
        throw new Error('Final payload was not captured');
    }
    return finalPayload;
}

if (import.meta.main) {
    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID ?? 123456789;
    const finalMsg = await runAiDraftDemo({ chatId, token });
    const hasThinking = finalMsg.blocks?.some((block) => block.type === 'thinking') ?? false;
    console.log('Done! Final contains <Thinking>:', hasThinking);
    console.log('Tip: set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID for live delivery.');
}
