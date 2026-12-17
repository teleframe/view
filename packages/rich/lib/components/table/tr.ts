/**
 * @fileoverview Table row component (`<tr>`)
 * @module @teleframe/view/rich/components/table/tr
 */

import { createRichTag, type RichTagComponent } from '../shared.ts';

/**
 * Table row (`<tr>`) containing `<Th>` or `<Td>` cells inside `<Table>`.
 */
export const Tr: RichTagComponent = createRichTag('tr');

/**
 * Functional helper for `<Tr>`.
 */
export const tr: RichTagComponent = Tr;
