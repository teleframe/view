/**
 * @fileoverview Single-pass Rich IR builder for @teleframe/view/rich
 * @module @teleframe/view/rich/ir
 */

import { resolveTree } from '@core';
import type { RichRenderOptions } from '../types';
import {
    assertBlockLimit,
    assertMediaLimit,
    assertUtf8ByteLimit,
    countBlockStats,
    countTotalMedia,
    validateRichTree,
} from '../validation';
import { createBlockCompiler } from './blocks';
import { createInlineCompiler } from './inline';
import { createMediaRegistry } from './media';
import type { RichIR } from './shared';

export type { RichIR } from './shared';

/**
 * Resolves, validates, and compiles a Rich JSX or functional tree into an intermediate
 * representation (`RichIR`) containing both structured blocks and sanitized HTML fragments.
 *
 * @param node - JSX element, array, primitive, or functional tree
 * @param options - Optional render flags (`draft`, `isRtl`, `skipEntityDetection`)
 * @returns Compiled intermediate representation
 */
export const buildRichIR = (node: unknown, options?: RichRenderOptions): RichIR => {
    const draft = options?.draft === true;
    const resolved = resolveTree(node, { propKeys: ['summary', 'caption'] });
    validateRichTree(resolved, { draft });

    const registry = createMediaRegistry();
    let hasRawHtml = false;
    const state = {
        hasRawHtml: () => hasRawHtml,
        markRawHtml: () => {
            hasRawHtml = true;
        },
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
        hasRawHtml,
        draft,
        isRtl: options?.isRtl,
        skipEntityDetection: options?.skipEntityDetection,
    };
};
