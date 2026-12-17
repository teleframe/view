/**
 * @fileoverview Block-level dispatcher for Rich IR
 * @module @teleframe/view/rich/ir/blocks
 */

import {
    escapeAttr,
    escapeHtml,
    RAW_HTML_TYPE,
    type ResolvedNode,
    type TeleframeElement,
    TelegramSecurityError,
    validateCodeLanguage,
} from '@core';
import { RichValidationError } from '../errors.ts';
import type { InputRichBlock, RichMessageButton } from '../types/index.ts';
import { buildButton, type RichTextCompiler } from './buttons.ts';
import { buildCheckboxGroupBlock, buildListBlock } from './containers.ts';
import { buildMediaElement, type MediaRegistry } from './media.ts';
import { buildFigureBlock, buildMapBlock, buildMediaGroupBlock } from './media-groups.ts';
import { buildDetailsBlock, buildQuoteBlock } from './quote-details.ts';
import { flattenNodes, isElement, MEDIA_TAG_TO_MEDIA_TYPE } from './shared.ts';
import { buildTableBlock } from './table.ts';

const BLOCK_TAG_SET = new Set([
    'p',
    'hr',
    'footer',
    'blockquote',
    'aside',
    'ul',
    'ol',
    'pre',
    'figure',
    'tg-button-row',
    'tg-thinking',
    'table',
    'details',
    'tg-math-block',
    'tg-collage',
    'tg-slideshow',
    'tg-map',
]);

const isBlockElement = (tag: string, props: Record<string, unknown>): boolean =>
    BLOCK_TAG_SET.has(tag) ||
    /^h[1-6]$/.test(tag) ||
    tag in MEDIA_TAG_TO_MEDIA_TYPE ||
    (tag === 'a' && props.name !== undefined && props.href === undefined);

/** Shared state tracked across block and inline compilation passes. */
export interface BlockCompileState {
    /** Returns `true` when any `<RawHtml>` node was encountered. */
    hasRawHtml: () => boolean;
    /** Returns the running count of `<RawHtml>` nodes encountered so far. */
    getRawHtmlCount: () => number;
    /** Marks that a `<RawHtml>` node was encountered. */
    markRawHtml: () => void;
    /** Whether HTML fragments should be emitted (false in `'blocks'` mode). */
    emitHtml?: boolean;
    /** Whether `<tg-thinking>` blocks should be skipped during compilation. */
    stripThinking?: boolean;
}

/**
 * Creates a block-level compiler that converts resolved Rich nodes into `InputRichBlock[]`
 * and HTML fragments, grouping adjacent `<checkbox>` items into `<ul>` list blocks.
 *
 * @param registry - Media attachment registry for deduplicated `fileId` references
 * @param toRichText - Inline RichText compiler
 * @param state - RawHtml tracking and mode state
 * @returns Object exposing `compileBlocks`
 */
