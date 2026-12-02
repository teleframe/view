/**
 * @fileoverview Task list item component (`<checkbox>`)
 * @module @teleframe/view/rich/components/text/checkbox
 */

import type { TeleframeElement } from '@core';
import type { RichCheckboxTagProps, RichChildren } from '../../jsx-types';
import { isPropsObject } from '../shared';

/**
 * Task list item (`<checkbox>`), compiled into an `InputRichBlockListItem`
 * inside `<ul>` (`<li><input type="checkbox">...</li>`).
 *
 * Used standalone at block level (never inside `<Ul>`, `<Ol>`, or `<Li>`).
 * Consecutive `<checkbox>` elements group into a single `<ul>` list.
 *
 * @example
 * ```tsx
 * <Checkbox checked>Deploy release</Checkbox>
 * <Checkbox>Verify metrics</Checkbox>
 * ```
 *
 * @param props - Task item options (`checked`) and non-empty label text
 * @returns Teleframe element representing `<checkbox>`
 */
export function Checkbox(props: RichCheckboxTagProps): TeleframeElement;
/** Functional overload rendering an unchecked `<checkbox>` from child nodes directly. */
export function Checkbox(children: RichChildren): TeleframeElement;
export function Checkbox(propsOrChildren: RichCheckboxTagProps | RichChildren): TeleframeElement {
    if (isPropsObject<RichCheckboxTagProps>(propsOrChildren, ['children', 'checked', 'key'])) {
        const { children, checked, key } = propsOrChildren;
        return {
            type: 'checkbox',
            props: {
                ...(checked !== undefined ? { checked } : {}),
                children,
            },
            ...(key !== undefined ? { key } : {}),
        };
    }
    return { type: 'checkbox', props: { children: propsOrChildren } };
}

/**
 * Functional helper for `<Checkbox>`.
 */
export const checkbox = Checkbox;
