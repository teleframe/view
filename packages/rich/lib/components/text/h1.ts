/**
 * @fileoverview Level-1 section heading component (`<h1>`)
 * @module @teleframe/view/rich/components/text/h1
 */

import { createRichTag, type RichTagComponent } from '../shared.ts';

/**
 * Level-1 section heading (`<h1>`), compiled to `InputRichBlockSectionHeading` (`size: 1`).
 */
export const H1: RichTagComponent = /* @__PURE__ */ createRichTag('h1');

/**
 * Functional helper for `<H1>`.
 */
export const h1: RichTagComponent = H1;
