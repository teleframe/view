/**
 * @fileoverview Audio media block component (`<audio>`)
 * @module @teleframe/view/rich/components/media/audio
 */

import type { TeleframeElement } from '@core';
import type { RichMediaTagProps } from '../../jsx-types';

/**
 * Audio attachment (`<audio>`). Accepts either `url` (http/https) or Telegram `fileId`.
 *
 * @param props - Media source (`url` or `fileId`)
 * @returns Teleframe element representing `<audio>`
 */
export function Audio(props: RichMediaTagProps): TeleframeElement {
    const { key, ...rest } = props ?? {};
    return {
        type: 'audio',
        props: rest,
        ...(key !== undefined ? { key } : {}),
    };
}

/**
 * Functional helper for `<Audio>`.
 */
export const audio = Audio;
