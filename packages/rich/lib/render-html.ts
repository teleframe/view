/**
 * @fileoverview Rich Messages HTML renderer
 * @module @teleframe/view/rich/render-html
 */

import { RichValidationError } from './errors';
import { buildRichIR } from './ir';
import type { RichHtmlResult, RichRenderOptions } from './types';
import { assertUtf8ByteLimit, utf8ByteLength } from './validation';

/**
 * Compiles a Rich JSX or functional tree into sanitized Rich HTML and deduplicated `media[]`.
 * Omits `media` when only HTTP/HTTPS URLs are used.
 *
 * @param node - JSX element, array, primitive, or functional tree
 * @param options - Optional render flags (`draft`, `isRtl`, `skipEntityDetection`)
 * @returns `{ html, media? }` object ready for Telegram Rich Messages HTML mode
 */
export const renderHtml = (node: unknown, options?: RichRenderOptions): RichHtmlResult => {
    const ir = buildRichIR(node, options);
    const html = ir.htmlFragments.join('');
    assertUtf8ByteLimit(utf8ByteLength(html));

    const result: RichHtmlResult = { html };
    if (ir.media.length > 0) {
        result.media = ir.media;
    }
    if (ir.isRtl !== undefined) {
        result.is_rtl = ir.isRtl;
    }
    if (ir.skipEntityDetection !== undefined) {
        result.skip_entity_detection = ir.skipEntityDetection;
    }
    return result;
};

/**
 * Convenience wrapper over `renderHtml()` returning only the HTML string.
 * Throws `RichValidationError` if any `fileId` media attachments are present.
 *
 * @param node - JSX element, array, primitive, or functional tree
 * @param options - Optional render flags (`draft`, `isRtl`, `skipEntityDetection`)
 * @returns Compiled Rich HTML string
 */
export const renderToString = (node: unknown, options?: RichRenderOptions): string => {
    const result = renderHtml(node, options);
    if (result.media && result.media.length > 0) {
        throw new RichValidationError(
            'renderToString() cannot return fileId media attachments. Use renderHtml() to obtain { html, media }.',
        );
    }
    return result.html;
};
