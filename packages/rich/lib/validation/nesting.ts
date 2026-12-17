/**
 * @fileoverview Tree-level validation for @teleframe/view/rich
 * @module @teleframe/view/rich/validation/nesting
 */

import {
    assertFiniteNumber,
    isProhibitedUrlScheme,
    isThenable,
    isValidUrl,
    parseTelegramUserMentionId,
    RAW_HTML_TYPE,
    type ResolvedNode,
    type TeleframeElement,
    TelegramSecurityError,
    validateCodeLanguage,
} from '@core';
import { RichValidationError } from '../errors.ts';
import { assertNestingLimit } from './limits.ts';
import { COLLAGE_ALLOWED_MEDIA_TAGS, isTagAllowedInParent, KNOWN_RICH_TAGS } from './rules.ts';

/** Options for pre-flight Rich tree validation. */
export interface ValidateRichOptions {
    /** Allow `<tg-thinking>` draft blocks when `true`. */
    draft?: boolean;
    /** Skip `<tg-thinking>` subtrees when stripping draft thinking blocks in final mode. */
    stripThinking?: boolean;
}

const DANGEROUS_TAGS: ReadonlySet<string> = new Set([
    'script',
    'iframe',
    'object',
    'embed',
    'style',
]);

const isElement = (node: unknown): node is TeleframeElement =>
    typeof node === 'object' && node !== null && 'type' in (node as Record<string, unknown>);

/**
 * Validates nesting rules, depth limits, URLs, security constraints, and `<Map>` bounds across a resolved Rich tree.
 *
 * @param node - Resolved JSX or functional node tree
 * @param options - Optional validation flags (`draft`, `stripThinking`)
 * @throws `TelegramSecurityError`, `RichValidationError`, or `RichLimitError` on invalid structure
 */
