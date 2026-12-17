/**
 * @fileoverview UTF-16-safe message chunking and HTML chunk serialization for Telegram Bot API
 * @module @teleframe/view/native/chunking
 */

import { compileToEntities, type MessageEntity, type RenderResult } from './entities/index.ts';
import { escapeAttr, escapeHtml, TelegramValidationError } from './sanitizer/index.ts';
import type { NativeRenderable } from './tags/base.ts';
import { TELEGRAM_LIMITS } from './validation/limits.ts';

/**
 * Options controlling message splitting in `splitRenderedMessage()`, `renderChunks()`, and `renderHtmlChunks()`.
 */
export interface ChunkOptions {
    /**
     * Maximum UTF-16 code units per chunk.
     * Defaults to `4096` for `'message'` or `1024` for `'caption'`.
     */
    maxLength?: number;
    /**
     * Target Telegram payload type determining default `maxLength` and empty-text handling.
     */
    target?: 'message' | 'caption';
    /**
     * Whether to prefer breaking on paragraph (`\n\n`), line (`\n`), or space (`' '`) boundaries
     * within the second half of each chunk window (default: `true`).
     */
    preferBoundaries?: boolean;
}

const isSurrogateBoundary = (text: string, pos: number): boolean => {
    if (pos <= 0 || pos >= text.length) return false;
    const prev = text.charCodeAt(pos - 1);
    const curr = text.charCodeAt(pos);
    return prev >= 0xd800 && prev <= 0xdbff && curr >= 0xdc00 && curr <= 0xdfff;
};

const isAtomicEntity = (entity: MessageEntity): boolean =>
    entity.type === 'custom_emoji' || entity.type === 'date_time';

const isInsideAtomic = (pos: number, atomicEntities: readonly MessageEntity[]): boolean => {
    for (let i = 0; i < atomicEntities.length; i++) {
        const e = atomicEntities[i]!;
        if (e.offset < pos && e.offset + e.length > pos) {
            return true;
        }
    }
    return false;
};

const findBoundary = (
    text: string,
    start: number,
    minBoundary: number,
    cutEnd: number,
    separator: string,
    atomicEntities: readonly MessageEntity[],
): number => {
    let idx = text.lastIndexOf(separator, cutEnd - separator.length);
    while (idx >= minBoundary) {
        const candidate = idx + separator.length;
        if (
            candidate > start &&
            candidate <= cutEnd &&
            !isSurrogateBoundary(text, candidate) &&
            !isInsideAtomic(candidate, atomicEntities)
        ) {
            return candidate;
        }
        idx = idx > 0 ? text.lastIndexOf(separator, idx - 1) : -1;
    }
    return -1;
};

const sliceEntity = (
    entity: MessageEntity,
    start: number,
    cutEnd: number,
): MessageEntity | undefined => {
    const clippedStart = Math.max(entity.offset, start) - start;
    const clippedEnd = Math.min(entity.offset + entity.length, cutEnd) - start;
    const clippedLength = clippedEnd - clippedStart;
    if (clippedLength <= 0) return undefined;

    switch (entity.type) {
        case 'pre': {
            const out: MessageEntity = {
                type: 'pre',
                offset: clippedStart,
                length: clippedLength,
            };
            if (entity.language !== undefined) {
                (out as { language?: string }).language = entity.language;
            }
            return out;
        }
        case 'text_link':
            return {
                type: 'text_link',
                offset: clippedStart,
                length: clippedLength,
                url: entity.url,
            };
        case 'text_mention':
            return {
                type: 'text_mention',
                offset: clippedStart,
                length: clippedLength,
                user: { ...entity.user },
            };
        case 'custom_emoji':
            return {
                type: 'custom_emoji',
                offset: clippedStart,
                length: clippedLength,
                custom_emoji_id: entity.custom_emoji_id,
            };
        case 'date_time':
            return {
                type: 'date_time',
                offset: clippedStart,
                length: clippedLength,
                unix_time: entity.unix_time,
                date_time_format: entity.date_time_format,
            };
        default:
            return {
                type: entity.type,
                offset: clippedStart,
                length: clippedLength,
            };
    }
};

const getEntityTags = (entity: MessageEntity): [string, string] | undefined => {
    switch (entity.type) {
        case 'bold':
            return ['<b>', '</b>'];
        case 'italic':
            return ['<i>', '</i>'];
        case 'underline':
            return ['<u>', '</u>'];
        case 'strikethrough':
            return ['<s>', '</s>'];
        case 'spoiler':
            return ['<tg-spoiler>', '</tg-spoiler>'];
        case 'blockquote':
            return ['<blockquote>', '</blockquote>'];
        case 'expandable_blockquote':
            return ['<blockquote expandable>', '</blockquote>'];
        case 'code':
            return ['<code>', '</code>'];
        case 'pre':
            return entity.language
                ? [`<pre><code class="language-${escapeAttr(entity.language)}">`, '</code></pre>']
                : ['<pre>', '</pre>'];
        case 'text_link':
            return [`<a href="${escapeAttr(entity.url)}">`, '</a>'];
        case 'text_mention':
            return [`<a href="tg://user?id=${entity.user.id}">`, '</a>'];
        case 'custom_emoji':
            return [`<tg-emoji emoji-id="${escapeAttr(entity.custom_emoji_id)}">`, '</tg-emoji>'];
        case 'date_time': {
            const formatAttr = entity.date_time_format
                ? ` format="${escapeAttr(entity.date_time_format)}"`
                : '';
            return [`<tg-time unix="${entity.unix_time}"${formatAttr}>`, '</tg-time>'];
        }
        default:
            return undefined;
    }
};

