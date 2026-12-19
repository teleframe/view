/**
 * @fileoverview Rich footer block component (`<footer>`)
 * @module @teleframe/view/rich/components/text/footer
 */

import { createRichTag, type RichTagComponent } from '../shared.ts';

/**
 * Muted footer block (`<footer>`), compiled to `InputRichBlockFooter`.
 */
export const Footer: RichTagComponent = /* @__PURE__ */ createRichTag('footer');

/**
 * Functional helper for `<Footer>`.
 */
export const footer: RichTagComponent = Footer;
