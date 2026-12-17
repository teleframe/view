/**
 * @fileoverview Single-pass Rich IR builder for @teleframe/view/rich
 * @module @teleframe/view/rich/ir
 */

import { resolveTree } from '@core';
import type { RichRenderOptions } from '../types/index.ts';
import {
    assertBlockLimit,
    assertMediaLimit,
    assertUtf8ByteLimit,
    countBlockStats,
    countTotalMedia,
    validateRichTree,
} from '../validation/index.ts';
import { createBlockCompiler } from './blocks.ts';
import { createInlineCompiler } from './inline.ts';
import { createMediaRegistry } from './media.ts';
import type { RichIR } from './shared.ts';

export type { RichIR } from './shared.ts';

/**
 * Resolves, validates, and compiles a Rich JSX or functional tree into a single-pass intermediate
 * representation (`RichIR`) containing structured blocks and (unless `emitMode === 'blocks'`)
 * sanitized HTML fragments.
 *
 * @param node - JSX element, array, primitive, or functional tree
 * @param options - Optional render flags (`draft`, `stripThinking`, `isRtl`, `skipEntityDetection`, `emitMode`)
 * @returns Compiled intermediate representation
 */
export const buildRichIR = (node: unknown, options?: RichRenderOptions): RichIR => {
    const draft = options?.draft === true;
    const stripThinking = options?.stripThinking === true && !draft;
    const emitHtml = options?.emitMode !== 'blocks';
    const resolved = resolveTree(node, { propKeys: ['summary', 'caption'] });
    validateRichTree(resolved, { draft, stripThinking });

    const registry = createMediaRegistry();
    let rawHtmlCount = 0;
    const state = {
        hasRawHtml: () => rawHtmlCount > 0,
        getRawHtmlCount: () => rawHtmlCount,
        markRawHtml: () => {
            rawHtmlCount += 1;
        },
        emitHtml,
        stripThinking,
    };

    const { toRichText } = createInlineCompiler(state);
    const { compileBlocks } = createBlockCompiler(registry, toRichText, state);
    const compiled = compileBlocks(resolved);

    assertMediaLimit(countTotalMedia(registry.getUrlMediaCount(), registry.media));
    const { blockCount, utf8Bytes } = countBlockStats(compiled.blocks);
    assertBlockLimit(blockCount);
    assertUtf8ByteLimit(utf8Bytes);

    return {
        blocks: compiled.blocks,
        htmlFragments: compiled.htmlFragments,
        media: registry.media,
        hasRawHtml: rawHtmlCount > 0,
        draft,
        isRtl: options?.isRtl,
        skipEntityDetection: options?.skipEntityDetection,
    };
};
