/**
 * @fileoverview Details summary component (`<summary>`)
 * @module @teleframe/view/rich/components/advanced/summary
 */

import { createRichTag, type RichTagComponent } from '../shared.ts';

/**
 * Summary heading (`<summary>`) for `<Details>`.
 * Automatically placed first inside `<details>` in HTML output regardless of child order.
 */
export const Summary: RichTagComponent = /* @__PURE__ */ createRichTag('summary');

/**
 * Functional helper for `<Summary>`.
 */
export const summary: RichTagComponent = Summary;
