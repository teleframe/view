/**
 * @fileoverview Table block compilation for Rich IR
 * @module @teleframe/view/rich/ir/table
 */

import { escapeAttr, type ResolvedNode, type TeleframeElement } from '@core';
import { RichValidationError } from '../errors.ts';
import type { InputRichBlock, RichBlockTableCell } from '../types/index.ts';
import { validateTableBlock } from '../validation/index.ts';
import type { RichTextCompiler } from './buttons.ts';
import { flattenNodes, isElement } from './shared.ts';

export const buildTableBlock = (
    props: Record<string, unknown>,
    blockIndex: number,
    toRichText: RichTextCompiler,
): { block: InputRichBlock; html: string } => {
    const tableChildren = flattenNodes(props.children as ResolvedNode);
    const captionEls: TeleframeElement[] = [];
    const rowEls: TeleframeElement[] = [];
    for (const tc of tableChildren) {
        if (typeof tc === 'string' && !tc.trim()) continue;
        if (isElement(tc) && typeof tc.type === 'string') {
            const tt = tc.type.toLowerCase();
            if (tt === 'caption') captionEls.push(tc);
            else if (tt === 'tr') rowEls.push(tc);
        }
    }
    if (captionEls.length > 1) {
        throw new RichValidationError('<table> may contain at most one <caption>.', {
            tagPath: 'table',
        });
    }
    if (props.caption !== undefined && captionEls.length > 0) {
        throw new RichValidationError(
            '<table> cannot specify both "caption" prop and <Caption> child.',
            { tagPath: 'table' },
        );
    }
    const capSource =
        props.caption !== undefined
            ? (props.caption as ResolvedNode)
            : captionEls[0]
              ? (captionEls[0].props?.children as ResolvedNode)
              : undefined;
    const capParsed = capSource !== undefined ? toRichText(capSource) : undefined;

    const cells: RichBlockTableCell[][] = [];
    const trHtmls: string[] = [];
    for (const rowEl of rowEls) {
        const cellNodes = flattenNodes(rowEl.props?.children as ResolvedNode);
        const rowCells: RichBlockTableCell[] = [];
        const cellHtmls: string[] = [];
        for (const cn of cellNodes) {
            if (typeof cn === 'string' && !cn.trim()) continue;
            if (
                isElement(cn) &&
                typeof cn.type === 'string' &&
                (cn.type.toLowerCase() === 'th' || cn.type.toLowerCase() === 'td')
            ) {
                const cTag = cn.type.toLowerCase();
                const cProps = cn.props ?? {};
                const {
                    richText,
                    html: cHtml,
                    plainText,
                } = toRichText(cProps.children as ResolvedNode);
                const cell: RichBlockTableCell = {
                    align: (cProps.align as RichBlockTableCell['align']) ?? 'left',
                    valign: (cProps.valign as RichBlockTableCell['valign']) ?? 'middle',
                    ...(plainText.length > 0 ? { text: richText } : {}),
                    ...(cTag === 'th' ? { is_header: true as const } : {}),
                };
                const cAttrs: string[] = [];
                if (cProps.colspan !== undefined) {
                    cell.colspan = Number(cProps.colspan);
                    cAttrs.push(`colspan="${escapeAttr(cProps.colspan)}"`);
                }
                if (cProps.rowspan !== undefined) {
                    cell.rowspan = Number(cProps.rowspan);
                    cAttrs.push(`rowspan="${escapeAttr(cProps.rowspan)}"`);
                }
                if (cProps.align !== undefined) cAttrs.push(`align="${escapeAttr(cProps.align)}"`);
                if (cProps.valign !== undefined)
                    cAttrs.push(`valign="${escapeAttr(cProps.valign)}"`);
                const cAttrStr = cAttrs.length > 0 ? ` ${cAttrs.join(' ')}` : '';
                rowCells.push(cell);
                cellHtmls.push(`<${cTag}${cAttrStr}>${cHtml}</${cTag}>`);
            }
        }
        cells.push(rowCells);
        trHtmls.push(`<tr>${cellHtmls.join('')}</tr>`);
    }

    const tableBlock: InputRichBlock = {
        type: 'table',
        cells,
        ...(capParsed ? { caption: capParsed.richText } : {}),
        ...(props.bordered ? { is_bordered: true as const } : {}),
        ...(props.striped ? { is_striped: true as const } : {}),
        ...(props.compact ? { is_compact: true as const } : {}),
    };
    validateTableBlock(tableBlock, blockIndex);

    const tAttrs: string[] = [];
    if (props.bordered) tAttrs.push('bordered');
    if (props.striped) tAttrs.push('striped');
    if (props.compact) tAttrs.push('compact');
    const tAttrStr = tAttrs.length > 0 ? ` ${tAttrs.join(' ')}` : '';
    const capHtml = capParsed ? `<caption>${capParsed.html}</caption>` : '';
    return { block: tableBlock, html: `<table${tAttrStr}>${capHtml}${trHtmls.join('')}</table>` };
};
