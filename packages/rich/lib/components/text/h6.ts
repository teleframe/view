/**
 * @fileoverview Level-6 section heading component (`<h6>`)
 * @module @teleframe/view/rich/components/text/h6
 */

import { createRichTag, type RichTagComponent } from '../shared.ts';

/**
 * Level-6 section heading (`<h6>`), compiled to `InputRichBlockSectionHeading` (`size: 6`).
 */
export const H6: RichTagComponent = /* @__PURE__ */ createRichTag('h6');

/**
 * Functional helper for `<H6>`.
 */
export const h6: RichTagComponent = H6;
