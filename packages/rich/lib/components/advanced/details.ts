/**
 * @fileoverview Collapsible details block component (`<details>`)
 * @module @teleframe/view/rich/components/advanced/details
 */

import type { TeleframeElement } from '@core';
import type { RichChildren, RichDetailsTagProps } from '../../jsx-types';
import { isPropsObject } from '../shared';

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
 * @returns Teleframe element representing `<details>`
 */
export function Details(props: RichDetailsTagProps): TeleframeElement;
/** Functional overload rendering `<details>` from child nodes directly. */
export function Details(children: RichChildren): TeleframeElement;
export function Details(propsOrChildren: RichDetailsTagProps | RichChildren): TeleframeElement {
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
