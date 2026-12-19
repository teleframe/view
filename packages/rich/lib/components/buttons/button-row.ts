/**
 * @fileoverview Button row container component (`<tg-button-row>`)
 * @module @teleframe/view/rich/components/buttons/button-row
 */

import { markTag } from '@core';
import type { RichButtonRowTagProps, RichChildren } from '../../jsx-types.ts';
import { isPropsObject, type RichElement } from '../shared.ts';

/**
 * Horizontal row of `<Button>` elements (`<tg-button-row>`).
 *
 * - `align`: `'left'` | `'center'` | `'right'`
 *
 * @example
 * ```tsx
 * <ButtonRow align="center">
 *     <Button type="callback_data" data="prev">Back</Button>
 *     <Button type="callback_data" data="next" style="primary">Next</Button>
 * </ButtonRow>
 * ```
 *
 * @param props - Row alignment (`left` | `center` | `right`) and button children
 * @returns Rich element representing `<tg-button-row>`
 */
export function ButtonRow(props: RichButtonRowTagProps): RichElement;
/** Functional overload rendering `<tg-button-row>` from button children directly. */
export function ButtonRow(children: RichChildren): RichElement;
export function ButtonRow(propsOrChildren: RichButtonRowTagProps | RichChildren): RichElement {
    if (isPropsObject<RichButtonRowTagProps>(propsOrChildren, ['children', 'align', 'key'])) {
        const { children, align, key } = propsOrChildren;
        return {
            type: 'tg-button-row',
            props: { ...(align !== undefined ? { align } : {}), children },
            ...(key !== undefined ? { key } : {}),
        };
    }
    return { type: 'tg-button-row', props: { children: propsOrChildren } };
}

/**
 * Functional helper for `<ButtonRow>`.
 */
export const buttonRow = ButtonRow;
markTag(ButtonRow, 'tg-button-row');
