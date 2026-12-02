/**
 * @fileoverview Level-5 section heading component (`<h5>`)
 * @module @teleframe/view/rich/components/text/h5
 */

import { createRichTag, type RichTagComponent } from '../shared';

/**
 * Level-5 section heading (`<h5>`), compiled to `InputRichBlockSectionHeading` (`level: 5`).
 */
export const H5: RichTagComponent = createRichTag('h5');

/**
 * Functional helper for `<H5>`.
 */
export const h5: RichTagComponent = H5;
