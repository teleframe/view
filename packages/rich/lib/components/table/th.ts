/**
 * @fileoverview Table header cell component (`<th>`)
 * @module @teleframe/view/rich/components/table/th
 */

import { markTag } from '@core';
import type { RichChildren, RichTableCellTagProps } from '../../jsx-types.ts';
import { isPropsObject, type RichElement } from '../shared.ts';

/**
 * Header cell (`<th>`) inside `<Tr>`. Supports `colspan`, `rowspan`, `align`, and `valign`.
 *
 * @param props - Cell span/alignment props and inline children
 * @returns Rich element representing `<th>`
 */
export function Th(props: RichTableCellTagProps): RichElement;
/** Functional overload rendering `<th>` from inline children directly. */
export function Th(children: RichChildren): RichElement;
export function Th(propsOrChildren: RichTableCellTagProps | RichChildren): RichElement {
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
markTag(Th, 'th');
