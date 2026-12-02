/**
 * @fileoverview Highlighted text component (`<mark>`)
 * @module @teleframe/view/rich/components/text/mark
 */

import { createRichTag, type RichTagComponent } from '../shared';

/**
 * Inline highlighted text (`<mark>`), compiled to a `mark` entity in `RichText.entities`.
 */
export const Mark: RichTagComponent = createRichTag('mark');

/**
 * Functional helper for `<Mark>`.
 */
export const mark: RichTagComponent = Mark;
