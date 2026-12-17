/**
 * @fileoverview Rich Messages AST block renderer
 * @module @teleframe/view/rich/render
 */

import { RichValidationError } from './errors.ts';
import { buildRichIR } from './ir/index.ts';
import type { InputRichMessage, RichRenderOptions } from './types/index.ts';

/**
 * Compiles a Rich JSX or functional tree into a Telegram Bot API `InputRichMessage` (`blocks[]`).
 * Throws `RichValidationError` if `RawHtml` is present or nesting/draft rules fail,
 * and `RichLimitError` if any Rich Messages limit is exceeded.
 *
 * @param node - JSX element, array, primitive, or functional tree
 * @param options - Optional render flags (`draft`, `isRtl`, `skipEntityDetection`)
 * @returns Telegram `InputRichMessage` payload
 */
export const render = (node: unknown, options?: RichRenderOptions): InputRichMessage => {
    const ir = buildRichIR(node, { ...options, emitMode: 'blocks' });

    if (ir.hasRawHtml) {
        throw new RichValidationError(
            'RawHtml is not supported in blocks mode (render()). Use renderHtml() or JSX components instead.',
            { tagPath: 'RawHtml' },
        );
    }

    const result: InputRichMessage = {
        blocks: ir.blocks,
    };
    if (ir.isRtl !== undefined) result.is_rtl = ir.isRtl;
    if (ir.skipEntityDetection !== undefined) {
        result.skip_entity_detection = ir.skipEntityDetection;
    }
    return result;
};

/**
 * Compiles a Rich JSX or functional tree into a final `InputRichMessage`,
 * stripping any `<Thinking>` draft blocks automatically.
 */
export const renderFinal = (
    node: unknown,
    options?: Omit<RichRenderOptions, 'draft' | 'stripThinking'>,
): InputRichMessage => render(node, { ...options, draft: false, stripThinking: true });
