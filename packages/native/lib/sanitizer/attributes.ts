/**
 * @fileoverview Attribute validation and tag whitelisting for Telegram HTML
 * @module @teleframe/view/native/sanitizer/attributes
 */

import { normalizeTimeFormat, normalizeTimestamp } from '../tags/time.ts';
import {
    isValidUrl,
    parseTelegramUserMentionId,
    TelegramSecurityError,
    TelegramValidationError,
    validateCodeLanguage,
} from './escape.ts';

/** Set of HTML tag names permitted by Telegram Bot API HTML formatting mode. */
export const TELEGRAM_ALLOWED_TAGS: Set<string> = new Set([
    'b',
    'strong',
    'i',
    'em',
    'u',
    'ins',
    's',
    'strike',
    'del',
    'tg-spoiler',
    'span',
    'a',
    'tg-emoji',
    'tg-time',
    'code',
    'pre',
    'blockquote',
]);

/**
 * Validates and filters attributes for a given Telegram HTML tag.
 */
export const filterTelegramAttributes = (
    tagName: string,
    props: Record<string, unknown>,
): Record<string, string | boolean> => {
    const validAttrs: Record<string, string | boolean> = {};

    switch (tagName) {
        case 'a': {
            const href = typeof props.href === 'string' ? props.href.trim() : '';
            if (!href) {
                throw new TelegramValidationError(
                    'Invalid attribute: <a> tag requires a non-empty "href" attribute.',
                    { tagPath: 'a' },
                );
            }
            if (!isValidUrl(href)) {
                throw new TelegramSecurityError(
                    `Security Error: Invalid or prohibited URL in <a href="${href}">. Only http, https, tg, mailto, and tel schemes are allowed.`,
                    { tagPath: 'a', actual: href },
                );
            }
            parseTelegramUserMentionId(href);
            validAttrs.href = href;
            break;
        }

        case 'tg-emoji': {
            const emojiId = props['emoji-id'] ?? props.emojiId ?? (props as any).id;
            if (emojiId === undefined || emojiId === null || String(emojiId).trim() === '') {
                throw new TelegramValidationError(
                    'Invalid attribute: <tg-emoji> requires a non-empty "emoji-id" attribute.',
                    { tagPath: 'tg-emoji' },
                );
            }
            const strId = String(emojiId).trim();
            if (!/^\d+$/.test(strId)) {
                throw new TelegramSecurityError(
                    `Invalid emoji-id: "${emojiId}". Telegram custom emoji ID must be a numeric string of digits.`,
                    { tagPath: 'tg-emoji', actual: strId },
                );
            }
            validAttrs['emoji-id'] = strId;
            break;
        }

        case 'tg-time': {
            if (
                props.unix === undefined ||
                props.unix === null ||
                String(props.unix).trim() === ''
            ) {
                throw new TelegramValidationError(
                    'Invalid attribute: <tg-time> requires a valid "unix" attribute.',
                    { tagPath: 'tg-time' },
                );
            }
            validAttrs.unix = String(normalizeTimestamp(props.unix));
            if (
                props.format !== undefined &&
                props.format !== null &&
                String(props.format).trim() !== ''
            ) {
                const format = normalizeTimeFormat(String(props.format).trim());
                if (format) validAttrs.format = format;
            }
            break;
        }

        case 'blockquote': {
            if (props.expandable === true) {
                validAttrs.expandable = true;
            }
            break;
        }

        case 'code': {
            const className = (props.class ?? props.className) as string | undefined;
            if (typeof className === 'string' && className.startsWith('language-')) {
                const lang = validateCodeLanguage(className.slice('language-'.length));
                if (lang) {
                    validAttrs.class = `language-${lang}`;
                }
            } else if (props.language !== undefined && props.language !== null) {
                const lang = validateCodeLanguage(props.language);
                if (lang) {
                    validAttrs.class = `language-${lang}`;
                }
            }
            break;
        }

        case 'span': {
            const className = (props.class ?? props.className) as string | undefined;
            if (className === 'tg-spoiler') {
                validAttrs.class = 'tg-spoiler';
            }
            break;
        }

        default:
            break;
    }

    return validAttrs;
};
