/**
 * @fileoverview Caption and list block compilation for Rich IR
 * @module @teleframe/view/rich/ir/containers
 */

import { escapeAttr, type ResolvedNode, type TeleframeElement } from '@core';
import type {
    InputRichBlock,
    InputRichBlockList,
    InputRichBlockListItem,
    RichBlockCaption,
    RichText,
} from '../types';
import type { RichTextCompiler } from './buttons';
import { flattenNodes, isElement } from './shared';

export type BlockCompiler = (input: ResolvedNode) => {
    blocks: InputRichBlock[];
    htmlFragments: string[];
};

export const parseCaptionElement = (
    captionEl: TeleframeElement,
    toRichText: RichTextCompiler,
): { caption?: RichBlockCaption; html: string } => {
    const capChildren = flattenNodes(captionEl.props?.children as ResolvedNode);
    const textNodes: ResolvedNode[] = [];
    let creditRt: RichText | undefined;
    let creditHtml = '';
    for (const cc of capChildren) {
        if (isElement(cc) && typeof cc.type === 'string' && cc.type.toLowerCase() === 'cite') {
            const parsed = toRichText(cc.props?.children as ResolvedNode);
            if (parsed.plainText.length > 0) {
                creditRt = parsed.richText;
                creditHtml = `<cite>${parsed.html}</cite>`;
            }
        } else {
            textNodes.push(cc);
        }
    }
    const parsedText = toRichText(textNodes);
    const fullHtml = `${parsedText.html}${creditHtml}`;
    if (parsedText.plainText.length === 0 && !creditRt) return { html: fullHtml };
    return {
        caption: { text: parsedText.richText, ...(creditRt ? { credit: creditRt } : {}) },
        html: fullHtml,
    };
};

export const buildListBlock = (
    el: TeleframeElement,
    ordered: boolean,
    toRichText: RichTextCompiler,
): { block: InputRichBlockList; html: string } => {
    const props = el.props ?? {};
    const children = flattenNodes(props.children as ResolvedNode);
    const items: InputRichBlockListItem[] = [];
    const htmlItems: string[] = [];

    for (const child of children) {
        if (typeof child === 'string' && !child.trim()) continue;
        if (
            !isElement(child) ||
            typeof child.type !== 'string' ||
            child.type.toLowerCase() !== 'li'
        ) {
            continue;
        }
        const liProps = child.props ?? {};
        const liChildren = flattenNodes(liProps.children as ResolvedNode);
        const inlineNodes: ResolvedNode[] = [];
        const nestedLists: InputRichBlockList[] = [];
        let nestedHtml = '';

        for (const lc of liChildren) {
            if (
                isElement(lc) &&
                typeof lc.type === 'string' &&
                (lc.type.toLowerCase() === 'ul' || lc.type.toLowerCase() === 'ol')
            ) {
                const sub = buildListBlock(lc, lc.type.toLowerCase() === 'ol', toRichText);
                nestedLists.push(sub.block);
                nestedHtml += sub.html;
            } else {
                inlineNodes.push(lc);
            }
        }

        const { richText, html: inlineHtml, plainText } = toRichText(inlineNodes);
        const itemBlocks: InputRichBlock[] = [];
        if (plainText.length > 0) itemBlocks.push({ type: 'paragraph', text: richText });
        itemBlocks.push(...nestedLists);

        const item: InputRichBlockListItem = { blocks: itemBlocks };
        if (liProps.value !== undefined) item.value = Number(liProps.value);
        if (liProps.type !== undefined) {
            item.type = String(liProps.type) as InputRichBlockListItem['type'];
        } else if (ordered && props.type !== undefined) {
            item.type = String(props.type) as InputRichBlockListItem['type'];
        }
        if (liProps.checked !== undefined) {
            item.has_checkbox = true;
            if (liProps.checked) item.is_checked = true;
        }
        items.push(item);

        const attrs: string[] = [];
        if (liProps.value !== undefined) attrs.push(`value="${escapeAttr(liProps.value)}"`);
        if (liProps.type !== undefined) attrs.push(`type="${escapeAttr(liProps.type)}"`);
        if (liProps.checked === true) attrs.push('checked');
        const attrStr = attrs.length > 0 ? ` ${attrs.join(' ')}` : '';
        htmlItems.push(`<li${attrStr}>${inlineHtml}${nestedHtml}</li>`);
    }

    const tag = ordered ? 'ol' : 'ul';
    const attrs: string[] = [];
    if (ordered) {
        if (props.start !== undefined) attrs.push(`start="${escapeAttr(props.start)}"`);
        if (props.type !== undefined) attrs.push(`type="${escapeAttr(props.type)}"`);
        if (props.reversed === true) attrs.push('reversed');
    }
    const attrStr = attrs.length > 0 ? ` ${attrs.join(' ')}` : '';
    return {
        block: { type: 'list', items },
        html: `<${tag}${attrStr}>${htmlItems.join('')}</${tag}>`,
    };
};
