/**
 * @fileoverview Media slideshow block component (`<tg-slideshow>`)
 * @module @teleframe/view/rich/components/advanced/slideshow
 */

import { createRichTag, type RichTagComponent } from '../shared.ts';

/**
 * Swipeable slideshow of media elements (`<Img>`, `<Video>`, `<Animation>`, or `<Figure>`).
 */
export const Slideshow: RichTagComponent = /* @__PURE__ */ createRichTag('tg-slideshow');

/**
 * Functional helper for `<Slideshow>`.
 */
export const slideshow: RichTagComponent = Slideshow;
