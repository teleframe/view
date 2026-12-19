/**
 * @fileoverview Table row component (`<tr>`)
 * @module @teleframe/view/rich/components/table/tr
 */

import { createRichTag, type RichTagComponent } from '../shared.ts';

/**
 * Table row (`<tr>`) containing `<Th>` or `<Td>` cells inside `<Table>`.
 */
export const Tr: RichTagComponent = /* @__PURE__ */ createRichTag('tr');

/**
 * Functional helper for `<Tr>`.
 */
export const tr: RichTagComponent = Tr;
