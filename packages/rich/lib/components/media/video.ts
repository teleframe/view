/**
 * @fileoverview Video media block component (`<video>`)
 * @module @teleframe/view/rich/components/media/video
 */

import type { TeleframeElement } from '@core';
import type { RichMediaTagProps } from '../../jsx-types';

/**
 * Video attachment (`<video>`). Accepts either `url` (http/https) or Telegram `fileId`, plus optional `spoiler`.
 *
 * @param props - Media source (`url` or `fileId`) and display options
 * @returns Teleframe element representing `<video>`
 */
export function Video(props: RichMediaTagProps): TeleframeElement {
    const { key, ...rest } = props ?? {};
    return {
        type: 'video',
        props: rest,
        ...(key !== undefined ? { key } : {}),
    };
}

/**
 * Functional helper for `<Video>`.
 */
export const video = Video;
