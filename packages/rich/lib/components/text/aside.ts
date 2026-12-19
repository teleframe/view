/**
 * @fileoverview Pull quotation block component (`<aside>`)
 * @module @teleframe/view/rich/components/text/aside
 */

import { createRichTag, type RichTagComponent } from '../shared.ts';

/**
 * Pull-quotation block (`<aside>`), compiled to `InputRichBlockPullQuotation`.
 */
export const Aside: RichTagComponent = /* @__PURE__ */ createRichTag('aside');

/**
 * Functional helper for `<Aside>`.
 */
export const aside: RichTagComponent = Aside;
