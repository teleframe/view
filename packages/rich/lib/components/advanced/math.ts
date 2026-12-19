/**
 * @fileoverview Inline mathematical expression component (`<tg-math>`)
 * @module @teleframe/view/rich/components/advanced/math
 */

import { createRichTag, type RichTagComponent } from '../shared.ts';

/**
 * Inline LaTeX mathematical expression (`<tg-math>`). Formatting tags inside are forbidden.
 */
export const Math: RichTagComponent = /* @__PURE__ */ createRichTag('tg-math');

/**
 * Functional helper for `<Math>`.
 */
export const math: RichTagComponent = Math;
