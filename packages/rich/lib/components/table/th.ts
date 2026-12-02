/**
 * @fileoverview Table header cell component (`<th>`)
 * @module @teleframe/view/rich/components/table/th
 */

import type { TeleframeElement } from '@core';
import type { RichChildren, RichTableCellTagProps } from '../../jsx-types';
import { isPropsObject } from '../shared';

/**
 * Header cell (`<th>`) inside `<Tr>`. Supports `colspan`, `rowspan`, `align`, and `valign`.
 *
 * @param props - Cell span/alignment props and inline children
 * @returns Teleframe element representing `<th>`
 */
export function Th(props: RichTableCellTagProps): TeleframeElement;
/** Functional overload rendering `<th>` from inline children directly. */
export function Th(children: RichChildren): TeleframeElement;
export function Th(propsOrChildren: RichTableCellTagProps | RichChildren): TeleframeElement {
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
            type: 'th',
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
    return { type: 'th', props: { children: propsOrChildren } };
}

/**
 * Functional helper for `<Th>`.
 */
export const th = Th;
