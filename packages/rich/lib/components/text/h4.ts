/**
 * @fileoverview Level-4 section heading component (`<h4>`)
 * @module @teleframe/view/rich/components/text/h4
 */

import { createRichTag, type RichTagComponent } from '../shared.ts';

/**
 * Level-4 section heading (`<h4>`), compiled to `InputRichBlockSectionHeading` (`size: 4`).
 */
export const H4: RichTagComponent = /* @__PURE__ */ createRichTag('h4');

/**
 * Functional helper for `<H4>`.
 */
export const h4: RichTagComponent = H4;
