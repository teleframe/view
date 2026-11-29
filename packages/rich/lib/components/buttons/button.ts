/**
 * @fileoverview Interactive Rich button component (`<tg-button>`)
 * @module @teleframe/view/rich/components/buttons/button
 */

import type { TeleframeElement } from '@core';
import type { RichButtonTagProps } from '../../jsx-types';

/**
 * Interactive button inside a `<ButtonRow>` (`<tg-button>`).
 * Supports URL, callback data, Web App, login URL, inline query, copy text, and disabled states.
 *
 * @param props - Button configuration and label (`children` or `text`)
 * @returns Teleframe element representing `<tg-button>`
 */
export function Button(props: RichButtonTagProps): TeleframeElement {
    const { key, ...rest } = props ?? {};
    return {
        type: 'tg-button',
        props: rest,
        ...(key !== undefined ? { key } : {}),
    };
}

/**
 * Functional helper for `<Button>`.
 */
export const button = Button;
