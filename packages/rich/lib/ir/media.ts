/**
 * @fileoverview Media registration and element compilation for Rich IR
 * @module @teleframe/view/rich/ir/media
 */

import {
    escapeAttr,
    isProhibitedUrlScheme,
    type TeleframeElement,
    TelegramSecurityError,
} from '@core';
import { RichValidationError } from '../errors.ts';
import type {
    InputRichBlockMedia,
    InputRichMessageMedia,
    RichBlockCaption,
    RichMediaType,
} from '../types/index.ts';
import { MEDIA_TAG_TO_MEDIA_TYPE } from './shared.ts';

export interface MediaRegistry {
    media: InputRichMessageMedia[];
    registerMedia: (
        mediaType: RichMediaType,
        props: Record<string, unknown>,
        tag: string,
    ) => { urlRef: string; htmlAttr: string };
    getUrlMediaCount: () => number;
}

export const createMediaRegistry = (): MediaRegistry => {
    const media: InputRichMessageMedia[] = [];
    const mediaIndexMap = new Map<string, number>();
    let urlMediaCount = 0;

    const registerMedia = (
        mediaType: RichMediaType,
        props: Record<string, unknown>,
        tag: string,
    ): { urlRef: string; htmlAttr: string } => {
        if ('attach' in props && props.attach !== undefined) {
            throw new RichValidationError(
                `<${tag}> prop "attach" is not supported yet; use "url" or "fileId".`,
                { tagPath: tag },
            );
        }

        const url = props.url as string | undefined;
        const fileId = props.fileId as string | undefined;

        if (url !== undefined && fileId !== undefined) {
            throw new RichValidationError(`<${tag}> accepts either "url" or "fileId", not both.`, {
                tagPath: tag,
            });
        }

        if (url !== undefined) {
            const rawStr = String(url);
            const trimmed = rawStr.trim();
            if (/^attach:\/\//i.test(trimmed)) {
                throw new RichValidationError(
                    `<${tag}> scheme "attach://" is not supported yet; use http/https "url" or "fileId".`,
                    { tagPath: tag },
                );
            }
            if (isProhibitedUrlScheme(rawStr) || isProhibitedUrlScheme(trimmed)) {
                throw new TelegramSecurityError(
                    `Prohibited URL scheme in <${tag}>: "${trimmed}".`,
                    { scope: 'Telegram Rich', tagPath: tag, actual: trimmed },
                );
            }
            let parsed: URL;
            try {
                parsed = new URL(trimmed);
            } catch {
                throw new RichValidationError(`Invalid media URL in <${tag}>: "${url}".`, {
                    tagPath: tag,
                });
            }
            if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
                throw new RichValidationError(
                    `<${tag}> media URL must use http: or https: scheme: "${url}".`,
                    { tagPath: tag },
                );
            }
            urlMediaCount += 1;
            return { urlRef: trimmed, htmlAttr: `src="${escapeAttr(trimmed)}"` };
        }

        if (fileId !== undefined && String(fileId).trim() !== '') {
            const idStr = String(fileId).trim();
            const key = `${mediaType}:${idStr}`;
            let idx = mediaIndexMap.get(key);
            if (idx === undefined) {
                idx = media.length;
                mediaIndexMap.set(key, idx);
                const id = `m_${idx}`;
                const mediaObj =
                    mediaType === 'voice'
                        ? { type: 'voice_note' as const, media: idStr }
                        : { type: mediaType, media: idStr };
                media.push({ id, media: mediaObj });
            }
            const uriType =
                mediaType === 'voice' ? 'audio' : mediaType === 'animation' ? 'video' : mediaType;
            const tgUri = `tg://${uriType}?id=m_${idx}`;
            return { urlRef: idStr, htmlAttr: `src="${escapeAttr(tgUri)}"` };
        }

        throw new RichValidationError(`<${tag}> requires either "url" or "fileId".`, {
            tagPath: tag,
        });
    };

    return {
        media,
        registerMedia,
        getUrlMediaCount: () => urlMediaCount,
    };
};

export const buildMediaElement = (
    registry: MediaRegistry,
    el: TeleframeElement,
    captionObj?: RichBlockCaption,
    captionHtml?: string,
): { block: InputRichBlockMedia; html: string } => {
    const tag = (el.type as string).toLowerCase();
    const props = el.props ?? {};
    const mediaType = MEDIA_TAG_TO_MEDIA_TYPE[tag]!;
    const { urlRef, htmlAttr } = registry.registerMedia(mediaType, props, tag);
    const spoiler = Boolean(props.spoiler ?? props['tg-spoiler']);
    const captionProp = captionObj ? { caption: captionObj } : {};

    let block: InputRichBlockMedia;
    switch (mediaType) {
        case 'photo':
            block = {
                type: 'photo',
                photo: { type: 'photo', media: urlRef, ...(spoiler ? { has_spoiler: true } : {}) },
                ...captionProp,
            };
            break;
        case 'video':
            block = {
                type: 'video',
                video: { type: 'video', media: urlRef, ...(spoiler ? { has_spoiler: true } : {}) },
                ...captionProp,
            };
            break;
        case 'audio':
            block = { type: 'audio', audio: { type: 'audio', media: urlRef }, ...captionProp };
            break;
        case 'document':
            block = {
                type: 'document',
                document: { type: 'document', media: urlRef },
                ...captionProp,
            };
            break;
        case 'voice':
            block = {
                type: 'voice_note',
                voice_note: { type: 'voice_note', media: urlRef },
                ...captionProp,
            };
            break;
        case 'animation':
            block = {
                type: 'animation',
                animation: {
                    type: 'animation',
                    media: urlRef,
                    ...(spoiler ? { has_spoiler: true } : {}),
                },
                ...captionProp,
            };
            break;
    }

    const spoilerAttr = spoiler ? ' tg-spoiler' : '';
    const mediaHtml = `<${tag} ${htmlAttr}${spoilerAttr}>`;
    if (captionHtml !== undefined) {
        return {
            block,
            html: `<figure>${mediaHtml}<figcaption>${captionHtml}</figcaption></figure>`,
        };
    }
    return { block, html: mediaHtml };
};
