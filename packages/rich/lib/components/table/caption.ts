/**
 * @fileoverview Table caption component (`<caption>`)
 * @module @teleframe/view/rich/components/table/caption
 */

import { createRichTag, type RichTagComponent } from '../shared.ts';

/**
 * Caption element (`<caption>`) for `<Table>`.
 * Automatically placed first inside `<table>` in HTML output regardless of child order.
 */
export const Caption: RichTagComponent = /* @__PURE__ */ createRichTag('caption');

/**
 * Functional helper for `<Caption>`.
 */
export const caption: RichTagComponent = Caption;
