/**
 * @fileoverview Draft thinking block component (`<tg-thinking>`)
 * @module @teleframe/view/rich/components/buttons/thinking
 */

import { createRichTag, type RichTagComponent } from '../shared';

/**
 * Collapsible thinking block for streaming drafts (`sendRichMessageDraft`).
 * Only allowed at top-level when `{ draft: true }` is passed to `render()` or `renderHtml()`.
 */
export const Thinking: RichTagComponent = createRichTag('tg-thinking');

/**
 * Functional helper for `<Thinking>`.
 */
export const thinking: RichTagComponent = Thinking;
