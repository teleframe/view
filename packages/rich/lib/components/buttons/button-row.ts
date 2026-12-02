/**
 * @fileoverview Button row container component (`<tg-button-row>`)
 * @module @teleframe/view/rich/components/buttons/button-row
 */

import type { TeleframeElement } from '@core';
import type { RichButtonRowTagProps, RichChildren } from '../../jsx-types';
import { isPropsObject } from '../shared';

/**
 * Horizontal row of `<Button>` elements (`<tg-button-row>`).
 *
 * @param props - Row alignment (`left` | `center` | `right`) and button children
 * @returns Teleframe element representing `<tg-button-row>`
 */
export function ButtonRow(props: RichButtonRowTagProps): TeleframeElement;
/** Functional overload rendering `<tg-button-row>` from button children directly. */
export function ButtonRow(children: RichChildren): TeleframeElement;
export function ButtonRow(propsOrChildren: RichButtonRowTagProps | RichChildren): TeleframeElement {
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
