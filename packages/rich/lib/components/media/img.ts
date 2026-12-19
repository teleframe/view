/**
 * @fileoverview Photo media block component (`<img>`)
 * @module @teleframe/view/rich/components/media/img
 */

import { markTag } from '@core';
import type { RichMediaTagProps } from '../../jsx-types.ts';
import type { RichElement } from '../shared.ts';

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
 * @returns Rich element representing `<img>`
 */
export function Img(props: RichMediaTagProps): RichElement {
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
markTag(Img, 'img');
