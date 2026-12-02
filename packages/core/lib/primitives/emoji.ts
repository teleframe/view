/**
 * @fileoverview Custom animated emoji primitive (<tg-emoji>)
 * @module @teleframe/view/core/primitives/emoji
 */

import { TelegramSecurityError } from '../errors';
import type { TeleframeElement } from '../tree';
import type { PrimitiveChildren } from './shared';

export interface EmojiProps {
    id?: string | number | bigint;
    emojiId?: string | number | bigint;
    children?: PrimitiveChildren;
    key?: string | number | null;
}

export function Emoji(props: EmojiProps): TeleframeElement;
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
export const emoji = Emoji;
