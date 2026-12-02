/**
 * @fileoverview Figure and media group block compilation for Rich IR
 * @module @teleframe/view/rich/ir/media-groups
 */

import type { ResolvedNode, TeleframeElement } from '@core';
import { RichValidationError } from '../errors';
import type { InputRichBlock, RichBlockCaption } from '../types';
import type { RichTextCompiler } from './buttons';
import { parseCaptionElement } from './containers';
import { buildMediaElement, type MediaRegistry } from './media';
import { flattenNodes, isElement, MEDIA_TAG_TO_MEDIA_TYPE } from './shared';

export const buildFigureBlock = (
    props: Record<string, unknown>,
    registry: MediaRegistry,
    toRichText: RichTextCompiler,
): { block: InputRichBlock; html: string } => {
    const figChildren = flattenNodes(props.children as ResolvedNode);
    let mediaEl: TeleframeElement | undefined;
    let mapEl: TeleframeElement | undefined;
    let captionEl: TeleframeElement | undefined;
    for (const fc of figChildren) {
        if (typeof fc === 'string' && !fc.trim()) continue;
        if (isElement(fc) && typeof fc.type === 'string') {
            const ft = fc.type.toLowerCase();
            if (ft in MEDIA_TAG_TO_MEDIA_TYPE) mediaEl = fc;
            else if (ft === 'tg-map') mapEl = fc;
            else if (ft === 'figcaption') captionEl = fc;
        }
    }
    if (!mediaEl && !mapEl) {
        throw new RichValidationError('<figure> must contain a media or map element.', {
            tagPath: 'figure',
        });
    }
    const cap = captionEl ? parseCaptionElement(captionEl, toRichText) : undefined;
    if (mapEl) {
        const lat = Number(mapEl.props?.lat);
        const long = Number(mapEl.props?.long);
        const zoom = mapEl.props?.zoom !== undefined ? Number(mapEl.props.zoom) : undefined;
        const zoomAttr = zoom !== undefined ? ` zoom="${zoom}"` : '';
        const capHtml = cap !== undefined ? `<figcaption>${cap.html}</figcaption>` : '';
        return {
            block: {
                type: 'map',
                location: { latitude: lat, longitude: long },
                ...(zoom !== undefined ? { zoom } : {}),
                ...(cap?.caption ? { caption: cap.caption } : {}),
            },
            html: `<figure><tg-map lat="${lat}" long="${long}"${zoomAttr}></tg-map>${capHtml}</figure>`,
        };
    }
    return buildMediaElement(registry, mediaEl!, cap?.caption, cap?.html);
};

export const buildMediaGroupBlock = (
    tag: 'tg-collage' | 'tg-slideshow',
    props: Record<string, unknown>,
    registry: MediaRegistry,
    toRichText: RichTextCompiler,
): { block: InputRichBlock; html: string } => {
    const groupChildren = flattenNodes(props.children as ResolvedNode);
    const mediaBlocks: InputRichBlock[] = [];
    const itemHtmls: string[] = [];
    let groupCaption: RichBlockCaption | undefined;
    for (const gc of groupChildren) {
        if (typeof gc === 'string' && !gc.trim()) continue;
        if (!isElement(gc) || typeof gc.type !== 'string') continue;
        const gt = gc.type.toLowerCase();
        if (gt === 'figcaption') {
            const cap = parseCaptionElement(gc, toRichText);
            groupCaption = cap.caption;
            itemHtmls.push(`<figcaption>${cap.html}</figcaption>`);
        } else if (gt === 'figure') {
            const figKids = flattenNodes(gc.props?.children as ResolvedNode);
            let mEl: TeleframeElement | undefined;
            let cEl: TeleframeElement | undefined;
            for (const fk of figKids) {
                if (isElement(fk) && typeof fk.type === 'string') {
                    if (fk.type.toLowerCase() in MEDIA_TAG_TO_MEDIA_TYPE) mEl = fk;
                    else if (fk.type.toLowerCase() === 'figcaption') cEl = fk;
                }
            }
            if (mEl) {
                const cap = cEl ? parseCaptionElement(cEl, toRichText) : undefined;
                const built = buildMediaElement(registry, mEl, cap?.caption, cap?.html);
                mediaBlocks.push(built.block);
                itemHtmls.push(built.html);
            }
        } else if (gt in MEDIA_TAG_TO_MEDIA_TYPE) {
            const built = buildMediaElement(registry, gc);
            mediaBlocks.push(built.block);
            itemHtmls.push(built.html);
        }
    }
    return {
        block: {
            type: tag === 'tg-collage' ? 'collage' : 'slideshow',
            blocks: mediaBlocks,
            ...(groupCaption ? { caption: groupCaption } : {}),
        },
        html: `<${tag}>${itemHtmls.join('')}</${tag}>`,
    };
};
