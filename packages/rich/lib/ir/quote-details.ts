/**
 * @fileoverview Quotation and disclosure block compilation for Rich IR
 * @module @teleframe/view/rich/ir/quote-details
 */

import { type ResolvedNode, type TeleframeElement } from '@core';
import { RichValidationError } from '../errors.ts';
import type { InputRichBlock, RichText } from '../types/index.ts';
import type { RichTextCompiler } from './buttons.ts';
import type { BlockCompiler } from './containers.ts';
import { flattenNodes, isElement } from './shared.ts';

export const buildQuoteBlock = (
    tag: 'blockquote' | 'aside',
    props: Record<string, unknown>,
    toRichText: RichTextCompiler,
    compileBlocks: BlockCompiler,
): { block: InputRichBlock; html: string } => {
    const childNodes = flattenNodes(props.children as ResolvedNode);
    const contentNodes: ResolvedNode[] = [];
    let creditRt: RichText | undefined;
    let creditHtml = '';
    let creditPlain = '';
    for (const cn of childNodes) {
        if (isElement(cn) && typeof cn.type === 'string' && cn.type.toLowerCase() === 'cite') {
            const parsed = toRichText(cn.props?.children as ResolvedNode);
            creditRt = parsed.richText;
            creditHtml = parsed.html;
            creditPlain = parsed.plainText;
        } else {
            contentNodes.push(cn);
        }
    }
    const creditProp = creditRt && creditPlain.length > 0 ? { credit: creditRt } : {};
    const citeHtml = creditPlain.length > 0 ? `<cite>${creditHtml}</cite>` : '';

    if (tag === 'aside') {
        const { richText, html } = toRichText(contentNodes);
        return {
            block: { type: 'pullquote', text: richText, ...creditProp },
            html: `<aside>${html}${citeHtml}</aside>`,
        };
    }
    const inner = compileBlocks(contentNodes);
    const expandable = Boolean(props.expandable);
    const expAttr = expandable ? ' expandable' : '';
    return {
        block: {
            type: expandable ? 'expandable_blockquote' : 'blockquote',
            blocks: inner.blocks,
            ...creditProp,
        },
        html: `<blockquote${expAttr}>${inner.htmlFragments.join('')}${citeHtml}</blockquote>`,
    };
};

export const buildDetailsBlock = (
    props: Record<string, unknown>,
    toRichText: RichTextCompiler,
    compileBlocks: BlockCompiler,
): { block: InputRichBlock; html: string } => {
    const detChildren = flattenNodes(props.children as ResolvedNode);
    const sumEls: TeleframeElement[] = [];
    const bodyNodes: ResolvedNode[] = [];
    for (const dc of detChildren) {
        if (isElement(dc) && typeof dc.type === 'string' && dc.type.toLowerCase() === 'summary') {
            sumEls.push(dc);
        } else {
            bodyNodes.push(dc);
        }
    }
    if (sumEls.length > 1) {
        throw new RichValidationError('<details> may contain at most one <summary>.', {
            tagPath: 'details',
        });
    }
    if (props.summary !== undefined && sumEls.length > 0) {
        throw new RichValidationError(
            '<details> cannot specify both "summary" prop and <Summary> child.',
            { tagPath: 'details' },
        );
    }
    const sumSource =
        props.summary !== undefined
            ? (props.summary as ResolvedNode)
            : sumEls[0]
              ? (sumEls[0].props?.children as ResolvedNode)
              : undefined;
    const sumParsed = sumSource !== undefined ? toRichText(sumSource) : undefined;
    const inner = compileBlocks(bodyNodes);
    if (inner.blocks.length === 0) {
        throw new RichValidationError('<details> must contain at least one body block.', {
            tagPath: 'details',
        });
    }
    const openAttr = props.open ? ' open' : '';
    const sumHtml = sumParsed ? `<summary>${sumParsed.html}</summary>` : '';
    return {
        block: {
            type: 'details',
            summary: sumParsed ? sumParsed.richText : '',
            blocks: inner.blocks,
            ...(props.open ? { is_open: true as const } : {}),
        },
        html: `<details${openAttr}>${sumHtml}${inner.htmlFragments.join('')}</details>`,
    };
};
