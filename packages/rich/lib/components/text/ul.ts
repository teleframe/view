/**
 * @fileoverview Unordered list block component (`<ul>`)
 * @module @teleframe/view/rich/components/text/ul
 */

import { createRichTag, type RichTagComponent } from '../shared.ts';

/**
 * Unordered list block (`<ul>`), compiled to `InputRichBlockList` (items omit `value` and `type`).
 */
export const Ul: RichTagComponent = /* @__PURE__ */ createRichTag('ul');

/**
 * Functional helper for `<Ul>`.
 */
export const ul: RichTagComponent = Ul;
