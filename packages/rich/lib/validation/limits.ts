/**
 * @fileoverview Limit constants and enforcement for @teleframe/view/rich
 * @module @teleframe/view/rich/validation/limits
 */

import { RichLimitError } from '../errors';
import type {
    InputRichBlock,
    InputRichMessageMedia,
    RichBlockCaption,
    RichMessageButton,
    RichText,
    RichTextNode,
} from '../types';

/** Maximum UTF-8 byte length permitted across all Rich Message text fields (32 KiB). */
export const MAX_RICH_UTF8_BYTES = 32_768;
/** Maximum total number of blocks permitted in a single Rich Message (500). */
export const MAX_RICH_BLOCKS = 500;
/** Maximum nested block depth permitted in a Rich Message tree (16). */
export const MAX_RICH_NESTING_DEPTH = 16;
/** Maximum total media attachments permitted in a Rich Message (50). */
export const MAX_RICH_MEDIA = 50;
/** Maximum number of columns permitted in a Rich Message `<table>` (20). */
export const MAX_TABLE_COLUMNS = 20;

const textEncoder = new TextEncoder();

/** Computes exact UTF-8 byte length of a string. */
export const utf8ByteLength = (str: string): number => textEncoder.encode(str).length;

/** Throws `RichLimitError` when `actual` exceeds `MAX_RICH_UTF8_BYTES`. */
export const assertUtf8ByteLimit = (actual: number, contextTag?: string): void => {
    if (actual > MAX_RICH_UTF8_BYTES) {
        throw new RichLimitError(
            `[Rich Messages] UTF-8 byte limit exceeded: ${actual} > ${MAX_RICH_UTF8_BYTES} bytes.`,
            'utf8_bytes',
            actual,
            MAX_RICH_UTF8_BYTES,
            contextTag ? { tagPath: contextTag } : undefined,
        );
    }
};

/** Throws `RichLimitError` when `actual` exceeds `MAX_RICH_BLOCKS`. */
export const assertBlockLimit = (actual: number): void => {
    if (actual > MAX_RICH_BLOCKS) {
        throw new RichLimitError(
            `[Rich Messages] Block count limit exceeded: ${actual} > ${MAX_RICH_BLOCKS} blocks.`,
            'blocks',
            actual,
            MAX_RICH_BLOCKS,
        );
    }
};

/** Throws `RichLimitError` when `actual` exceeds `MAX_RICH_MEDIA`. */
export const assertMediaLimit = (actual: number): void => {
    if (actual > MAX_RICH_MEDIA) {
        throw new RichLimitError(
            `[Rich Messages] Media attachment limit exceeded: ${actual} > ${MAX_RICH_MEDIA} attachments.`,
            'media',
            actual,
            MAX_RICH_MEDIA,
        );
    }
};

/** Throws `RichLimitError` when `depth` exceeds `MAX_RICH_NESTING_DEPTH`. */
export const assertNestingLimit = (depth: number, tagPath: string): void => {
    if (depth > MAX_RICH_NESTING_DEPTH) {
        throw new RichLimitError(
            `[Rich Messages] Nesting depth limit exceeded at <${tagPath}>: ${depth} > ${MAX_RICH_NESTING_DEPTH}.`,
            'nesting',
            depth,
            MAX_RICH_NESTING_DEPTH,
            { tagPath },
        );
    }
};

const richTextBytes = (rt?: RichText): number => {
    if (rt === undefined) return 0;
    if (typeof rt === 'string') return utf8ByteLength(rt);
    let total = 0;
    const visitNode = (node: RichTextNode): void => {
        if (typeof node === 'string') {
            total += utf8ByteLength(node);
            return;
        }
        switch (node.type) {
            case 'custom_emoji':
                total += utf8ByteLength(node.alternative_text);
                break;
            case 'mathematical_expression':
                total += utf8ByteLength(node.expression);
                break;
            case 'anchor':
                break;
            case 'button':
                total += buttonBytes(node.button);
                break;
            default:
                total += richTextBytes(node.text);
                break;
        }
    };
    for (const n of rt) visitNode(n);
    return total;
};

const captionBytes = (cap?: RichBlockCaption): number => {
    if (!cap) return 0;
    return richTextBytes(cap.text) + richTextBytes(cap.credit);
};

const buttonBytes = (btn: RichMessageButton): number => richTextBytes(btn.text);

/** Recursively counts total Rich Message blocks and UTF-8 text bytes across a block tree. */
export const countBlockStats = (
    blocks: InputRichBlock[],
): { blockCount: number; utf8Bytes: number } => {
    let blockCount = 0;
    let utf8Bytes = 0;

    const visitBlocks = (list: InputRichBlock[]): void => {
        for (const block of list) {
            blockCount += 1;

            switch (block.type) {
                case 'paragraph':
                case 'heading':
                case 'footer':
                case 'pre':
                case 'thinking':
                    utf8Bytes += richTextBytes(block.text);
                    break;
                case 'divider':
                case 'anchor':
                    break;
                case 'map':
                    utf8Bytes += captionBytes(block.caption);
                    break;
                case 'mathematical_expression':
                    utf8Bytes += utf8ByteLength(block.expression);
                    break;
                case 'list': {
                    for (const item of block.items) {
                        blockCount += 1;
                        visitBlocks(item.blocks);
                    }
                    break;
                }
                case 'blockquote':
                case 'expandable_blockquote':
                    utf8Bytes += richTextBytes(block.credit);
                    visitBlocks(block.blocks);
                    break;
                case 'pullquote':
                    utf8Bytes += richTextBytes(block.text) + richTextBytes(block.credit);
                    break;
                case 'details':
                    utf8Bytes += richTextBytes(block.summary);
                    visitBlocks(block.blocks);
                    break;
                case 'buttons':
                    for (const btn of block.buttons) {
                        utf8Bytes += buttonBytes(btn);
                    }
                    break;
                case 'photo':
                case 'video':
                case 'audio':
                case 'document':
                case 'voice_note':
                case 'animation':
                    utf8Bytes += captionBytes(block.caption);
                    break;
                case 'collage':
                case 'slideshow':
                    utf8Bytes += captionBytes(block.caption);
                    visitBlocks(block.blocks);
                    break;
                case 'table':
                    utf8Bytes += richTextBytes(block.caption);
                    for (const row of block.cells) {
                        blockCount += 1;
                        for (const cell of row) {
                            utf8Bytes += richTextBytes(cell.text);
                        }
                    }
                    break;
            }
        }
    };

    visitBlocks(blocks);
    return { blockCount, utf8Bytes };
};

/** Computes total media attachment count combining URL-based and deduplicated `file_id` media. */
export const countTotalMedia = (
    urlMediaCount: number,
    dedupedMedia: InputRichMessageMedia[],
): number => urlMediaCount + dedupedMedia.length;
