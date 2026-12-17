/**
 * @fileoverview Rich IR core types and shared helpers
 * @module @teleframe/view/rich/ir/shared
 */

import { TeleframeError, type ResolvedNode, type TeleframeElement } from '@core';
import type { InputRichBlock, InputRichMessageMedia, RichMediaType } from '../types/index.ts';

/**
 * Intermediate representation compiled from a Rich JSX or functional element tree.
 */
export interface RichIR {
    /** Compiled top-level Rich Message blocks */
    blocks: InputRichBlock[];
    /** Serialized HTML fragments for each compiled top-level block */
    htmlFragments: string[];
    /** Deduplicated `fileId` media attachments */
    media: InputRichMessageMedia[];
    /** Whether `<RawHtml>` nodes were encountered during compilation */
    hasRawHtml: boolean;
    /** Whether draft-only elements such as `<Thinking>` were enabled */
    draft: boolean;
    /** Optional right-to-left text direction flag */
    isRtl?: boolean;
    /** Optional flag disabling automatic Telegram entity detection */
    skipEntityDetection?: boolean;
}

export const MEDIA_TAG_TO_MEDIA_TYPE: Record<string, RichMediaType> = {
    img: 'photo',
    video: 'video',
    audio: 'audio',
    'tg-voice': 'voice',
    'tg-animation': 'animation',
    'tg-document': 'document',
};

export const isElement = (node: unknown): node is TeleframeElement =>
    typeof node === 'object' && node !== null && 'type' in (node as Record<string, unknown>);

const DEFAULT_FLATTEN_MAX_DEPTH = 64;

export const flattenNodes = (
    input: ResolvedNode,
    depth: number = 0,
    maxDepth: number = DEFAULT_FLATTEN_MAX_DEPTH,
): ResolvedNode[] => {
    if (depth > maxDepth) {
        throw new TeleframeError(
            `Maximum node flattening depth (${maxDepth}) exceeded. Check for deeply nested or circular arrays.`,
            { scope: 'Telegram Rich', code: 'RECURSION', depth, actual: depth, limit: maxDepth },
        );
    }
    if (input === null || input === undefined || typeof input === 'boolean') return [];
    if (Array.isArray(input)) {
        const out: ResolvedNode[] = [];
        for (let i = 0; i < input.length; i++) {
            const flat = flattenNodes(input[i], depth + 1, maxDepth);
            for (let j = 0; j < flat.length; j++) out.push(flat[j]!);
        }
        return out;
    }
    return [input];
};
