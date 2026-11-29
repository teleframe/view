/**
 * @fileoverview Media figure wrapper component (`<figure>`)
 * @module @teleframe/view/rich/components/media/figure
 */

import { createRichTag, type RichTagComponent } from '../shared';

/**
 * Wraps a single media component (`<Img>`, `<Video>`, `<Audio>`, `<Voice>`, `<Animation>`, `<Document>`)
 * with an optional `<Figcaption>`.
 */
export const Figure: RichTagComponent = createRichTag('figure');

/**
 * Functional helper for `<Figure>`.
 */
export const figure: RichTagComponent = Figure;