const entitiesToHtml = (chunk: RenderResult): string => {
    const { text, entities } = chunk;
    if (entities.length === 0) {
        return escapeHtml(text);
    }

    let ordered = entities;
    for (let i = 1; i < entities.length; i++) {
        const prev = entities[i - 1]!;
        const curr = entities[i]!;
        if (
            curr.offset < prev.offset ||
            (curr.offset === prev.offset && curr.length > prev.length)
        ) {
            ordered = entities.slice().sort((a, b) => a.offset - b.offset || b.length - a.length);
            break;
        }
    }

    const stack: Array<{ end: number; closeTag: string }> = [];
    let out = '';
    let cursor = 0;

    for (let i = 0; i < ordered.length; i++) {
        const entity = ordered[i]!;
        const start = entity.offset;
        const end = start + entity.length;
        if (end <= start || start >= text.length) continue;

        while (stack.length > 0 && stack[stack.length - 1]!.end <= start) {
            const closing = stack.pop()!;
            if (closing.end > cursor) {
                out += escapeHtml(text.slice(cursor, closing.end));
                cursor = closing.end;
            }
            out += closing.closeTag;
        }

        if (start > cursor) {
            out += escapeHtml(text.slice(cursor, start));
            cursor = start;
        }

        const tags = getEntityTags(entity);
        if (!tags) continue;

        out += tags[0];
        stack.push({ end: Math.min(end, text.length), closeTag: tags[1] });
    }

    while (stack.length > 0) {
        const closing = stack.pop()!;
        if (closing.end > cursor) {
            out += escapeHtml(text.slice(cursor, closing.end));
            cursor = closing.end;
        }
        out += closing.closeTag;
    }

    if (cursor < text.length) {
        out += escapeHtml(text.slice(cursor));
    }

    return out;
};

/**
 * Splits a compiled `RenderResult` into Telegram-safe chunks respecting UTF-16 surrogate pairs,
 * atomic entities (`custom_emoji`, `date_time`), and natural text boundaries.
 *
 * @throws {TelegramValidationError} if `options.maxLength` is not a positive safe integer
 */
export const splitRenderedMessage = (
    rendered: RenderResult,
    options?: ChunkOptions,
): RenderResult[] => {
    const defaultMax =
        options?.target === 'caption'
            ? TELEGRAM_LIMITS.CAPTION_MAX_LENGTH
            : TELEGRAM_LIMITS.MESSAGE_MAX_LENGTH;
    const maxLength = options?.maxLength ?? defaultMax;

    if (!Number.isSafeInteger(maxLength) || maxLength < 1) {
        throw new TelegramValidationError(
            `Chunk maxLength must be a positive safe integer (received ${String(maxLength)}).`,
            { actual: String(maxLength), limit: 1 },
        );
    }

    const { text, entities } = rendered;

    if (text.length === 0) {
        return options?.target === 'caption' ? [rendered] : [];
    }

    if (text.length <= maxLength) {
        return [rendered];
    }

    const preferBoundaries = options?.preferBoundaries !== false;
    const atomicEntities = entities.filter(isAtomicEntity);
    const chunks: RenderResult[] = [];
    let start = 0;

    while (start < text.length) {
        let cutEnd = Math.min(start + maxLength, text.length);

        if (cutEnd < text.length) {
            if (isSurrogateBoundary(text, cutEnd)) {
                cutEnd--;
            }

            let adjusted = true;
            while (adjusted) {
                adjusted = false;
                for (let i = 0; i < atomicEntities.length; i++) {
                    const e = atomicEntities[i]!;
                    if (e.offset < cutEnd && e.offset + e.length > cutEnd && e.offset > start) {
                        cutEnd = e.offset;
                        adjusted = true;
                    }
                }
            }

            if (preferBoundaries && cutEnd < text.length) {
                const minBoundary = start + Math.floor(maxLength * 0.5);
                let boundary = findBoundary(
                    text,
                    start,
                    minBoundary,
                    cutEnd,
                    '\n\n',
                    atomicEntities,
                );
                if (boundary === -1) {
                    boundary = findBoundary(text, start, minBoundary, cutEnd, '\n', atomicEntities);
                }
                if (boundary === -1) {
                    boundary = findBoundary(text, start, minBoundary, cutEnd, ' ', atomicEntities);
                }
                if (boundary !== -1) {
                    cutEnd = boundary;
                }
            }

            if (cutEnd <= start) {
                cutEnd = Math.min(start + maxLength, text.length);
                if (isSurrogateBoundary(text, cutEnd) && cutEnd < text.length) {
                    cutEnd += 1;
                }
            }
        }

        const chunkText = text.slice(start, cutEnd);
        const chunkEntities: MessageEntity[] = [];

        for (let i = 0; i < entities.length; i++) {
            const e = entities[i]!;
            if (e.offset >= cutEnd) break;
            if (e.offset + e.length <= start) continue;
            const sliced = sliceEntity(e, start, cutEnd);
            if (sliced !== undefined) {
                chunkEntities.push(sliced);
            }
        }

        chunks.push({ text: chunkText, entities: chunkEntities });
        start = cutEnd;
    }

    return chunks;
};

/**
 * Compiles a native JSX tree and splits the resulting `{ text, entities }` into Telegram-safe chunks.
 */
export const renderChunks = (node: NativeRenderable, options?: ChunkOptions): RenderResult[] =>
    splitRenderedMessage(compileToEntities(node), options);

/**
 * Compiles a native JSX tree into Telegram-safe chunks serialized as valid escaped Telegram HTML strings.
 */
export const renderHtmlChunks = (node: NativeRenderable, options?: ChunkOptions): string[] =>
    renderChunks(node, options).map(entitiesToHtml);
