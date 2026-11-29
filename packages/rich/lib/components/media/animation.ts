/**
 * @fileoverview Animation/GIF media block component (`<tg-animation>`)
 * @module @teleframe/view/rich/components/media/animation
 */

import type { TeleframeElement } from '@core';
import type { RichMediaTagProps } from '../../jsx-types';

/**
 * Animation/GIF attachment (`<tg-animation>`). Accepts either `url` (http/https) or Telegram `fileId`, plus optional `spoiler`.
 *
 * @param props - Media source (`url` or `fileId`) and display options
 * @returns Teleframe element representing `<tg-animation>`
 */
export function Animation(props: RichMediaTagProps): TeleframeElement {
    const { key, ...rest } = props ?? {};
    return {
        type: 'tg-animation',
        props: rest,
        ...(key !== undefined ? { key } : {}),
    };
}

/**
 * Functional helper for `<Animation>`.
 */
export const animation = Animation;
