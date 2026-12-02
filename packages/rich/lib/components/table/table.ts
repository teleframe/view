/**
 * @fileoverview Rich table container component (`<table>`)
 * @module @teleframe/view/rich/components/table/table
 */

import type { TeleframeElement } from '@core';
import type { RichChildren, RichTableTagProps } from '../../jsx-types';
import { isPropsObject } from '../shared';

/**
 * Table block component (`<table>`).
 * Accepts `Tr` rows and an optional `Caption` child (or `caption` prop), emitted first in HTML.
 *
 * @param props - Table styling flags (`bordered`, `striped`, `compact`), optional `caption`, and rows
 * @returns Teleframe element representing `<table>`
 */
export function Table(props: RichTableTagProps): TeleframeElement;
/** Functional overload rendering `<table>` from row children directly. */
export function Table(children: RichChildren): TeleframeElement;
export function Table(propsOrChildren: RichTableTagProps | RichChildren): TeleframeElement {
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
