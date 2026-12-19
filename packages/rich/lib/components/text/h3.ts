/**
 * @fileoverview Level-3 section heading component (`<h3>`)
 * @module @teleframe/view/rich/components/text/h3
 */

import { createRichTag, type RichTagComponent } from '../shared.ts';

/**
 * Level-3 section heading (`<h3>`), compiled to `InputRichBlockSectionHeading` (`size: 3`).
 */
export const H3: RichTagComponent = /* @__PURE__ */ createRichTag('h3');

/**
 * Functional helper for `<H3>`.
 */
export const h3: RichTagComponent = H3;
