/**
 * @fileoverview Collapsible details block component (`<details>`)
 * @module @teleframe/view/rich/components/advanced/details
 */

import { markTag } from '@core';
import type { RichChildren, RichDetailsTagProps } from '../../jsx-types.ts';
import { isPropsObject, type RichElement } from '../shared.ts';

/**
 * Collapsible disclosure block (`<details>`).
 * Accepts an optional `<Summary>` child or `summary` prop, emitted first in HTML.
 *
 * @example
 * ```tsx
 * <Details open>
 *     <Summary>Build Output</Summary>
 *     <P>Compiled 14 modules in 420 ms.</P>
 * </Details>
 *
 * // Or via summary prop:
 * <Details summary="Build Output">
 *     <P>Compiled 14 modules in 420 ms.</P>
 * </Details>
 * ```
 *
 * @param props - `open` state, optional `summary`, and nested block children
 * @returns Rich element representing `<details>`
 */
export function Details(props: RichDetailsTagProps): RichElement;
/** Functional overload rendering `<details>` from child nodes directly. */
export function Details(children: RichChildren): RichElement;
export function Details(propsOrChildren: RichDetailsTagProps | RichChildren): RichElement {
    if (
        isPropsObject<RichDetailsTagProps>(propsOrChildren, ['children', 'open', 'summary', 'key'])
    ) {
        const { children, open, summary, key } = propsOrChildren;
        return {
            type: 'details',
            props: {
                ...(open !== undefined ? { open } : {}),
                ...(summary !== undefined ? { summary } : {}),
                children,
            },
            ...(key !== undefined ? { key } : {}),
        };
    }
    return { type: 'details', props: { children: propsOrChildren } };
}

/**
 * Functional helper for `<Details>`.
 */
export const details = Details;
markTag(Details, 'details');
