/**
 * @fileoverview Block mathematical expression component (`<tg-math-block>`)
 * @module @teleframe/view/rich/components/advanced/math-block
 */

import { createRichTag, type RichTagComponent } from '../shared.ts';

/**
 * Block-level LaTeX mathematical expression (`<tg-math-block>`), compiled to `mathematical_expression`.
 */
export const MathBlock: RichTagComponent = /* @__PURE__ */ createRichTag('tg-math-block');

/**
 * Functional helper for `<MathBlock>`.
 */
export const mathBlock: RichTagComponent = MathBlock;
