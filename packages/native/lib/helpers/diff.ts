/**
 * @fileoverview Structural message equality helper for avoiding redundant `editMessageText` calls
 * @module @teleframe/view/native/helpers/diff
 */

import type { MessageEntity, RenderResult } from '../entities/index.ts';

const isSameEntity = (a: MessageEntity, b: MessageEntity): boolean => {
    if (a.type !== b.type || a.offset !== b.offset || a.length !== b.length) {
        return false;
    }

    switch (a.type) {
        case 'pre':
            return a.language === (b as typeof a).language;
        case 'text_link':
            return a.url === (b as typeof a).url;
        case 'text_mention':
            return a.user.id === (b as typeof a).user.id;
        case 'custom_emoji':
            return a.custom_emoji_id === (b as typeof a).custom_emoji_id;
        case 'date_time':
            return (
                a.unix_time === (b as typeof a).unix_time &&
                a.date_time_format === (b as typeof a).date_time_format
            );
        default:
            return true;
    }
};

/**
 * Performs a fast structural comparison between two rendered messages (or HTML/plain strings).
 * Returns `true` when `prev` and `next` have identical `text` and `entities` metadata.
 */
export const isSameMessage = (
    prev: RenderResult | string | null | undefined,
    next: RenderResult | string,
): boolean => {
    if (prev === null || prev === undefined) {
        return false;
    }

    if (typeof prev === 'string' && typeof next === 'string') {
        return prev === next;
    }

    if (typeof prev === 'string' || typeof next === 'string') {
        return false;
    }

    if (prev.text !== next.text) {
        return false;
    }

    const prevEntities = prev.entities;
    const nextEntities = next.entities;
    if (prevEntities.length !== nextEntities.length) {
        return false;
    }

    for (let i = 0; i < prevEntities.length; i++) {
        if (!isSameEntity(prevEntities[i]!, nextEntities[i]!)) {
            return false;
        }
    }

    return true;
};
