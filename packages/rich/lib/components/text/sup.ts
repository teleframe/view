/**
 * @fileoverview Superscript text component (`<sup>`)
 * @module @teleframe/view/rich/components/text/sup
 */

import { createRichTag, type RichTagComponent } from '../shared.ts';

/**
 * Inline superscript text (`<sup>`), compiled to a `superscript` entity in `RichText.entities`.
 */
export const Sup: RichTagComponent = /* @__PURE__ */ createRichTag('sup');

/**
 * Functional helper for `<Sup>`.
 */
export const sup: RichTagComponent = Sup;