export const createBlockCompiler = (
    registry: MediaRegistry,
    toRichText: RichTextCompiler,
    state: BlockCompileState,
) => {
    const emitHtml = state.emitHtml !== false;
    const stripThinking = state.stripThinking === true;

    const compileBlocks = (
        input: ResolvedNode,
    ): { blocks: InputRichBlock[]; htmlFragments: string[] } => {
        const blocks: InputRichBlock[] = [];
        const htmlFragments: string[] = [];
        let inlineBuffer: ResolvedNode[] = [];
        let checkboxBuffer: TeleframeElement[] = [];

        const flushInline = () => {
            if (inlineBuffer.length === 0) return;
            const rawBefore = state.getRawHtmlCount();
            const { richText, html, plainText } = toRichText(inlineBuffer);
            const bufferHasRawHtml = state.getRawHtmlCount() > rawBefore;
            inlineBuffer = [];
            if (plainText.trim().length === 0 && !bufferHasRawHtml) return;
            if (plainText.length > 0) blocks.push({ type: 'paragraph', text: richText });
            if (emitHtml && html.length > 0) htmlFragments.push(`<p>${html}</p>`);
        };

        const flushCheckboxes = () => {
            if (checkboxBuffer.length === 0) return;
            const res = buildCheckboxGroupBlock(checkboxBuffer, toRichText);
            checkboxBuffer = [];
            blocks.push(res.block);
            if (emitHtml) htmlFragments.push(res.html);
        };

        for (const item of flattenNodes(input)) {
            if (typeof item === 'string' || typeof item === 'number' || typeof item === 'bigint') {
                if (String(item).trim().length === 0 && inlineBuffer.length === 0) continue;
                flushCheckboxes();
                inlineBuffer.push(item);
                continue;
            }
            if (!isElement(item)) continue;
            if (item.type === RAW_HTML_TYPE) {
                flushCheckboxes();
                flushInline();
                state.markRawHtml();
                if (emitHtml) htmlFragments.push(String(item.props?.html ?? ''));
                continue;
            }
            if (typeof item.type !== 'string') continue;
            const tag = item.type.toLowerCase();
            if (tag === 'tg-thinking' && stripThinking) continue;
            const props = item.props ?? {};
            if (tag === 'checkbox') {
                flushInline();
                checkboxBuffer.push(item);
                continue;
            }
            if (!isBlockElement(tag, props)) {
                flushCheckboxes();
                inlineBuffer.push(item);
                continue;
            }
            flushCheckboxes();
            flushInline();
            emitSingleBlock(tag, item, props, blocks, htmlFragments);
        }
        flushCheckboxes();
        flushInline();
        return { blocks, htmlFragments };
    };

    const emitSingleBlock = (
        tag: string,
        item: TeleframeElement,
        props: Record<string, unknown>,
        blocks: InputRichBlock[],
        htmlFragments: string[],
    ): void => {
        if (tag === 'p') {
            const { richText, html, plainText } = toRichText(props.children as ResolvedNode);
            if (plainText.length > 0 || html.length > 0) {
                blocks.push({ type: 'paragraph', text: richText });
                if (emitHtml) htmlFragments.push(`<p>${html}</p>`);
            }
        } else if (/^h[1-6]$/.test(tag)) {
            const size = Number(tag.slice(1)) as 1 | 2 | 3 | 4 | 5 | 6;
            const { richText, html } = toRichText(props.children as ResolvedNode);
            blocks.push({ type: 'heading', size, text: richText });
            if (emitHtml) htmlFragments.push(`<${tag}>${html}</${tag}>`);
        } else if (tag === 'hr') {
            blocks.push({ type: 'divider' });
            if (emitHtml) htmlFragments.push('<hr>');
        } else if (tag === 'footer') {
            const { richText, html } = toRichText(props.children as ResolvedNode);
            blocks.push({ type: 'footer', text: richText });
            if (emitHtml) htmlFragments.push(`<footer>${html}</footer>`);
        } else if (tag === 'pre') {
            emitPreBlock(props, blocks, htmlFragments);
        } else if (tag === 'blockquote' || tag === 'aside') {
            const res = buildQuoteBlock(tag, props, toRichText, compileBlocks);
            blocks.push(res.block);
            if (emitHtml) htmlFragments.push(res.html);
        } else if (tag === 'ul' || tag === 'ol') {
            const res = buildListBlock(item, tag === 'ol', toRichText);
            blocks.push(res.block);
            if (emitHtml) htmlFragments.push(res.html);
        } else if (tag in MEDIA_TAG_TO_MEDIA_TYPE) {
            const res = buildMediaElement(registry, item);
            blocks.push(res.block);
            if (emitHtml) htmlFragments.push(res.html);
        } else if (tag === 'figure') {
            const res = buildFigureBlock(props, registry, toRichText);
            blocks.push(res.block);
            if (emitHtml) htmlFragments.push(res.html);
        } else if (tag === 'tg-button-row') {
            emitButtonRow(props, blocks, htmlFragments);
        } else if (tag === 'tg-thinking') {
            const { richText, html } = toRichText(props.children as ResolvedNode);
            blocks.push({ type: 'thinking', text: richText });
            if (emitHtml) htmlFragments.push(`<tg-thinking>${html}</tg-thinking>`);
        } else if (tag === 'table') {
            const res = buildTableBlock(props, blocks.length, toRichText);
            blocks.push(res.block);
            if (emitHtml) htmlFragments.push(res.html);
        } else if (tag === 'details') {
            const res = buildDetailsBlock(props, toRichText, compileBlocks);
            blocks.push(res.block);
            if (emitHtml) htmlFragments.push(res.html);
        } else if (tag === 'tg-math-block') {
            const { plainText } = toRichText(props.children as ResolvedNode);
            blocks.push({ type: 'mathematical_expression', expression: plainText });
            if (emitHtml) {
                htmlFragments.push(`<tg-math-block>${escapeHtml(plainText)}</tg-math-block>`);
            }
        } else if (tag === 'tg-collage' || tag === 'tg-slideshow') {
            const res = buildMediaGroupBlock(tag, props, registry, toRichText);
            blocks.push(res.block);
            if (emitHtml) htmlFragments.push(res.html);
        } else if (tag === 'tg-map') {
            const res = buildMapBlock(props, toRichText);
            blocks.push(res.block);
            if (emitHtml) htmlFragments.push(res.html);
        } else if (tag === 'a' && props.name !== undefined && props.href === undefined) {
            const name = String(props.name);
            blocks.push({ type: 'anchor', name });
            if (emitHtml) htmlFragments.push(`<a name="${escapeAttr(name)}"></a>`);
        }
    };

    const emitPreBlock = (
        props: Record<string, unknown>,
        blocks: InputRichBlock[],
        htmlFragments: string[],
    ): void => {
        let rawLanguage: unknown = props.language;
        let codeNode = props.children as ResolvedNode;
        let candidate: ResolvedNode = codeNode;
        if (Array.isArray(candidate)) {
            const meaningful = flattenNodes(candidate).filter(
                (n) => !(typeof n === 'string' && n.trim().length === 0),
            );
            if (meaningful.length === 1) {
                candidate = meaningful[0]!;
            }
        }
        if (
            isElement(candidate) &&
            typeof candidate.type === 'string' &&
            candidate.type.toLowerCase() === 'code'
        ) {
            const cls = (candidate.props?.class ?? candidate.props?.className) as
                string | undefined;
            if (typeof cls === 'string' && cls.startsWith('language-')) {
                rawLanguage = cls.slice('language-'.length);
            } else if (candidate.props?.language !== undefined) {
                rawLanguage = candidate.props.language;
            }
            codeNode = candidate.props?.children as ResolvedNode;
        }
        let language: string | undefined;
        try {
            language = validateCodeLanguage(rawLanguage);
        } catch (err) {
            if (err instanceof TelegramSecurityError) {
                throw new TelegramSecurityError(err.rawMessage, {
                    scope: 'Telegram Rich',
                    tagPath: 'pre',
                    actual: err.actual,
                });
            }
            throw err;
        }
        const { richText, plainText } = toRichText(codeNode);
        blocks.push(
            language ? { type: 'pre', text: richText, language } : { type: 'pre', text: richText },
        );
        if (emitHtml) {
            const innerHtml = language
                ? `<code class="language-${escapeAttr(language)}">${escapeHtml(plainText)}</code>`
                : escapeHtml(plainText);
            htmlFragments.push(`<pre>${innerHtml}</pre>`);
        }
    };

    const emitButtonRow = (
        props: Record<string, unknown>,
        blocks: InputRichBlock[],
        htmlFragments: string[],
    ): void => {
        const rowChildren = flattenNodes(props.children as ResolvedNode);
        const rowButtons: RichMessageButton[] = [];
        const btnHtmls: string[] = [];
        for (const bc of rowChildren) {
            if (typeof bc === 'string' && !bc.trim()) continue;
            if (
                isElement(bc) &&
                typeof bc.type === 'string' &&
                bc.type.toLowerCase() === 'tg-button'
            ) {
                const built = buildButton(bc, toRichText);
                rowButtons.push(built.button);
                if (emitHtml) btnHtmls.push(built.html);
            }
        }
        if (rowButtons.length < 1 || rowButtons.length > 8) {
            throw new RichValidationError(
                `<ButtonRow> must contain 1-8 <Button> elements, got ${rowButtons.length}.`,
                { tagPath: 'tg-button-row' },
            );
        }
        const align = props.align as 'left' | 'center' | 'right' | undefined;
        if (align !== undefined && align !== 'left' && align !== 'center' && align !== 'right') {
            throw new RichValidationError(
                `Invalid <ButtonRow> align: "${String(align)}" (must be "left", "center", or "right").`,
                { tagPath: 'tg-button-row' },
            );
        }
        blocks.push({ type: 'buttons', buttons: rowButtons, ...(align ? { align } : {}) });
        if (emitHtml) {
            const alignAttr = align ? ` align="${escapeAttr(align)}"` : '';
            htmlFragments.push(`<tg-button-row${alignAttr}>${btnHtmls.join('')}</tg-button-row>`);
        }
    };

    return { compileBlocks };
};
