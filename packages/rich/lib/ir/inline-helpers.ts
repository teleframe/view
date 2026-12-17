/**
 * @fileoverview Inline RichText normalization, plain-text extraction, and tag helpers
 * @module @teleframe/view/rich/ir/inline-helpers
 */

import { parseTelegramUserMentionId } from '@core';
import type { RichText, RichTextNode } from '../types/index.ts';

export const extractPlainText = (nodes: RichTextNode[]): string => {
    let out = '';
    for (const n of nodes) {
        if (typeof n === 'string') out += n;
        else if (n.type === 'custom_emoji') out += n.alternative_text;
        else if (n.type === 'mathematical_expression') out += n.expression;
        else if (n.type === 'anchor') continue;
        else if (n.type === 'button') {
            out += extractPlainText(Array.isArray(n.button.text) ? n.button.text : [n.button.text]);
        } else {
            out += extractPlainText(Array.isArray(n.text) ? n.text : [n.text]);
        }
    }
    return out;
};

export const normalizeRichText = (nodes: RichTextNode[]): RichText => {
    const compacted: RichTextNode[] = [];
    for (const n of nodes) {
        if (typeof n === 'string') {
            if (n.length === 0) continue;
            const prev = compacted[compacted.length - 1];
            if (typeof prev === 'string') {
                compacted[compacted.length - 1] = prev + n;
            } else {
                compacted.push(n);
            }
        } else {
            compacted.push(n);
        }
    }
    if (compacted.length === 0) return '';
    if (compacted.length === 1 && typeof compacted[0] === 'string') return compacted[0];
    return compacted;
};

export const emitLinkNode = (
    href: string,
    text: RichText,
    plainText: string,
    nodesOut: RichTextNode[],
): void => {
    if (href.startsWith('#')) {
        nodesOut.push({ type: 'anchor_link', text, anchor_name: href.slice(1) });
    } else if (/^mailto:/i.test(href)) {
        const target = href.slice(7).trim().toLowerCase();
        if (plainText.trim().toLowerCase() === target) {
            nodesOut.push({ type: 'email_address', text });
        } else {
            nodesOut.push({ type: 'url', text, url: href });
        }
    } else if (/^tel:/i.test(href)) {
        const target = href.slice(4).trim();
        if (plainText.trim() === target) {
            nodesOut.push({ type: 'phone_number', text });
        } else {
            nodesOut.push({ type: 'url', text, url: href });
        }
    } else {
        const userId = parseTelegramUserMentionId(href);
        if (userId !== null) {
            nodesOut.push({ type: 'text_mention', text, user: { id: userId } });
        } else {
            nodesOut.push({ type: 'url', text, url: href });
        }
    }
};

export const emitFormattingNode = (
    tag: string,
    text: RichText,
    innerNodes: RichTextNode[],
    nodesOut: RichTextNode[],
): void => {
    switch (tag) {
        case 'b':
        case 'strong':
            nodesOut.push({ type: 'bold', text });
            break;
        case 'i':
        case 'em':
            nodesOut.push({ type: 'italic', text });
            break;
        case 'u':
        case 'ins':
            nodesOut.push({ type: 'underline', text });
            break;
        case 's':
        case 'strike':
        case 'del':
            nodesOut.push({ type: 'strikethrough', text });
            break;
        case 'tg-spoiler':
            nodesOut.push({ type: 'spoiler', text });
            break;
        case 'code':
            nodesOut.push({ type: 'code', text });
            break;
        case 'mark':
            nodesOut.push({ type: 'marked', text });
            break;
        case 'sub':
            nodesOut.push({ type: 'subscript', text });
            break;
        case 'sup':
            nodesOut.push({ type: 'superscript', text });
            break;
        default:
            nodesOut.push(...innerNodes);
            break;
    }
};
