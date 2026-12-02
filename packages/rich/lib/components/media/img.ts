/**
 * @fileoverview Photo media block component (`<img>`)
 * @module @teleframe/view/rich/components/media/img
 */

import type { TeleframeElement } from '@core';
import type { RichMediaTagProps } from '../../jsx-types';

/**
 * Photo attachment (`<img>`). Accepts either `url` (http/https) or Telegram `fileId`, plus optional `spoiler`.
 *
 * @example
 * ```tsx
 * <Img url="https://example.com/photo.jpg" alt="Release chart" />
 * <Img fileId="AgACAgIAAxkBAA..." spoiler />
 * ```
 *
 * @param props - Media source (`url` or `fileId`) and display options
 * @returns Teleframe element representing `<img>`
 */
export function Img(props: RichMediaTagProps): TeleframeElement {
    const { key, ...rest } = props ?? {};
    return {
        type: 'img',
        props: rest,
        ...(key !== undefined ? { key } : {}),
    };
}

/**
 * Functional helper for `<Img>`.
 */
export const img = Img;
