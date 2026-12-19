/**
 * @fileoverview List item component (`<li>`)
 * @module @teleframe/view/rich/components/text/li
 */

import { markTag } from '@core';
import type { RichChildren, RichLiTagProps } from '../../jsx-types.ts';
import { isPropsObject, type RichElement } from '../shared.ts';

/**
 * List item (`<li>`) inside `<Ul>` or `<Ol>`. Supports `value` and `type`.
 *
 * @param props - Item options (`value`, `type`) and inline or nested list children
 * @returns Rich element representing `<li>`
 */
export function Li(props: RichLiTagProps): RichElement;
/** Functional overload rendering `<li>` from child nodes directly. */
export function Li(children: RichChildren): RichElement;
export function Li(propsOrChildren: RichLiTagProps | RichChildren): RichElement {
    if (isPropsObject<RichLiTagProps>(propsOrChildren, ['children', 'value', 'type', 'key'])) {
        const { children, value, type, key } = propsOrChildren;
        return {
            type: 'li',
            props: {
                ...(value !== undefined ? { value } : {}),
                ...(type !== undefined ? { type } : {}),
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
markTag(Li, 'li');
