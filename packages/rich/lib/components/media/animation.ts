/**
 * @fileoverview Animation/GIF media block component (`<tg-animation>`)
 * @module @teleframe/view/rich/components/media/animation
 */

import { markTag } from '@core';
import type { RichMediaTagProps } from '../../jsx-types.ts';
import type { RichElement } from '../shared.ts';

/**
 * Animation/GIF attachment (`<tg-animation>`). Accepts either `url` (http/https) or Telegram `fileId`, plus optional `spoiler`.
 *
 * @param props - Media source (`url` or `fileId`) and display options
 * @returns Rich element representing `<tg-animation>`
 */
export function Animation(props: RichMediaTagProps): RichElement {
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
markTag(Animation, 'tg-animation');
