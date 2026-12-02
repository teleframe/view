/**
 * @fileoverview List item component (`<li>`)
 * @module @teleframe/view/rich/components/text/li
 */

import type { TeleframeElement } from '@core';
import type { RichChildren, RichLiTagProps } from '../../jsx-types';
import { isPropsObject } from '../shared';

/**
 * List item (`<li>`) inside `<Ul>` or `<Ol>`. Supports `value`, `type`, `checked`, or a child `<checkbox checked? />` element for task lists.
 *
 * @param props - Item options (`value`, `type`, `checked`) and inline, `<checkbox>`, or nested list children
 * @returns Teleframe element representing `<li>`
 */
export function Li(props: RichLiTagProps): TeleframeElement;
/** Functional overload rendering `<li>` from child nodes directly. */
export function Li(children: RichChildren): TeleframeElement;
export function Li(propsOrChildren: RichLiTagProps | RichChildren): TeleframeElement {
    if (
        isPropsObject<RichLiTagProps>(propsOrChildren, [
            'children',
            'value',
            'type',
            'checked',
            'key',
        ])
    ) {
        const { children, value, type, checked, key } = propsOrChildren;
        return {
            type: 'li',
            props: {
                ...(value !== undefined ? { value } : {}),
                ...(type !== undefined ? { type } : {}),
                ...(checked !== undefined ? { checked } : {}),
                children,
            },
            ...(key !== undefined ? { key } : {}),
        };
    }
    return { type: 'li', props: { children: propsOrChildren } };
}

/**
 * Functional helper for `<Li>`.
 */
export const li = Li;
