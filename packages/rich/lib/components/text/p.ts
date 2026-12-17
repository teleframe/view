/**
 * @fileoverview Rich paragraph block component (`<p>`)
 * @module @teleframe/view/rich/components/text/p
 */

import { createRichTag, type RichTagComponent } from '../shared.ts';

/**
 * Paragraph block (`<p>`), compiled to `InputRichBlockParagraph`.
 */
export const P: RichTagComponent = createRichTag('p');

/**
 * Functional helper for `<P>`.
 */
export const p: RichTagComponent = P;