export const validateRichTree = (node: ResolvedNode, options?: ValidateRichOptions): void => {
    const draft = options?.draft === true;
    const stripThinking = options?.stripThinking === true && !draft;

    const walk = (
        current: ResolvedNode,
        parentTag: string | null,
        ancestorPath: string,
        depth: number,
        insideLink: boolean,
        insideCollage: boolean,
    ): void => {
        if (
            current === null ||
            current === undefined ||
            typeof current === 'boolean' ||
            typeof current === 'string' ||
            typeof current === 'bigint'
        ) {
            return;
        }

        if (typeof current === 'number') {
            assertFiniteNumber(current);
            return;
        }

        if (Array.isArray(current)) {
            for (const item of current) {
                walk(item, parentTag, ancestorPath, depth, insideLink, insideCollage);
            }
            return;
        }

        if (isThenable(current)) {
            throw new RichValidationError(
                'Async function components are not supported. Await async data before calling render().',
                { tagPath: ancestorPath || undefined },
            );
        }

        if (!isElement(current)) return;

        if (current.type === RAW_HTML_TYPE) {
            return;
        }

        if (typeof current.type !== 'string') return;

        const tag = current.type.toLowerCase();
        const tagPath = ancestorPath ? `${ancestorPath} > ${tag}` : tag;

        if (tag === 'tg-thinking' && stripThinking) {
            return;
        }

        if (DANGEROUS_TAGS.has(tag)) {
            throw new TelegramSecurityError(
                `Dangerous HTML tag <${tag}> is prohibited in Rich Messages.`,
                { scope: 'Telegram Rich', tagPath, actual: tag },
            );
        }

        if (!KNOWN_RICH_TAGS.has(tag)) {
            throw new RichValidationError(`Unsupported tag <${tag}> in Rich Message.`, {
                tagPath,
            });
        }

        const nextDepth = depth + 1;
        assertNestingLimit(nextDepth, tagPath);

        if (!isTagAllowedInParent(parentTag, tag)) {
            throw new RichValidationError(
                `<${tag}> is not allowed inside ${parentTag ? `<${parentTag}>` : 'root document'}.`,
                { tagPath },
            );
        }

        if (insideLink && (tag === 'a' || tag === 'tg-reference' || tag === 'tg-button')) {
            throw new RichValidationError(
                `<${tag}> is not allowed inside a link or reference element.`,
                { tagPath },
            );
        }

        if (
            parentTag === 'figure' &&
            insideCollage &&
            !COLLAGE_ALLOWED_MEDIA_TAGS.has(tag) &&
            tag !== 'figcaption'
        ) {
            throw new RichValidationError(
                `<${tag}> is not allowed inside a <figure> within <tg-collage> or <tg-slideshow>. Only img, video, tg-animation, and figcaption are permitted.`,
                { tagPath },
            );
        }

        if (tag === 'tg-thinking' && !draft) {
            throw new RichValidationError(
                '<tg-thinking> is only allowed when draft: true is passed to render()/renderHtml().',
                { tagPath },
            );
        }

        const props = current.props ?? {};

        if (tag === 'a') {
            const rawHref = props.href ?? props.url;
            const name = props.name as string | undefined;
            if (rawHref !== undefined) {
                const rawStr = String(rawHref);
                const href = rawStr.trim();
                if (isProhibitedUrlScheme(rawStr) || isProhibitedUrlScheme(href)) {
                    throw new TelegramSecurityError(`Prohibited URL scheme in <Link>: "${href}".`, {
                        scope: 'Telegram Rich',
                        tagPath,
                        actual: href,
                    });
                }
                if (!href) {
                    throw new RichValidationError('Invalid or unsafe URL in <Link>: "".', {
                        tagPath,
                    });
                }
                try {
                    parseTelegramUserMentionId(href);
                } catch (err) {
                    if (err instanceof TelegramSecurityError) {
                        throw new TelegramSecurityError(err.rawMessage, {
                            scope: 'Telegram Rich',
                            tagPath,
                            actual: href,
                        });
                    }
                    throw err;
                }
                if (!isValidUrl(href, { allowFragment: true })) {
                    throw new RichValidationError(`Invalid or unsafe URL in <Link>: "${href}".`, {
                        tagPath,
                    });
                }
            } else if (!name || !String(name).trim()) {
                throw new RichValidationError('<a> / <Anchor> requires either href/url or name.', {
                    tagPath,
                });
            }
        }

        if (tag === 'tg-emoji') {
            const rawEmojiId = props['emoji-id'] ?? props.emojiId ?? props.id;
            const emojiId =
                rawEmojiId !== undefined && rawEmojiId !== null ? String(rawEmojiId).trim() : '';
            if (!emojiId) {
                throw new RichValidationError(
                    '<tg-emoji> requires a non-empty "emoji-id" attribute.',
                    { tagPath },
                );
            }
            if (!/^\d+$/.test(emojiId)) {
                throw new TelegramSecurityError(
                    `Invalid <tg-emoji> emoji-id: "${emojiId}". Must contain digits only.`,
                    { scope: 'Telegram Rich', tagPath, actual: emojiId },
                );
            }
        }

        if (tag === 'pre' || tag === 'code') {
            try {
                if (props.language !== undefined) {
                    validateCodeLanguage(props.language);
                }
                const cls = (props.class ?? props.className) as string | undefined;
                if (typeof cls === 'string' && cls.startsWith('language-')) {
                    validateCodeLanguage(cls.slice('language-'.length));
                }
            } catch (err) {
                if (err instanceof TelegramSecurityError) {
                    throw new TelegramSecurityError(err.rawMessage, {
                        scope: 'Telegram Rich',
                        tagPath,
                        actual: err.actual,
                    });
                }
                throw err;
            }
        }

        if (tag === 'tg-map') {
            const lat = Number(props.lat);
            const long = Number(props.long);
            if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
                throw new RichValidationError(
                    `Invalid <Map> latitude: ${props.lat} (must be -90..90).`,
                    { tagPath },
                );
            }
            if (!Number.isFinite(long) || long < -180 || long > 180) {
                throw new RichValidationError(
                    `Invalid <Map> longitude: ${props.long} (must be -180..180).`,
                    { tagPath },
                );
            }
            if (props.zoom !== undefined) {
                const zoom = Number(props.zoom);
                if (!Number.isInteger(zoom) || zoom < 0 || zoom > 24) {
                    throw new RichValidationError(
                        `Invalid <Map> zoom: ${props.zoom} (must be an integer 0..24).`,
                        { tagPath },
                    );
                }
            }
            const width = props.width !== undefined ? Number(props.width) : undefined;
            const height = props.height !== undefined ? Number(props.height) : undefined;
            if (width !== undefined && (!Number.isInteger(width) || width < 0 || width > 10000)) {
                throw new RichValidationError(
                    `Invalid <Map> width: ${props.width} (must be an integer 0..10000).`,
                    { tagPath },
                );
            }
            if (
                height !== undefined &&
                (!Number.isInteger(height) || height < 0 || height > 10000)
            ) {
                throw new RichValidationError(
                    `Invalid <Map> height: ${props.height} (must be an integer 0..10000).`,
                    { tagPath },
                );
            }
            if (width !== undefined && height !== undefined) {
                if (width + height > 10000) {
                    throw new RichValidationError(
                        `Invalid <Map> dimensions: width (${width}) + height (${height}) must not exceed 10000.`,
                        { tagPath },
                    );
                }
                if (Math.max(width, height) > 20 * Math.min(width, height)) {
                    throw new RichValidationError(
                        `Invalid <Map> aspect ratio: width/height ratio (${width}x${height}) must be at most 20.`,
                        { tagPath },
                    );
                }
            }
        }

        const nextInsideLink = insideLink || tag === 'a' || tag === 'tg-reference';
        const nextInsideCollage = insideCollage || tag === 'tg-collage' || tag === 'tg-slideshow';

        if ('children' in props && props.children !== undefined) {
            walk(
                props.children as ResolvedNode,
                tag,
                tagPath,
                nextDepth,
                nextInsideLink,
                nextInsideCollage,
            );
        }
        if (tag === 'table' && props.caption !== undefined) {
            walk(
                props.caption as ResolvedNode,
                'caption',
                `${tagPath} > caption`,
                nextDepth + 1,
                nextInsideLink,
                nextInsideCollage,
            );
        }
        if (tag === 'tg-map' && props.caption !== undefined) {
            walk(
                props.caption as ResolvedNode,
                'figcaption',
                `${tagPath} > figcaption`,
                nextDepth + 1,
                nextInsideLink,
                nextInsideCollage,
            );
        }
        if (tag === 'details' && props.summary !== undefined) {
            walk(
                props.summary as ResolvedNode,
                'summary',
                `${tagPath} > summary`,
                nextDepth + 1,
                nextInsideLink,
                nextInsideCollage,
            );
        }
    };

    walk(node, null, '', 0, false, false);
};
