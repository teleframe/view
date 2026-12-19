/**
 * @fileoverview Level-2 section heading component (`<h2>`)
 * @module @teleframe/view/rich/components/text/h2
 */

import { createRichTag, type RichTagComponent } from '../shared.ts';

/**
 * Level-2 section heading (`<h2>`), compiled to `InputRichBlockSectionHeading` (`size: 2`).
 */
export const H2: RichTagComponent = /* @__PURE__ */ createRichTag('h2');

/**
 * Functional helper for `<H2>`.
 */
export const h2: RichTagComponent = H2;
