/**
 * @fileoverview Media collage block component (`<tg-collage>`)
 * @module @teleframe/view/rich/components/advanced/collage
 */

import { createRichTag, type RichTagComponent } from '../shared.ts';

/**
 * Grid collage of media elements (`<Img>`, `<Video>`, `<Animation>`, or `<Figure>`).
 */
export const Collage: RichTagComponent = /* @__PURE__ */ createRichTag('tg-collage');

/**
 * Functional helper for `<Collage>`.
 */
export const collage: RichTagComponent = Collage;
