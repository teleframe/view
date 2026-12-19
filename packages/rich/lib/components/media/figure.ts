/**
 * @fileoverview Media figure wrapper component (`<figure>`)
 * @module @teleframe/view/rich/components/media/figure
 */

import { createRichTag, type RichTagComponent } from '../shared.ts';

/**
 * Wraps a single media component (`<Img>`, `<Video>`, `<Audio>`, `<Voice>`, `<Animation>`, `<Document>`)
 * with an optional `<Figcaption>`.
 *
 * @example
 * ```tsx
 * <Figure>
 *     <Img url="https://example.com/chart.png" />
 *     <Figcaption>Latency over the last 24 hours</Figcaption>
 * </Figure>
 * ```
 */
export const Figure: RichTagComponent = /* @__PURE__ */ createRichTag('figure');

/**
 * Functional helper for `<Figure>`.
 */
export const figure: RichTagComponent = Figure;
