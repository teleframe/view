/**
 * @fileoverview Level-5 section heading component (`<h5>`)
 * @module @teleframe/view/rich/components/text/h5
 */

import { createRichTag, type RichTagComponent } from '../shared.ts';

/**
 * Level-5 section heading (`<h5>`), compiled to `InputRichBlockSectionHeading` (`size: 5`).
 */
export const H5: RichTagComponent = /* @__PURE__ */ createRichTag('h5');

/**
 * Functional helper for `<H5>`.
 */
export const h5: RichTagComponent = H5;
