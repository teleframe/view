/**
 * @fileoverview Video media block component (`<video>`)
 * @module @teleframe/view/rich/components/media/video
 */

import { markTag } from '@core';
import type { RichMediaTagProps } from '../../jsx-types.ts';
import type { RichElement } from '../shared.ts';

/**
 * Video attachment (`<video>`). Accepts either `url` (http/https) or Telegram `fileId`, plus optional `spoiler`.
 *
 * @param props - Media source (`url` or `fileId`) and display options
 * @returns Rich element representing `<video>`
 */
export function Video(props: RichMediaTagProps): RichElement {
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
markTag(Video, 'video');
