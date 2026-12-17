/**
 * @fileoverview Caption and list block compilation for Rich IR
 * @module @teleframe/view/rich/ir/containers
 */

import { escapeAttr, type ResolvedNode, type TeleframeElement } from '@core';
import { RichValidationError } from '../errors.ts';
import type {
    InputRichBlock,
    InputRichBlockList,
    InputRichBlockListItem,
    RichBlockCaption,
    RichText,
} from '../types/index.ts';
import type { RichTextCompiler } from './buttons.ts';
import { flattenNodes, isElement } from './shared.ts';

/** Compiles a list of resolved child nodes into Rich blocks and HTML fragments. */
export type BlockCompiler = (input: ResolvedNode) => {
    blocks: InputRichBlock[];
    htmlFragments: string[];
};

/**
 * Extracts caption text and optional `<cite>` attribution from `<figcaption>` or `<caption>`.
 *
 * @param captionEl - Caption element node
 * @param toRichText - Inline RichText compiler
 * @returns Compiled `RichBlockCaption` (if non-empty) and sanitized HTML string
 */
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

const compileListItemElement = (
    el: TeleframeElement,
    computedValue: number | undefined,
    resolvedType: InputRichBlockListItem['type'] | undefined,
    toRichText: RichTextCompiler,
): { item: InputRichBlockListItem; html: string } => {
    const tag = (el.type as string).toLowerCase();
    const itemProps = el.props ?? {};
    const isCheckboxTag = tag === 'checkbox';

    const itemChildren = flattenNodes(itemProps.children as ResolvedNode);
    const itemBlocks: InputRichBlock[] = [];
    const htmlParts: string[] = [];
    let inlineNodes: ResolvedNode[] = [];
    let totalPlainText = '';

    const flushInlineNodes = () => {
        if (inlineNodes.length === 0) return;
        const { richText, html, plainText } = toRichText(inlineNodes);
        inlineNodes = [];
        totalPlainText += plainText;
        if (plainText.length > 0) itemBlocks.push({ type: 'paragraph', text: richText });
        if (html.length > 0) htmlParts.push(html);
    };

    for (const lc of itemChildren) {
        if (isElement(lc) && typeof lc.type === 'string') {
            const childTag = lc.type.toLowerCase();
            if (childTag === 'ul' || childTag === 'ol') {
                flushInlineNodes();
                const sub = buildListBlock(lc, childTag === 'ol', toRichText);
                itemBlocks.push(sub.block);
                htmlParts.push(sub.html);
                continue;
            }
            if (childTag === 'p') {
                flushInlineNodes();
                const { richText, html, plainText } = toRichText(
                    lc.props?.children as ResolvedNode,
                );
                totalPlainText += plainText;
                if (plainText.length > 0 || html.length > 0) {
                    itemBlocks.push({ type: 'paragraph', text: richText });
                    htmlParts.push(`<p>${html}</p>`);
                }
                continue;
            }
        }
        inlineNodes.push(lc);
    }
    flushInlineNodes();

    const isChecked = isCheckboxTag && Boolean(itemProps.checked);

    if (isCheckboxTag && totalPlainText.trim().length === 0) {
        throw new RichValidationError('<checkbox> must contain non-empty label text.', {
            tagPath: 'checkbox',
        });
    }

    const item: InputRichBlockListItem = { blocks: itemBlocks };
    if (!isCheckboxTag) {
        if (computedValue !== undefined) item.value = computedValue;
        if (resolvedType !== undefined) item.type = resolvedType;
    } else {
        item.has_checkbox = true;
        if (isChecked) item.is_checked = true;
    }

    const attrs: string[] = [];
    if (!isCheckboxTag) {
        if (itemProps.value !== undefined) attrs.push(`value="${escapeAttr(itemProps.value)}"`);
        if (itemProps.type !== undefined) attrs.push(`type="${escapeAttr(itemProps.type)}"`);
    }
    const attrStr = attrs.length > 0 ? ` ${attrs.join(' ')}` : '';
    const checkboxHtml = isCheckboxTag
        ? isChecked
            ? '<input type="checkbox" checked>'
            : '<input type="checkbox">'
        : '';

    return {
        item,
        html: `<li${attrStr}>${checkboxHtml}${htmlParts.join('')}</li>`,
    };
};

/**
 * Compiles consecutive `<checkbox>` elements into an unordered `InputRichBlockList`
 * and `<ul><li><input type="checkbox">...</li></ul>` HTML.
 *
 * @param checkboxElements - Adjacent `<checkbox>` elements to group
 * @param toRichText - Inline RichText compiler
 * @returns Compiled `InputRichBlockList` and `<ul>` HTML string
 */
export const buildCheckboxGroupBlock = (
    checkboxElements: TeleframeElement[],
    toRichText: RichTextCompiler,
): { block: InputRichBlockList; html: string } => {
    const items: InputRichBlockListItem[] = [];
    const htmlItems: string[] = [];
    for (const cb of checkboxElements) {
        const compiled = compileListItemElement(cb, undefined, undefined, toRichText);
        items.push(compiled.item);
        htmlItems.push(compiled.html);
    }
    return {
        block: { type: 'list', items },
        html: `<ul>${htmlItems.join('')}</ul>`,
    };
};

/**
 * Compiles a `<ul>` or `<ol>` element into an `InputRichBlockList` and HTML list string.
 *
 * @param el - List element (`<ul>` or `<ol>`)
 * @param ordered - Whether the list is ordered (`<ol>`)
 * @param toRichText - Inline RichText compiler
 * @returns Compiled `InputRichBlockList` and `<ul>`/`<ol>` HTML string
 */
export const buildListBlock = (
    el: TeleframeElement,
    ordered: boolean,
    toRichText: RichTextCompiler,
): { block: InputRichBlockList; html: string } => {
    const props = el.props ?? {};
    const children = flattenNodes(props.children as ResolvedNode);
    const liElements: TeleframeElement[] = [];

    for (const child of children) {
        if (typeof child === 'string' && !child.trim()) continue;
        if (!isElement(child) || typeof child.type !== 'string') continue;
        if (child.type.toLowerCase() !== 'li') continue;
        liElements.push(child);
    }

    const items: InputRichBlockListItem[] = [];
    const htmlItems: string[] = [];
    const reversed = ordered && props.reversed === true;
    const step = reversed ? -1 : 1;
    let currentValue = ordered
        ? props.start !== undefined
            ? Number(props.start)
            : reversed
              ? liElements.length
              : 1
        : undefined;
    const defaultListType = ordered
        ? ((props.type !== undefined ? String(props.type) : '1') as InputRichBlockListItem['type'])
        : undefined;

    for (const liEl of liElements) {
        const liProps = liEl.props ?? {};
        let itemValue: number | undefined;
        if (ordered) {
            if (liProps.value !== undefined) {
                itemValue = Number(liProps.value);
                currentValue = itemValue + step;
            } else {
                itemValue = currentValue;
                currentValue = (currentValue as number) + step;
            }
        }
        const itemType = ordered
            ? ((liProps.type !== undefined
                  ? String(liProps.type)
                  : defaultListType) as InputRichBlockListItem['type'])
            : undefined;
        const compiled = compileListItemElement(liEl, itemValue, itemType, toRichText);
        items.push(compiled.item);
        htmlItems.push(compiled.html);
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
