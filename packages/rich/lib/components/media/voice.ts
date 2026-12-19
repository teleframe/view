/**
 * @fileoverview Voice note media block component (`<tg-voice>`)
 * @module @teleframe/view/rich/components/media/voice
 */

import { markTag } from '@core';
import type { RichMediaTagProps } from '../../jsx-types.ts';
import type { RichElement } from '../shared.ts';

/**
 * Voice note attachment (`<tg-voice>`). Accepts either `url` (http/https) or Telegram `fileId`.
 *
 * @param props - Media source (`url` or `fileId`)
 * @returns Rich element representing `<tg-voice>`
 */
export function Voice(props: RichMediaTagProps): RichElement {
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
markTag(Voice, 'tg-voice');
