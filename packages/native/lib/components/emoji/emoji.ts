/**
 * @fileoverview Custom emoji component and function for Telegram messages
 * @module @teleframe/view/native/components/emoji/emoji
 */

import { Emoji as CoreEmoji, markTag } from '@core';
import type { EmojiChildren, TelegramNativeElement } from '../../tags/base.ts';
import type { NativeEmojiProps } from './types.ts';

/**
 * Custom animated emoji component rendering `<tg-emoji>`.
 * Supports both JSX usage `<Emoji id="...">👍</Emoji>` and functional usage `emoji(id, fallback)`.
 *
 * @example
 * ```tsx
 * <Emoji id="5368324170671202286">👍</Emoji>
 * emoji('5368324170671202286', '👍')
 * ```
 */
export function Emoji(props: NativeEmojiProps): TelegramNativeElement;
/**
 * Functional overload rendering `<tg-emoji>` from a custom emoji ID and optional fallback.
 */
export function Emoji(
    id: string | number | bigint,
    fallback?: EmojiChildren,
): TelegramNativeElement;
export function Emoji(
    propsOrId: NativeEmojiProps | string | number | bigint,
    fallback?: EmojiChildren,
): TelegramNativeElement {
    return CoreEmoji(propsOrId as never, fallback) as TelegramNativeElement;
}
markTag(Emoji, 'tg-emoji');

/**
 * Functional helper for custom emoji without JSX: `emoji('5368324170671202286', '👍')`.
 */
export const emoji = Emoji;

export default Emoji;
