/**
 * @fileoverview Custom animated emoji primitive (<tg-emoji>)
 * @module @teleframe/view/core/primitives/emoji
 */

import { TelegramSecurityError } from '../errors.ts';
import { TELEFRAME_TAG_SYMBOL, type TeleframeElement } from '../tree.ts';
import type { PrimitiveChildren } from './shared.ts';

/** Properties for `<Emoji>` custom animated emoji primitive. */
export interface EmojiProps {
    /** Numeric Telegram custom emoji identifier */
    id?: string | number | bigint;
    /** Alias for `id` */
    emojiId?: string | number | bigint;
    /** Fallback Unicode emoji displayed on unsupported clients */
    children?: PrimitiveChildren;
    /** Optional reconciliation key */
    key?: string | number | null;
}

/** Custom animated emoji component (`<tg-emoji>`). */
export function Emoji(props: EmojiProps): TeleframeElement;
/** Custom animated emoji component accepting an ID and fallback character directly. */
export function Emoji(id: string | number | bigint, fallback?: PrimitiveChildren): TeleframeElement;
export function Emoji(
    propsOrId: EmojiProps | string | number | bigint,
    fallback?: PrimitiveChildren,
): TeleframeElement {
    let id: unknown;
    let children: PrimitiveChildren;
    if (typeof propsOrId === 'object' && propsOrId !== null) {
        id = propsOrId.emojiId ?? propsOrId.id;
        children = propsOrId.children;
    } else {
        id = propsOrId;
        children = fallback;
    }

    if (id === undefined || id === null || String(id).trim() === '') {
        throw new TelegramSecurityError('<Emoji> requires a valid "id" prop.', {
            tagPath: 'tg-emoji',
        });
    }
    const strId = String(id).trim();
    if (!/^\d+$/.test(strId)) {
        throw new TelegramSecurityError(
            `Invalid emoji-id: "${id}". Telegram custom emoji ID must be a numeric string of digits.`,
            { tagPath: 'tg-emoji', actual: strId },
        );
    }

    return {
        type: 'tg-emoji',
        props: { 'emoji-id': strId, children },
    };
}
(Emoji as unknown as Record<symbol, unknown>)[TELEFRAME_TAG_SYMBOL] = 'tg-emoji';
/** Functional helper for `<Emoji>`. */
export const emoji: typeof Emoji = Emoji;
