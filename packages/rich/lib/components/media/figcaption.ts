/**
 * @fileoverview Media caption component (`<figcaption>`)
 * @module @teleframe/view/rich/components/media/figcaption
 */

import { createRichTag, type RichTagComponent } from '../shared.ts';

/**
 * Caption text for a media element inside `<Figure>`.
 */
export const Figcaption: RichTagComponent = /* @__PURE__ */ createRichTag('figcaption');

/**
 * Functional helper for `<Figcaption>`.
 */
export const figcaption: RichTagComponent = Figcaption;
