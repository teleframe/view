/**
 * @fileoverview Maps resolved JSX tag elements to Telegram message entities.
 * @module @teleframe/view/native/entities/tag-entity
 */

import {
    isValidUrl,
    parseTelegramUserMentionId,
    TelegramSecurityError,
    TelegramValidationError,
} from '../sanitizer/index.ts';
import { normalizeTimeFormat, normalizeTimestamp } from '../tags/time.ts';
import type { MessageEntity } from './types.ts';

/**
 * Returns `true` if `tag` (with `props`) produces a Telegram `MessageEntity` slot.
 */
export const isEntityTag = (tag: string, props: Record<string, unknown>): boolean => {
    switch (tag) {
        case 'b':
        case 'strong':
        case 'i':
        case 'em':
        case 'u':
        case 'ins':
        case 's':
        case 'strike':
        case 'del':
        case 'tg-spoiler':
        case 'blockquote':
        case 'code':
        case 'mono':
        case 'a':
        case 'user':
        case 'tg-emoji':
        case 'tg-time':
            return true;
        case 'span':
            return (props.class ?? props.className) === 'tg-spoiler';
        default:
            return false;
    }
};

/**
 * Constructs a single `MessageEntity` for a resolved tag, or returns `undefined` if non-entity.
 */
export const buildTagEntityObject = (
    tag: string,
    props: Record<string, unknown>,
    startOffset: number,
    length: number,
): MessageEntity | undefined => {
    switch (tag) {
        case 'b':
        case 'strong':
            return { type: 'bold', offset: startOffset, length };
        case 'i':
        case 'em':
            return { type: 'italic', offset: startOffset, length };
        case 'u':
        case 'ins':
            return { type: 'underline', offset: startOffset, length };
        case 's':
        case 'strike':
        case 'del':
            return { type: 'strikethrough', offset: startOffset, length };
        case 'tg-spoiler':
            return { type: 'spoiler', offset: startOffset, length };
        case 'span':
            if ((props.class ?? props.className) === 'tg-spoiler') {
                return { type: 'spoiler', offset: startOffset, length };
            }
            return undefined;
        case 'blockquote':
            return {
                type: props.expandable === true ? 'expandable_blockquote' : 'blockquote',
                offset: startOffset,
                length,
            };
        case 'code':
        case 'mono':
            return { type: 'code', offset: startOffset, length };
        case 'a': {
            const href = typeof props.href === 'string' ? props.href.trim() : '';
            if (!href) {
                throw new TelegramValidationError(
                    '<a> tag requires a non-empty "href" attribute.',
                    {
                        tagPath: 'a',
                    },
                );
            }
            if (!isValidUrl(href)) {
                throw new TelegramSecurityError(
                    `Security Error: Invalid or prohibited URL in <a href="${href}">. Only http, https, tg, mailto, and tel schemes are allowed.`,
                    { tagPath: 'a', actual: href },
                );
            }
            const userId = parseTelegramUserMentionId(href);
            if (userId !== null) {
                return {
                    type: 'text_mention',
                    offset: startOffset,
                    length,
                    user: { id: userId },
                };
            }
            return { type: 'text_link', offset: startOffset, length, url: href };
        }
        case 'user': {
            const rawId = props.id;
            if (rawId === undefined || rawId === null || String(rawId).trim() === '') {
                throw new TelegramValidationError('<user> requires a valid "id" prop.', {
                    tagPath: 'user',
                });
            }
            const userId = Number(rawId);
            if (!Number.isSafeInteger(userId) || userId <= 0) {
                throw new TelegramSecurityError(
                    `Invalid user ID: "${rawId}". Telegram user ID must be a positive integer.`,
                    { tagPath: 'user', actual: String(rawId) },
                );
            }
            return {
                type: 'text_mention',
                offset: startOffset,
                length,
                user: { id: userId },
            };
        }
        case 'tg-emoji': {
            const rawId = props['emoji-id'] ?? props.emojiId ?? props.id;
            if (rawId === undefined || rawId === null || String(rawId).trim() === '') {
                throw new TelegramValidationError(
                    'Invalid attribute: <tg-emoji> requires a non-empty "emoji-id" attribute.',
                    { tagPath: 'tg-emoji' },
                );
            }
            const emojiId = String(rawId).trim();
            if (!/^\d+$/.test(emojiId)) {
                throw new TelegramSecurityError(
                    `Invalid emoji-id: "${rawId}". Telegram custom emoji ID must be a numeric string of digits.`,
                    { tagPath: 'tg-emoji', actual: emojiId },
                );
            }
            return {
                type: 'custom_emoji',
                offset: startOffset,
                length,
                custom_emoji_id: emojiId,
            };
        }
        case 'tg-time':
            return {
                type: 'date_time',
                offset: startOffset,
                length,
                unix_time: normalizeTimestamp(props.unix),
                date_time_format: normalizeTimeFormat(props.format as string | undefined) ?? '',
            };
        default:
            return undefined;
    }
};

/**
 * Legacy helper pushing a tag entity with depth into a wrapper array.
 */
export const buildTagEntity = (
    tag: string,
    props: Record<string, unknown>,
    startOffset: number,
    length: number,
    depth: number,
    rawEntities: Array<{ entity: MessageEntity; depth: number }>,
): void => {
    const entity = buildTagEntityObject(tag, props, startOffset, length);
    if (entity !== undefined) {
        rawEntities.push({ entity, depth });
    }
};
