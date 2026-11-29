/**
 * @fileoverview Voice note media block component (`<tg-voice>`)
 * @module @teleframe/view/rich/components/media/voice
 */

import type { TeleframeElement } from '@core';
import type { RichMediaTagProps } from '../../jsx-types';

/**
 * Voice note attachment (`<tg-voice>`). Accepts either `url` (http/https) or Telegram `fileId`.
 *
 * @param props - Media source (`url` or `fileId`)
 * @returns Teleframe element representing `<tg-voice>`
 */
export function Voice(props: RichMediaTagProps): TeleframeElement {
    const { key, ...rest } = props ?? {};
    return {
        type: 'tg-voice',
        props: rest,
        ...(key !== undefined ? { key } : {}),
    };
}

/**
 * Functional helper for `<Voice>`.
 */
export const voice = Voice;
