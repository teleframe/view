/**
 * @fileoverview Quotation attribution component (`<cite>`)
 * @module @teleframe/view/rich/components/text/cite
 */

import { createRichTag, type RichTagComponent } from '../shared.ts';

/**
 * Attribution/source label (`<cite>`) inside `<Blockquote>`, `<Aside>`, or `<Footer>`.
 */
export const Cite: RichTagComponent = /* @__PURE__ */ createRichTag('cite');

/**
 * Functional helper for `<Cite>`.
 */
export const cite: RichTagComponent = Cite;
