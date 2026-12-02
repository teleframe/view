/**
 * @fileoverview Inline RichText and HTML compilation for Rich IR
 * @module @teleframe/view/rich/ir/inline
 */

import {
    escapeAttr,
    escapeHtml,
    normalizeInteger,
    normalizeTimestamp,
    RAW_HTML_TYPE,
    type ResolvedNode,
    type TeleframeElement,
} from '@core';
import type { RichMessageButton, RichText, RichTextNode } from '../types';
import { buildButton } from './buttons';
import {
    emitFormattingNode,
    emitLinkNode,
    extractPlainText,
    normalizeRichText,
} from './inline-helpers';
import { isElement } from './shared';

export interface InlineCompileState {
    markRawHtml: () => void;
}

export const createInlineCompiler = (state: InlineCompileState) => {
    const buildNodes = (
        input: ResolvedNode,
        nodesOut: RichTextNode[],
        htmlOut: { html: string },
    ): void => {
        if (input === null || input === undefined || typeof input === 'boolean') return;
        if (typeof input === 'string' || typeof input === 'number') {
            const s = String(input);
            if (s.length > 0) {
                nodesOut.push(s);
                htmlOut.html += escapeHtml(s);
            }
            return;
        }
        if (Array.isArray(input)) {
            for (const item of input) buildNodes(item, nodesOut, htmlOut);
            return;
        }
        if (!isElement(input)) return;

        if (input.type === RAW_HTML_TYPE) {
            state.markRawHtml();
            const raw = String(input.props?.html ?? '');
            htmlOut.html += raw;
            const stripped = raw.replace(/<[^>]*>/g, '');
            if (stripped.length > 0) nodesOut.push(stripped);
            return;
        }

        if (typeof input.type !== 'string') return;
        compileTagNode(input, nodesOut, htmlOut);
    };

    const compileTagNode = (
        input: TeleframeElement,
        nodesOut: RichTextNode[],
        htmlOut: { html: string },
    ): void => {
        const tag = (input.type as string).toLowerCase();
        const props = input.props ?? {};

        if (tag === 'br') {
            const count = normalizeInteger(props.count ?? props.lines, 1, 1, 100);
            const nl = '\n'.repeat(count);
            nodesOut.push(nl);
            htmlOut.html += props.as === 'br' ? '<br>'.repeat(count) : nl;
            return;
        }

        if (tag === 'tg-button') {
            const built: { button: RichMessageButton; html: string } = buildButton(
                input,
                toRichText,
            );
            nodesOut.push({ type: 'button', button: built.button });
            htmlOut.html += built.html;
            return;
        }

        const innerNodes: RichTextNode[] = [];
        const innerHtml = { html: '' };
        buildNodes(props.children as ResolvedNode, innerNodes, innerHtml);
        const innerRt = normalizeRichText(innerNodes);

        if (tag === 'span') {
            const isSpoiler = props.class === 'tg-spoiler' || props.className === 'tg-spoiler';
            if (isSpoiler) {
                if (innerRt !== '') nodesOut.push({ type: 'spoiler', text: innerRt });
                htmlOut.html += `<span class="tg-spoiler">${innerHtml.html}</span>`;
            } else {
                nodesOut.push(...innerNodes);
                htmlOut.html += innerHtml.html;
            }
            return;
        }

        if (tag === 'a') {
            const href = (props.href ?? props.url) as string | undefined;
            if (href !== undefined) {
                if (innerRt !== '') emitLinkNode(href, innerRt, nodesOut);
                htmlOut.html += `<a href="${escapeAttr(href)}">${innerHtml.html}</a>`;
            }
            return;
        }

        if (tag === 'tg-emoji') {
            const emojiId = String(props['emoji-id'] ?? '');
            const altText = extractPlainText(innerNodes) || '👍';
            nodesOut.push({
                type: 'custom_emoji',
                custom_emoji_id: emojiId,
                alternative_text: altText,
            });
            htmlOut.html += `<tg-emoji emoji-id="${escapeAttr(emojiId)}">${innerHtml.html}</tg-emoji>`;
            return;
        }

        if (tag === 'tg-time') {
            const unix = normalizeTimestamp(props.unix);
            const format = props.format ? String(props.format) : '';
            if (innerRt !== '') {
                nodesOut.push({
                    type: 'date_time',
                    text: innerRt,
                    unix_time: unix,
                    date_time_format: format,
                });
            }
            const fmtAttr = format ? ` format="${escapeAttr(format)}"` : '';
            htmlOut.html += `<tg-time unix="${unix}"${fmtAttr}>${innerHtml.html}</tg-time>`;
            return;
        }

        if (tag === 'tg-reference') {
            const name = String(props.name ?? '');
            if (innerRt !== '') nodesOut.push({ type: 'reference', text: innerRt, name });
            htmlOut.html += `<tg-reference name="${escapeAttr(name)}">${innerHtml.html}</tg-reference>`;
            return;
        }

        if (tag === 'tg-math') {
            const expr = extractPlainText(innerNodes);
            if (expr.length > 0)
                nodesOut.push({ type: 'mathematical_expression', expression: expr });
            htmlOut.html += `<tg-math>${innerHtml.html}</tg-math>`;
            return;
        }

        htmlOut.html += `<${tag}>${innerHtml.html}</${tag}>`;
        if (innerRt !== '') emitFormattingNode(tag, innerRt, innerNodes, nodesOut);
    };

    const toRichText = (
        input: ResolvedNode,
    ): { richText: RichText; html: string; plainText: string } => {
        const nodesOut: RichTextNode[] = [];
        const htmlOut = { html: '' };
        buildNodes(input, nodesOut, htmlOut);
        return {
            richText: normalizeRichText(nodesOut),
            html: htmlOut.html,
            plainText: extractPlainText(nodesOut),
        };
    };

    return { toRichText };
};
