/**
 * @fileoverview Table data cell component (`<td>`)
 * @module @teleframe/view/rich/components/table/td
 */

import type { TeleframeElement } from '@core';
import type { RichChildren, RichTableCellTagProps } from '../../jsx-types';
import { isPropsObject } from '../shared';

/**
 * Data cell (`<td>`) inside `<Tr>`. Supports `colspan`, `rowspan`, `align`, and `valign`.
 *
 * @param props - Cell span/alignment props and inline children
 * @returns Teleframe element representing `<td>`
 */
export function Td(props: RichTableCellTagProps): TeleframeElement;
/** Functional overload rendering `<td>` from inline children directly. */
export function Td(children: RichChildren): TeleframeElement;
export function Td(propsOrChildren: RichTableCellTagProps | RichChildren): TeleframeElement {
    if (
        isPropsObject<RichTableCellTagProps>(propsOrChildren, [
            'children',
            'colspan',
            'rowspan',
            'align',
            'valign',
            'key',
        ])
    ) {
        const { children, colspan, rowspan, align, valign, key } = propsOrChildren;
        return {
            type: 'td',
            props: {
                ...(colspan !== undefined ? { colspan } : {}),
                ...(rowspan !== undefined ? { rowspan } : {}),
                ...(align !== undefined ? { align } : {}),
                ...(valign !== undefined ? { valign } : {}),
                children,
            },
            ...(key !== undefined ? { key } : {}),
        };
    }
    return { type: 'td', props: { children: propsOrChildren } };
}

/**
 * Functional helper for `<Td>`.
 */
export const td = Td;
