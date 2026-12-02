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

export const buildMapBlock = (
    mapProps: Record<string, unknown>,
    toRichText: RichTextCompiler,
    figureCaption?: { caption?: RichBlockCaption; html: string },
): { block: InputRichBlock; html: string } => {
    if (mapProps.caption !== undefined && figureCaption !== undefined) {
        throw new RichValidationError(
            '<figure> cannot specify both <Map caption={...}> and <Figcaption>.',
            { tagPath: 'figure' },
        );
    }

    const lat = Number(mapProps.lat);
    const long = Number(mapProps.long);
    const zoom = mapProps.zoom !== undefined ? Number(mapProps.zoom) : undefined;
    const width = mapProps.width !== undefined ? Number(mapProps.width) : undefined;
    const height = mapProps.height !== undefined ? Number(mapProps.height) : undefined;

    let captionObj = figureCaption?.caption;
    let captionHtml = figureCaption !== undefined ? figureCaption.html : undefined;
    if (mapProps.caption !== undefined) {
        const capParsed = toRichText(mapProps.caption as ResolvedNode);
        captionObj = { text: capParsed.richText };
        captionHtml = capParsed.html;
    }

    const attrs = [
        `lat="${lat}"`,
        `long="${long}"`,
        ...(zoom !== undefined ? [`zoom="${zoom}"`] : []),
        ...(width !== undefined ? [`width="${width}"`] : []),
        ...(height !== undefined ? [`height="${height}"`] : []),
    ];
    const mapHtml = `<tg-map ${attrs.join(' ')}></tg-map>`;
    const html =
        captionHtml !== undefined
            ? `<figure>${mapHtml}<figcaption>${captionHtml}</figcaption></figure>`
            : mapHtml;

    return {
        block: {
            type: 'map',
            location: { latitude: lat, longitude: long },
            ...(zoom !== undefined ? { zoom } : {}),
            ...(width !== undefined ? { width } : {}),
            ...(height !== undefined ? { height } : {}),
            ...(captionObj ? { caption: captionObj } : {}),
        },
        html,
    };
};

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
        return buildMapBlock(mapEl.props ?? {}, toRichText, cap);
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
