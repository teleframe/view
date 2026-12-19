/**
 * @fileoverview Audio media block component (`<audio>`)
 * @module @teleframe/view/rich/components/media/audio
 */

import { markTag } from '@core';
import type { RichMediaTagProps } from '../../jsx-types.ts';
import type { RichElement } from '../shared.ts';

/**
 * Audio attachment (`<audio>`). Accepts either `url` (http/https) or Telegram `fileId`.
 *
 * @param props - Media source (`url` or `fileId`)
 * @returns Rich element representing `<audio>`
 */
export function Audio(props: RichMediaTagProps): RichElement {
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
markTag(Audio, 'audio');
