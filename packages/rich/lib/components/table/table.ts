/**
 * @fileoverview Rich table container component (`<table>`)
 * @module @teleframe/view/rich/components/table/table
 */

import { markTag } from '@core';
import type { RichChildren, RichTableTagProps } from '../../jsx-types.ts';
import { isPropsObject, type RichElement } from '../shared.ts';

/**
 * Table block component (`<table>`).
 * Accepts `Tr` rows and an optional `Caption` child (or `caption` prop), emitted first in HTML.
 *
 * @example
 * ```tsx
 * <Table bordered striped>
 *     <Caption>Service Latency</Caption>
 *     <Tr>
 *         <Th>Service</Th>
 *         <Th align="right">p95</Th>
 *     </Tr>
 *     <Tr>
 *         <Td>API</Td>
 *         <Td align="right">12 ms</Td>
 *     </Tr>
 * </Table>
 * ```
 *
 * @param props - Table styling flags (`bordered`, `striped`, `compact`), optional `caption`, and rows
 * @returns Rich element representing `<table>`
 */
export function Table(props: RichTableTagProps): RichElement;
/** Functional overload rendering `<table>` from row children directly. */
export function Table(children: RichChildren): RichElement;
export function Table(propsOrChildren: RichTableTagProps | RichChildren): RichElement {
    if (
        isPropsObject<RichTableTagProps>(propsOrChildren, [
            'children',
            'bordered',
            'striped',
            'compact',
            'caption',
            'key',
        ])
    ) {
        const { children, bordered, striped, compact, caption, key } = propsOrChildren;
        return {
            type: 'table',
            props: {
                ...(bordered !== undefined ? { bordered } : {}),
                ...(striped !== undefined ? { striped } : {}),
                ...(compact !== undefined ? { compact } : {}),
                ...(caption !== undefined ? { caption } : {}),
                children,
            },
            ...(key !== undefined ? { key } : {}),
        };
    }
    return { type: 'table', props: { children: propsOrChildren } };
}

/**
 * Functional helper for `<Table>`.
 */
export const table = Table;
markTag(Table, 'table');
