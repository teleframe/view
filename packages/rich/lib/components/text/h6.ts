/**
 * @fileoverview Level-6 section heading component (`<h6>`)
 * @module @teleframe/view/rich/components/text/h6
 */

import { createRichTag, type RichTagComponent } from '../shared';

/**
 * Level-6 section heading (`<h6>`), compiled to `InputRichBlockSectionHeading` (`level: 6`).
 */
export const H6: RichTagComponent = createRichTag('h6');

/**
 * Functional helper for `<H6>`.
 */
export const h6: RichTagComponent = H6;
