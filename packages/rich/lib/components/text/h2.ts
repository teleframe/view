/**
 * @fileoverview Level-2 section heading component (`<h2>`)
 * @module @teleframe/view/rich/components/text/h2
 */

import { createRichTag, type RichTagComponent } from '../shared';

/**
 * Level-2 section heading (`<h2>`), compiled to `InputRichBlockSectionHeading` (`level: 2`).
 */
export const H2: RichTagComponent = createRichTag('h2');

/**
 * Functional helper for `<H2>`.
 */
export const h2: RichTagComponent = H2;
