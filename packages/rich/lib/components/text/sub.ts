/**
 * @fileoverview Subscript text component (`<sub>`)
 * @module @teleframe/view/rich/components/text/sub
 */

import { createRichTag, type RichTagComponent } from '../shared.ts';

/**
 * Inline subscript text (`<sub>`), compiled to a `subscript` entity in `RichText.entities`.
 */
export const Sub: RichTagComponent = /* @__PURE__ */ createRichTag('sub');

/**
 * Functional helper for `<Sub>`.
 */
export const sub: RichTagComponent = Sub;
