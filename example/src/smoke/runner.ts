/**
 * @fileoverview Smoke test execution runner and reporting utilities
 * @module example/smoke/runner
 */

import { render, renderToString } from '@teleframe/view/native';
import type { InputRichMessage, RichHtmlResult } from '@teleframe/view/rich';
import { bot } from '../bot';
import { requireTargetUserId } from '../env';
import { sendRawRichMessage, sendRawRichMessageDraft } from '../tasks/rich-delivery';

export const TARGET_CHAT_ID = requireTargetUserId();

export interface TestReport {
    name: string;
    mode: 'HTML' | 'ENTITIES' | 'RICH' | 'RICH_DRAFT';
    messageId?: number;
    success: boolean;
    error?: string;
    entitiesCount?: number;
}

export const reports: TestReport[] = [];

export async function sendHtmlTest(name: string, jsxTree: any): Promise<void> {
    try {
        const html = renderToString(jsxTree);
        const res = await bot.api.sendMessage(TARGET_CHAT_ID, html, {
            parse_mode: 'HTML',
        });
        reports.push({
            name,
            mode: 'HTML',
            messageId: res.message_id,
            success: true,
            entitiesCount: res.entities?.length ?? 0,
        });
        console.log(`✓ [HTML] ${name} -> msg_id: ${res.message_id}`);
    } catch (err: any) {
        reports.push({
            name,
            mode: 'HTML',
            success: false,
            error: err.description || err.message,
        });
        console.error(`✗ [HTML] ${name} -> ERROR:`, err.description || err.message);
    }
}

export async function sendEntityTest(name: string, jsxTree: any): Promise<void> {
    try {
        const { text, entities } = render(jsxTree);
        const res = await bot.api.sendMessage(TARGET_CHAT_ID, text, {
            // grammy@1.35.0 @grammyjs/types predates Bot API 9.0/10.4 entity variants (e.g. date_time)
            entities: entities as never,
        });
        reports.push({
            name,
            mode: 'ENTITIES',
            messageId: res.message_id,
            success: true,
            entitiesCount: res.entities?.length ?? 0,
        });
        console.log(`✓ [ENTITIES] ${name} -> msg_id: ${res.message_id}`);
    } catch (err: any) {
        reports.push({
            name,
            mode: 'ENTITIES',
            success: false,
            error: err.description || err.message,
        });
        console.error(`✗ [ENTITIES] ${name} -> ERROR:`, err.description || err.message);
    }
}

export async function sendRichTest(
    name: string,
    blocksMsg: InputRichMessage,
    _htmlResult?: RichHtmlResult,
): Promise<void> {
    try {
        const res = (await sendRawRichMessage(bot.api, TARGET_CHAT_ID, blocksMsg)) as {
            message_id?: number;
        };
        const blockCount = blocksMsg.blocks?.length ?? 0;
        reports.push({
            name,
            mode: 'RICH',
            messageId: res?.message_id,
            success: true,
            entitiesCount: blockCount,
        });
        console.log(
            `✓ [RICH] ${name} -> msg_id: ${res?.message_id ?? 'ok'} (blocks: ${blockCount})`,
        );
    } catch (err: any) {
        reports.push({
            name,
            mode: 'RICH',
            success: false,
            error: err.description || err.message,
        });
        console.error(`✗ [RICH] ${name} -> ERROR:`, err.description || err.message);
    }
}

export async function sendRichDraftTest(
    name: string,
    draftId: number,
    blocksMsg: InputRichMessage,
): Promise<void> {
    try {
        await sendRawRichMessageDraft(bot.api, TARGET_CHAT_ID, draftId, blocksMsg);
        const blockCount = blocksMsg.blocks?.length ?? 0;
        reports.push({
            name,
            mode: 'RICH_DRAFT',
            success: true,
            entitiesCount: blockCount,
        });
        console.log(`✓ [RICH_DRAFT] ${name} -> ok (blocks: ${blockCount})`);
    } catch (err: any) {
        reports.push({
            name,
            mode: 'RICH_DRAFT',
            success: false,
            error: err.description || err.message,
        });
        console.error(`✗ [RICH_DRAFT] ${name} -> ERROR:`, err.description || err.message);
    }
}
