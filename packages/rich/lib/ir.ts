/**
 * @fileoverview Single-pass Rich IR builder for @teleframe/view/rich
 * @module @teleframe/view/rich/ir
 */

import {
    escapeAttr,
    escapeHtml,
    normalizeInteger,
    normalizeTimestamp,
    RAW_HTML_TYPE,
    resolveTree,
    type ResolvedNode,
    type TeleframeElement,
} from '@core';
import { RichValidationError } from './errors';
import type {
    InputRichBlock,
    InputRichBlockList,
    InputRichBlockListItem,
    InputRichBlockMedia,
    InputRichMessageMedia,
    RichBlockCaption,
    RichBlockTableCell,
    RichButtonType,
    RichMediaType,
    RichMessageButton,
    RichRenderOptions,
    RichText,
    RichTextNode,
} from './types';
import {
    assertBlockLimit,
    assertMediaLimit,
    assertUtf8ByteLimit,
    countBlockStats,
    countTotalMedia,
    validateRichTree,
    validateTableBlock,
} from './validation';

export interface RichIR {
    blocks: InputRichBlock[];
    htmlFragments: string[];
    media: InputRichMessageMedia[];
    hasRawHtml: boolean;
    draft: boolean;
    isRtl?: boolean;
    skipEntityDetection?: boolean;
}

const isElement = (node: unknown): node is TeleframeElement =>
    typeof node === 'object' && node !== null && 'type' in (node as Record<string, unknown>);

const MEDIA_TAG_TO_MEDIA_TYPE: Record<string, RichMediaType> = {
    img: 'photo',
    video: 'video',
    audio: 'audio',
    'tg-voice': 'voice',
    'tg-animation': 'animation',
    'tg-document': 'document',
};

export const buildRichIR = (node: unknown, options?: RichRenderOptions): RichIR => {
    const draft = options?.draft === true;
    const resolved = resolveTree(node, { propKeys: ['summary', 'caption'] });
    validateRichTree(resolved, { draft });

    const media: InputRichMessageMedia[] = [];
    const mediaIndexMap = new Map<string, number>();
    let urlMediaCount = 0;
    let hasRawHtml = false;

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
            const trimmed = String(url).trim();
            if (/^attach:\/\//i.test(trimmed)) {
                throw new RichValidationError(
                    `<${tag}> scheme "attach://" is not supported yet; use http/https "url" or "fileId".`,
                    { tagPath: tag },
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

    const buildRichTextNodes = (
        input: ResolvedNode,
        nodesOut: RichTextNode[],
        htmlOut: { html: string },
    ): void => {
        if (input === null || input === undefined || typeof input === 'boolean') {
            return;
        }
        if (typeof input === 'string' || typeof input === 'number') {
            const s = String(input);
            if (s.length > 0) {
                nodesOut.push(s);
                htmlOut.html += escapeHtml(s);
            }
            return;
        }
        if (Array.isArray(input)) {
            for (const item of input) {
                buildRichTextNodes(item, nodesOut, htmlOut);
            }
            return;
        }
        if (!isElement(input)) return;

        if (input.type === RAW_HTML_TYPE) {
            hasRawHtml = true;
            const raw = String(input.props?.html ?? '');
            htmlOut.html += raw;
            const stripped = raw.replace(/<[^>]*>/g, '');
            if (stripped.length > 0) nodesOut.push(stripped);
            return;
        }

        if (typeof input.type !== 'string') return;
        const tag = input.type.toLowerCase();
        const props = input.props ?? {};

        if (tag === 'br') {
            const count = normalizeInteger(props.count ?? props.lines, 1, 1, 100);
            const nl = '\n'.repeat(count);
            nodesOut.push(nl);
            htmlOut.html += props.as === 'br' ? '<br>'.repeat(count) : nl;
            return;
        }

        if (tag === 'span') {
            const isSpoiler = props.class === 'tg-spoiler' || props.className === 'tg-spoiler';
            const innerNodes: RichTextNode[] = [];
            const innerHtml = { html: '' };
            buildRichTextNodes(props.children as ResolvedNode, innerNodes, innerHtml);
            const innerRt = normalizeRichText(innerNodes);
            if (isSpoiler) {
                if (innerRt !== '') nodesOut.push({ type: 'spoiler', text: innerRt });
                htmlOut.html += `<span class="tg-spoiler">${innerHtml.html}</span>`;
            } else {
                nodesOut.push(...innerNodes);
                htmlOut.html += innerHtml.html;
            }
            return;
        }

        if (tag === 'a') {
            const href = (props.href ?? props.url) as string | undefined;
            const innerNodes: RichTextNode[] = [];
            const innerHtml = { html: '' };
            buildRichTextNodes(props.children as ResolvedNode, innerNodes, innerHtml);
            const innerRt = normalizeRichText(innerNodes);
            if (href !== undefined) {
                if (innerRt !== '') {
                    if (href.startsWith('#')) {
                        const anchorName = href.slice(1);
                        nodesOut.push({
                            type: 'anchor_link',
                            text: innerRt,
                            anchor_name: anchorName,
                        });
                    } else if (href.startsWith('mailto:')) {
                        nodesOut.push({ type: 'email_address', text: innerRt });
                    } else if (href.startsWith('tel:')) {
                        nodesOut.push({ type: 'phone_number', text: innerRt });
                    } else if (href.startsWith('tg://user?id=')) {
                        const userId = Number(href.slice('tg://user?id='.length));
                        nodesOut.push({
                            type: 'text_mention',
                            text: innerRt,
                            user: { id: userId },
                        });
                    } else {
                        nodesOut.push({ type: 'url', text: innerRt, url: href });
                    }
                }
                htmlOut.html += `<a href="${escapeAttr(href)}">${innerHtml.html}</a>`;
            }
            return;
        }

        if (tag === 'tg-emoji') {
            const emojiId = String(props['emoji-id'] ?? '');
            const innerNodes: RichTextNode[] = [];
            const innerHtml = { html: '' };
            buildRichTextNodes(props.children as ResolvedNode, innerNodes, innerHtml);
            const altText = extractPlainText(innerNodes) || '👍';
            nodesOut.push({
                type: 'custom_emoji',
                custom_emoji_id: emojiId,
                alternative_text: altText,
            });
            htmlOut.html += `<tg-emoji emoji-id="${escapeAttr(emojiId)}">${innerHtml.html}</tg-emoji>`;
            return;
        }

        if (tag === 'tg-time') {
            const unix = normalizeTimestamp(props.unix);
            const format = props.format ? String(props.format) : '';
            const innerNodes: RichTextNode[] = [];
            const innerHtml = { html: '' };
            buildRichTextNodes(props.children as ResolvedNode, innerNodes, innerHtml);
            const innerRt = normalizeRichText(innerNodes);
            if (innerRt !== '') {
                nodesOut.push({
                    type: 'date_time',
                    text: innerRt,
                    unix_time: unix,
                    date_time_format: format,
                });
            }
            const fmtAttr = format ? ` format="${escapeAttr(format)}"` : '';
            htmlOut.html += `<tg-time unix="${unix}"${fmtAttr}>${innerHtml.html}</tg-time>`;
            return;
        }

        if (tag === 'tg-reference') {
            const name = String(props.name ?? '');
            const innerNodes: RichTextNode[] = [];
            const innerHtml = { html: '' };
            buildRichTextNodes(props.children as ResolvedNode, innerNodes, innerHtml);
            const innerRt = normalizeRichText(innerNodes);
            if (innerRt !== '') {
                nodesOut.push({ type: 'reference', text: innerRt, name });
            }
            htmlOut.html += `<tg-reference name="${escapeAttr(name)}">${innerHtml.html}</tg-reference>`;
            return;
        }

        if (tag === 'tg-math') {
            const innerNodes: RichTextNode[] = [];
            const innerHtml = { html: '' };
            buildRichTextNodes(props.children as ResolvedNode, innerNodes, innerHtml);
            const expr = extractPlainText(innerNodes);
            if (expr.length > 0) {
                nodesOut.push({ type: 'mathematical_expression', expression: expr });
            }
            htmlOut.html += `<tg-math>${innerHtml.html}</tg-math>`;
            return;
        }

        if (tag === 'tg-button') {
            const built = buildButton(input);
            nodesOut.push({ type: 'button', button: built.button });
            htmlOut.html += built.html;
            return;
        }

        const innerNodes: RichTextNode[] = [];
        const innerHtml = { html: '' };
        buildRichTextNodes(props.children as ResolvedNode, innerNodes, innerHtml);
        const innerRt = normalizeRichText(innerNodes);
        htmlOut.html += `<${tag}>${innerHtml.html}</${tag}>`;

        if (innerRt === '') return;

        switch (tag) {
            case 'b':
            case 'strong':
                nodesOut.push({ type: 'bold', text: innerRt });
                break;
            case 'i':
            case 'em':
                nodesOut.push({ type: 'italic', text: innerRt });
                break;
            case 'u':
            case 'ins':
                nodesOut.push({ type: 'underline', text: innerRt });
                break;
            case 's':
            case 'strike':
            case 'del':
                nodesOut.push({ type: 'strikethrough', text: innerRt });
                break;
            case 'tg-spoiler':
                nodesOut.push({ type: 'spoiler', text: innerRt });
                break;
            case 'code':
                nodesOut.push({ type: 'code', text: innerRt });
                break;
            case 'mark':
                nodesOut.push({ type: 'marked', text: innerRt });
                break;
            case 'sub':
                nodesOut.push({ type: 'subscript', text: innerRt });
                break;
            case 'sup':
                nodesOut.push({ type: 'superscript', text: innerRt });
                break;
            default:
                nodesOut.push(...innerNodes);
                break;
        }
    };

    const extractPlainText = (nodes: RichTextNode[]): string => {
        let out = '';
        for (const n of nodes) {
            if (typeof n === 'string') out += n;
            else if (n.type === 'custom_emoji') out += n.alternative_text;
            else if (n.type === 'mathematical_expression') out += n.expression;
            else if (n.type === 'anchor') continue;
            else if (n.type === 'button')
                out += extractPlainText(
                    Array.isArray(n.button.text) ? n.button.text : [n.button.text],
                );
            else out += extractPlainText(Array.isArray(n.text) ? n.text : [n.text]);
        }
        return out;
    };

    const normalizeRichText = (nodes: RichTextNode[]): RichText => {
        const compacted: RichTextNode[] = [];
        for (const n of nodes) {
            if (typeof n === 'string') {
                if (n.length === 0) continue;
                const prev = compacted[compacted.length - 1];
                if (typeof prev === 'string') {
                    compacted[compacted.length - 1] = prev + n;
                } else {
                    compacted.push(n);
                }
            } else {
                compacted.push(n);
            }
        }
        if (compacted.length === 0) return '';
        if (compacted.length === 1 && typeof compacted[0] === 'string') return compacted[0];
        return compacted;
    };

    const toRichText = (
        input: ResolvedNode,
    ): { richText: RichText; html: string; plainText: string } => {
        const nodesOut: RichTextNode[] = [];
        const htmlOut = { html: '' };
        buildRichTextNodes(input, nodesOut, htmlOut);
        const richText = normalizeRichText(nodesOut);
        return {
            richText,
            html: htmlOut.html,
            plainText: extractPlainText(nodesOut),
        };
    };

    const flattenNodes = (input: ResolvedNode): ResolvedNode[] => {
        if (input === null || input === undefined || typeof input === 'boolean') return [];
        if (Array.isArray(input)) return input.flatMap(flattenNodes);
        return [input];
    };

    const buildList = (
        el: TeleframeElement,
        ordered: boolean,
    ): { block: InputRichBlockList; html: string } => {
        const props = el.props ?? {};
        const children = flattenNodes(props.children as ResolvedNode);
        const items: InputRichBlockListItem[] = [];
        const htmlItems: string[] = [];

        for (const child of children) {
            if (typeof child === 'string' && !child.trim()) continue;
            if (
                !isElement(child) ||
                typeof child.type !== 'string' ||
                child.type.toLowerCase() !== 'li'
            ) {
                continue;
            }
            const liProps = child.props ?? {};
            const liChildren = flattenNodes(liProps.children as ResolvedNode);
            const inlineNodes: ResolvedNode[] = [];
            const nestedLists: InputRichBlockList[] = [];
            let nestedHtml = '';

            for (const lc of liChildren) {
                if (
                    isElement(lc) &&
                    typeof lc.type === 'string' &&
                    (lc.type.toLowerCase() === 'ul' || lc.type.toLowerCase() === 'ol')
                ) {
                    const sub = buildList(lc, lc.type.toLowerCase() === 'ol');
                    nestedLists.push(sub.block);
                    nestedHtml += sub.html;
                } else {
                    inlineNodes.push(lc);
                }
            }

            const { richText, html: inlineHtml, plainText } = toRichText(inlineNodes);
            const itemBlocks: InputRichBlock[] = [];
            if (plainText.length > 0) {
                itemBlocks.push({ type: 'paragraph', text: richText });
            }
            itemBlocks.push(...nestedLists);

            const item: InputRichBlockListItem = { blocks: itemBlocks };
            if (liProps.value !== undefined) item.value = Number(liProps.value);
            if (liProps.type !== undefined) {
                item.type = String(liProps.type) as InputRichBlockListItem['type'];
            } else if (ordered && props.type !== undefined) {
                item.type = String(props.type) as InputRichBlockListItem['type'];
            }
            if (liProps.checked !== undefined) {
                item.has_checkbox = true;
                if (liProps.checked) item.is_checked = true;
            }
            items.push(item);

            const attrs: string[] = [];
            if (liProps.value !== undefined) attrs.push(`value="${escapeAttr(liProps.value)}"`);
            if (liProps.type !== undefined) attrs.push(`type="${escapeAttr(liProps.type)}"`);
            if (liProps.checked === true) attrs.push('checked');
            const attrStr = attrs.length > 0 ? ` ${attrs.join(' ')}` : '';
            htmlItems.push(`<li${attrStr}>${inlineHtml}${nestedHtml}</li>`);
        }

        const block: InputRichBlockList = {
            type: 'list',
            items,
        };

        const tag = ordered ? 'ol' : 'ul';
        const attrs: string[] = [];
        if (ordered) {
            if (props.start !== undefined) attrs.push(`start="${escapeAttr(props.start)}"`);
            if (props.type !== undefined) attrs.push(`type="${escapeAttr(props.type)}"`);
            if (props.reversed === true) attrs.push('reversed');
        }
        const attrStr = attrs.length > 0 ? ` ${attrs.join(' ')}` : '';
        return { block, html: `<${tag}${attrStr}>${htmlItems.join('')}</${tag}>` };
    };

    const buildButton = (el: TeleframeElement): { button: RichMessageButton; html: string } => {
        const props = el.props ?? {};
        const btnType = (props.type ?? 'callback_data') as RichButtonType;
        const { richText, html: labelHtml, plainText } = toRichText(props.children as ResolvedNode);
        const btnText: RichText =
            props.text !== undefined && btnType !== 'copy_text'
                ? String(props.text)
                : richText !== ''
                  ? richText
                  : '';

        const base: { text: RichText; style?: RichMessageButton['style'] } = { text: btnText };
        const attrs: string[] = [`type="${escapeAttr(btnType)}"`];

        if (props.style !== undefined) {
            base.style = props.style as RichMessageButton['style'];
            attrs.push(`style="${escapeAttr(props.style)}"`);
        }
        if (props.url !== undefined) {
            attrs.push(`url="${escapeAttr(props.url)}"`);
        }
        if (props.data !== undefined) {
            attrs.push(`data="${escapeAttr(props.data)}"`);
        }
        if (props.query !== undefined) {
            attrs.push(`query="${escapeAttr(props.query)}"`);
        }
        if (props.text !== undefined) {
            attrs.push(`text="${escapeAttr(props.text)}"`);
        }
        const forwardText = props.forwardText ?? props['forward-text'];
        if (forwardText !== undefined) {
            attrs.push(`forward-text="${escapeAttr(forwardText)}"`);
        }
        const reqWrite = props.requestWriteAccess ?? props['request-write-access'];
        if (reqWrite === true) {
            attrs.push('request-write-access');
        }
        const allowUser = props.allowUserChats ?? props['allow-user-chats'];
        if (allowUser === true) {
            attrs.push('allow-user-chats');
        }
        const allowBot = props.allowBotChats ?? props['allow-bot-chats'];
        if (allowBot === true) {
            attrs.push('allow-bot-chats');
        }
        const allowGroup = props.allowGroupChats ?? props['allow-group-chats'];
        if (allowGroup === true) {
            attrs.push('allow-group-chats');
        }
        const allowChannel = props.allowChannelChats ?? props['allow-channel-chats'];
        if (allowChannel === true) {
            attrs.push('allow-channel-chats');
        }

        let button: RichMessageButton;
        switch (btnType) {
            case 'url':
                button = { ...base, url: String(props.url ?? '') };
                break;
            case 'web_app':
                button = { ...base, web_app: { url: String(props.url ?? '') } };
                break;
            case 'login_url':
                button = {
                    ...base,
                    login_url: {
                        url: String(props.url ?? ''),
                        ...(forwardText !== undefined ? { forward_text: String(forwardText) } : {}),
                        ...(reqWrite === true ? { request_write_access: true } : {}),
                    },
                };
                break;
            case 'switch_inline_query':
                button = { ...base, switch_inline_query: String(props.query ?? '') };
                break;
            case 'switch_inline_query_current_chat':
                button = { ...base, switch_inline_query_current_chat: String(props.query ?? '') };
                break;
            case 'switch_inline_query_chosen_chat':
                button = {
                    ...base,
                    switch_inline_query_chosen_chat: {
                        ...(props.query !== undefined ? { query: String(props.query) } : {}),
                        ...(allowUser === true ? { allow_user_chats: true } : {}),
                        ...(allowBot === true ? { allow_bot_chats: true } : {}),
                        ...(allowGroup === true ? { allow_group_chats: true } : {}),
                        ...(allowChannel === true ? { allow_channel_chats: true } : {}),
                    },
                };
                break;
            case 'copy_text':
                button = {
                    ...base,
                    copy_text: { text: String(props.text ?? plainText) },
                };
                break;
            case 'disabled':
                button = { ...base, disabled: {} };
                break;
            case 'callback_data':
            default:
                button = { ...base, callback_data: String(props.data ?? '') };
                break;
        }

        const inner = labelHtml || escapeHtml(plainText);
        return { button, html: `<tg-button ${attrs.join(' ')}>${inner}</tg-button>` };
    };

    const buildMediaElement = (
        el: TeleframeElement,
        captionObj?: RichBlockCaption,
        captionHtml?: string,
    ): { block: InputRichBlockMedia; html: string } => {
        const tag = (el.type as string).toLowerCase();
        const props = el.props ?? {};
        const mediaType = MEDIA_TAG_TO_MEDIA_TYPE[tag]!;
        const { urlRef, htmlAttr } = registerMedia(mediaType, props, tag);
        const spoiler = Boolean(props.spoiler ?? props['tg-spoiler']);
        const captionProp = captionObj ? { caption: captionObj } : {};

        let block: InputRichBlockMedia;
        switch (mediaType) {
            case 'photo':
                block = {
                    type: 'photo',
                    photo: {
                        type: 'photo',
                        media: urlRef,
                        ...(spoiler ? { has_spoiler: true } : {}),
                    },
                    ...captionProp,
                };
                break;
            case 'video':
                block = {
                    type: 'video',
                    video: {
                        type: 'video',
                        media: urlRef,
                        ...(spoiler ? { has_spoiler: true } : {}),
                    },
                    ...captionProp,
                };
                break;
            case 'audio':
                block = {
                    type: 'audio',
                    audio: {
                        type: 'audio',
                        media: urlRef,
                    },
                    ...captionProp,
                };
                break;
            case 'document':
                block = {
                    type: 'document',
                    document: {
                        type: 'document',
                        media: urlRef,
                    },
                    ...captionProp,
                };
                break;
            case 'voice':
                block = {
                    type: 'voice_note',
                    voice_note: {
                        type: 'voice_note',
                        media: urlRef,
                    },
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

    const parseCaptionElement = (
        captionEl: TeleframeElement,
    ): { caption?: RichBlockCaption; html: string } => {
        const capChildren = flattenNodes(captionEl.props?.children as ResolvedNode);
        const textNodes: ResolvedNode[] = [];
        let creditRt: RichText | undefined;
        let creditHtml = '';
        for (const cc of capChildren) {
            if (isElement(cc) && typeof cc.type === 'string' && cc.type.toLowerCase() === 'cite') {
                const parsed = toRichText(cc.props?.children as ResolvedNode);
                if (parsed.plainText.length > 0) {
                    creditRt = parsed.richText;
                    creditHtml = `<cite>${parsed.html}</cite>`;
                }
            } else {
                textNodes.push(cc);
            }
        }
        const parsedText = toRichText(textNodes);
        const fullHtml = `${parsedText.html}${creditHtml}`;
        if (parsedText.plainText.length === 0 && !creditRt) {
            return { html: fullHtml };
        }
        return {
            caption: {
                text: parsedText.richText,
                ...(creditRt ? { credit: creditRt } : {}),
            },
            html: fullHtml,
        };
    };

    const compileBlocks = (
        input: ResolvedNode,
    ): { blocks: InputRichBlock[]; htmlFragments: string[] } => {
        const blocks: InputRichBlock[] = [];
        const htmlFragments: string[] = [];
        const nodes = flattenNodes(input);

        let inlineBuffer: ResolvedNode[] = [];
        const flushInlineBuffer = () => {
            if (inlineBuffer.length === 0) return;
            const { richText, html, plainText } = toRichText(inlineBuffer);
            inlineBuffer = [];
            if (plainText.trim().length === 0 && !hasRawHtml) return;
            if (plainText.length > 0) {
                blocks.push({ type: 'paragraph', text: richText });
            }
            if (html.length > 0) {
                htmlFragments.push(`<p>${html}</p>`);
            }
        };

        for (const item of nodes) {
            if (typeof item === 'string' || typeof item === 'number') {
                if (String(item).trim().length === 0 && inlineBuffer.length === 0) {
                    continue;
                }
                inlineBuffer.push(item);
                continue;
            }

            if (!isElement(item)) continue;

            if (item.type === RAW_HTML_TYPE) {
                flushInlineBuffer();
                hasRawHtml = true;
                htmlFragments.push(String(item.props?.html ?? ''));
                continue;
            }

            if (typeof item.type !== 'string') continue;
            const tag = item.type.toLowerCase();
            const props = item.props ?? {};

            if (
                tag !== 'p' &&
                !/^h[1-6]$/.test(tag) &&
                tag !== 'hr' &&
                tag !== 'footer' &&
                tag !== 'blockquote' &&
                tag !== 'aside' &&
                tag !== 'ul' &&
                tag !== 'ol' &&
                tag !== 'pre' &&
                tag !== 'figure' &&
                !(tag in MEDIA_TAG_TO_MEDIA_TYPE) &&
                tag !== 'tg-button-row' &&
                tag !== 'tg-thinking' &&
                tag !== 'table' &&
                tag !== 'details' &&
                tag !== 'tg-math-block' &&
                tag !== 'tg-collage' &&
                tag !== 'tg-slideshow' &&
                tag !== 'tg-map' &&
                !(tag === 'a' && props.name !== undefined && props.href === undefined)
            ) {
                inlineBuffer.push(item);
                continue;
            }

            flushInlineBuffer();

            if (tag === 'p') {
                const { richText, html, plainText } = toRichText(props.children as ResolvedNode);
                if (plainText.length > 0 || html.length > 0) {
                    blocks.push({ type: 'paragraph', text: richText });
                    htmlFragments.push(`<p>${html}</p>`);
                }
                continue;
            }

            if (/^h[1-6]$/.test(tag)) {
                const size = Number(tag.slice(1)) as 1 | 2 | 3 | 4 | 5 | 6;
                const { richText, html } = toRichText(props.children as ResolvedNode);
                blocks.push({ type: 'heading', size, text: richText });
                htmlFragments.push(`<${tag}>${html}</${tag}>`);
                continue;
            }

            if (tag === 'hr') {
                blocks.push({ type: 'divider' });
                htmlFragments.push('<hr>');
                continue;
            }

            if (tag === 'footer') {
                const { richText, html } = toRichText(props.children as ResolvedNode);
                blocks.push({ type: 'footer', text: richText });
                htmlFragments.push(`<footer>${html}</footer>`);
                continue;
            }

            if (tag === 'pre') {
                let language = props.language as string | undefined;
                let codeNode = props.children as ResolvedNode;
                if (
                    isElement(codeNode) &&
                    typeof codeNode.type === 'string' &&
                    codeNode.type.toLowerCase() === 'code'
                ) {
                    const cls = (codeNode.props?.class ?? codeNode.props?.className) as
                        string | undefined;
                    if (cls?.startsWith('language-')) {
                        language = cls.slice('language-'.length);
                    }
                    codeNode = codeNode.props?.children as ResolvedNode;
                }
                const { richText, plainText } = toRichText(codeNode);
                const block: InputRichBlock = language
                    ? { type: 'pre', text: richText, language }
                    : { type: 'pre', text: richText };
                blocks.push(block);
                const innerHtml = language
                    ? `<code class="language-${escapeAttr(language)}">${escapeHtml(plainText)}</code>`
                    : escapeHtml(plainText);
                htmlFragments.push(`<pre>${innerHtml}</pre>`);
                continue;
            }

            if (tag === 'blockquote' || tag === 'aside') {
                const childNodes = flattenNodes(props.children as ResolvedNode);
                const contentNodes: ResolvedNode[] = [];
                let creditRt: RichText | undefined;
                let creditPlain = '';
                for (const cn of childNodes) {
                    if (
                        isElement(cn) &&
                        typeof cn.type === 'string' &&
                        cn.type.toLowerCase() === 'cite'
                    ) {
                        const parsed = toRichText(cn.props?.children as ResolvedNode);
                        creditRt = parsed.richText;
                        creditPlain = parsed.plainText;
                    } else {
                        contentNodes.push(cn);
                    }
                }
                const creditProp = creditRt && creditPlain.length > 0 ? { credit: creditRt } : {};
                const citeHtml =
                    creditPlain.length > 0 ? `<cite>${escapeHtml(creditPlain)}</cite>` : '';

                if (tag === 'aside') {
                    const { richText, html } = toRichText(contentNodes);
                    blocks.push({
                        type: 'pullquote',
                        text: richText,
                        ...creditProp,
                    });
                    htmlFragments.push(`<aside>${html}${citeHtml}</aside>`);
                } else {
                    const inner = compileBlocks(contentNodes);
                    const expandable = Boolean(props.expandable);
                    blocks.push({
                        type: expandable ? 'expandable_blockquote' : 'blockquote',
                        blocks: inner.blocks,
                        ...creditProp,
                    });
                    const expAttr = expandable ? ' expandable' : '';
                    htmlFragments.push(
                        `<blockquote${expAttr}>${inner.htmlFragments.join('')}${citeHtml}</blockquote>`,
                    );
                }
                continue;
            }

            if (tag === 'ul' || tag === 'ol') {
                const { block, html } = buildList(item, tag === 'ol');
                blocks.push(block);
                htmlFragments.push(html);
                continue;
            }

            if (tag in MEDIA_TAG_TO_MEDIA_TYPE) {
                const res = buildMediaElement(item);
                blocks.push(res.block);
                htmlFragments.push(res.html);
                continue;
            }

            if (tag === 'figure') {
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
                const cap = captionEl ? parseCaptionElement(captionEl) : undefined;
                if (mapEl) {
                    const lat = Number(mapEl.props?.lat);
                    const long = Number(mapEl.props?.long);
                    const zoom =
                        mapEl.props?.zoom !== undefined ? Number(mapEl.props.zoom) : undefined;
                    blocks.push({
                        type: 'map',
                        location: { latitude: lat, longitude: long },
                        ...(zoom !== undefined ? { zoom } : {}),
                        ...(cap?.caption ? { caption: cap.caption } : {}),
                    });
                    const zoomAttr = zoom !== undefined ? ` zoom="${zoom}"` : '';
                    const capHtml = cap !== undefined ? `<figcaption>${cap.html}</figcaption>` : '';
                    htmlFragments.push(
                        `<figure><tg-map lat="${lat}" long="${long}"${zoomAttr}></tg-map>${capHtml}</figure>`,
                    );
                    continue;
                }
                const res = buildMediaElement(mediaEl!, cap?.caption, cap?.html);
                blocks.push(res.block);
                htmlFragments.push(res.html);
                continue;
            }

            if (tag === 'tg-button-row') {
                const rowChildren = flattenNodes(props.children as ResolvedNode);
                const rowButtons: RichMessageButton[] = [];
                const btnHtmls: string[] = [];
                for (const bc of rowChildren) {
                    if (typeof bc === 'string' && !bc.trim()) continue;
                    if (
                        isElement(bc) &&
                        typeof bc.type === 'string' &&
                        bc.type.toLowerCase() === 'tg-button'
                    ) {
                        const built = buildButton(bc);
                        rowButtons.push(built.button);
                        btnHtmls.push(built.html);
                    }
                }
                const align = props.align as 'left' | 'center' | 'right' | undefined;
                blocks.push({
                    type: 'buttons',
                    buttons: rowButtons,
                    ...(align ? { align } : {}),
                });
                const alignAttr = align ? ` align="${escapeAttr(align)}"` : '';
                htmlFragments.push(
                    `<tg-button-row${alignAttr}>${btnHtmls.join('')}</tg-button-row>`,
                );
                continue;
            }

            if (tag === 'tg-thinking') {
                const { richText, html } = toRichText(props.children as ResolvedNode);
                blocks.push({ type: 'thinking', text: richText });
                htmlFragments.push(`<tg-thinking>${html}</tg-thinking>`);
                continue;
            }

            if (tag === 'table') {
                const tableChildren = flattenNodes(props.children as ResolvedNode);
                const captionEls: TeleframeElement[] = [];
                const rowEls: TeleframeElement[] = [];
                for (const tc of tableChildren) {
                    if (typeof tc === 'string' && !tc.trim()) continue;
                    if (isElement(tc) && typeof tc.type === 'string') {
                        const tt = tc.type.toLowerCase();
                        if (tt === 'caption') captionEls.push(tc);
                        else if (tt === 'tr') rowEls.push(tc);
                    }
                }
                if (captionEls.length > 1) {
                    throw new RichValidationError('<table> may contain at most one <caption>.', {
                        tagPath: 'table',
                    });
                }
                if (props.caption !== undefined && captionEls.length > 0) {
                    throw new RichValidationError(
                        '<table> cannot specify both "caption" prop and <Caption> child.',
                        { tagPath: 'table' },
                    );
                }
                const capSource =
                    props.caption !== undefined
                        ? (props.caption as ResolvedNode)
                        : captionEls[0]
                          ? (captionEls[0].props?.children as ResolvedNode)
                          : undefined;
                const capParsed = capSource !== undefined ? toRichText(capSource) : undefined;

                const cells: RichBlockTableCell[][] = [];
                const trHtmls: string[] = [];
                for (const rowEl of rowEls) {
                    const cellNodes = flattenNodes(rowEl.props?.children as ResolvedNode);
                    const rowCells: RichBlockTableCell[] = [];
                    const cellHtmls: string[] = [];
                    for (const cn of cellNodes) {
                        if (typeof cn === 'string' && !cn.trim()) continue;
                        if (
                            isElement(cn) &&
                            typeof cn.type === 'string' &&
                            (cn.type.toLowerCase() === 'th' || cn.type.toLowerCase() === 'td')
                        ) {
                            const cTag = cn.type.toLowerCase();
                            const cProps = cn.props ?? {};
                            const {
                                richText,
                                html: cHtml,
                                plainText,
                            } = toRichText(cProps.children as ResolvedNode);
                            const cell: RichBlockTableCell = {
                                align: (cProps.align as RichBlockTableCell['align']) ?? 'left',
                                valign: (cProps.valign as RichBlockTableCell['valign']) ?? 'middle',
                                ...(plainText.length > 0 ? { text: richText } : {}),
                                ...(cTag === 'th' ? { is_header: true as const } : {}),
                            };
                            const cAttrs: string[] = [];
                            if (cProps.colspan !== undefined) {
                                cell.colspan = Number(cProps.colspan);
                                cAttrs.push(`colspan="${escapeAttr(cProps.colspan)}"`);
                            }
                            if (cProps.rowspan !== undefined) {
                                cell.rowspan = Number(cProps.rowspan);
                                cAttrs.push(`rowspan="${escapeAttr(cProps.rowspan)}"`);
                            }
                            if (cProps.align !== undefined) {
                                cAttrs.push(`align="${escapeAttr(cProps.align)}"`);
                            }
                            if (cProps.valign !== undefined) {
                                cAttrs.push(`valign="${escapeAttr(cProps.valign)}"`);
                            }
                            const cAttrStr = cAttrs.length > 0 ? ` ${cAttrs.join(' ')}` : '';
                            rowCells.push(cell);
                            cellHtmls.push(`<${cTag}${cAttrStr}>${cHtml}</${cTag}>`);
                        }
                    }
                    cells.push(rowCells);
                    trHtmls.push(`<tr>${cellHtmls.join('')}</tr>`);
                }

                const tableBlock: InputRichBlock = {
                    type: 'table',
                    cells,
                    ...(capParsed ? { caption: capParsed.richText } : {}),
                    ...(props.bordered ? { is_bordered: true as const } : {}),
                    ...(props.striped ? { is_striped: true as const } : {}),
                    ...(props.compact ? { is_compact: true as const } : {}),
                };
                validateTableBlock(tableBlock, blocks.length);
                blocks.push(tableBlock);

                const tAttrs: string[] = [];
                if (props.bordered) tAttrs.push('bordered');
                if (props.striped) tAttrs.push('striped');
                if (props.compact) tAttrs.push('compact');
                const tAttrStr = tAttrs.length > 0 ? ` ${tAttrs.join(' ')}` : '';
                const capHtml = capParsed ? `<caption>${capParsed.html}</caption>` : '';
                htmlFragments.push(`<table${tAttrStr}>${capHtml}${trHtmls.join('')}</table>`);
                continue;
            }

            if (tag === 'details') {
                const detChildren = flattenNodes(props.children as ResolvedNode);
                const sumEls: TeleframeElement[] = [];
                const bodyNodes: ResolvedNode[] = [];
                for (const dc of detChildren) {
                    if (
                        isElement(dc) &&
                        typeof dc.type === 'string' &&
                        dc.type.toLowerCase() === 'summary'
                    ) {
                        sumEls.push(dc);
                    } else {
                        bodyNodes.push(dc);
                    }
                }
                if (sumEls.length > 1) {
                    throw new RichValidationError('<details> may contain at most one <summary>.', {
                        tagPath: 'details',
                    });
                }
                if (props.summary !== undefined && sumEls.length > 0) {
                    throw new RichValidationError(
                        '<details> cannot specify both "summary" prop and <Summary> child.',
                        { tagPath: 'details' },
                    );
                }
                const sumSource =
                    props.summary !== undefined
                        ? (props.summary as ResolvedNode)
                        : sumEls[0]
                          ? (sumEls[0].props?.children as ResolvedNode)
                          : undefined;
                const sumParsed = sumSource !== undefined ? toRichText(sumSource) : undefined;
                const inner = compileBlocks(bodyNodes);
                blocks.push({
                    type: 'details',
                    summary: sumParsed ? sumParsed.richText : '',
                    blocks: inner.blocks,
                    ...(props.open ? { is_open: true as const } : {}),
                });
                const openAttr = props.open ? ' open' : '';
                const sumHtml = sumParsed ? `<summary>${sumParsed.html}</summary>` : '';
                htmlFragments.push(
                    `<details${openAttr}>${sumHtml}${inner.htmlFragments.join('')}</details>`,
                );
                continue;
            }

            if (tag === 'tg-math-block') {
                const { plainText } = toRichText(props.children as ResolvedNode);
                blocks.push({ type: 'mathematical_expression', expression: plainText });
                htmlFragments.push(`<tg-math-block>${escapeHtml(plainText)}</tg-math-block>`);
                continue;
            }

            if (tag === 'tg-collage' || tag === 'tg-slideshow') {
                const groupChildren = flattenNodes(props.children as ResolvedNode);
                const mediaBlocks: InputRichBlock[] = [];
                const itemHtmls: string[] = [];
                let groupCaption: RichBlockCaption | undefined;
                for (const gc of groupChildren) {
                    if (typeof gc === 'string' && !gc.trim()) continue;
                    if (!isElement(gc) || typeof gc.type !== 'string') continue;
                    const gt = gc.type.toLowerCase();
                    if (gt === 'figcaption') {
                        const cap = parseCaptionElement(gc);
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
                            const cap = cEl ? parseCaptionElement(cEl) : undefined;
                            const built = buildMediaElement(mEl, cap?.caption, cap?.html);
                            mediaBlocks.push(built.block);
                            itemHtmls.push(built.html);
                        }
                    } else if (gt in MEDIA_TAG_TO_MEDIA_TYPE) {
                        const built = buildMediaElement(gc);
                        mediaBlocks.push(built.block);
                        itemHtmls.push(built.html);
                    }
                }
                const blockType = tag === 'tg-collage' ? 'collage' : 'slideshow';
                blocks.push({
                    type: blockType,
                    blocks: mediaBlocks,
                    ...(groupCaption ? { caption: groupCaption } : {}),
                });
                htmlFragments.push(`<${tag}>${itemHtmls.join('')}</${tag}>`);
                continue;
            }

            if (tag === 'tg-map') {
                const lat = Number(props.lat);
                const long = Number(props.long);
                const zoom = props.zoom !== undefined ? Number(props.zoom) : undefined;
                blocks.push({
                    type: 'map',
                    location: { latitude: lat, longitude: long },
                    ...(zoom !== undefined ? { zoom } : {}),
                });
                const zoomAttr = zoom !== undefined ? ` zoom="${zoom}"` : '';
                htmlFragments.push(`<tg-map lat="${lat}" long="${long}"${zoomAttr}></tg-map>`);
                continue;
            }

            if (tag === 'a' && props.name !== undefined && props.href === undefined) {
                const name = String(props.name);
                blocks.push({ type: 'anchor', name });
                htmlFragments.push(`<a name="${escapeAttr(name)}"></a>`);
                continue;
            }
        }

        flushInlineBuffer();
        return { blocks, htmlFragments };
    };

    const compiled = compileBlocks(resolved);
    assertMediaLimit(countTotalMedia(urlMediaCount, media));

    const { blockCount, utf8Bytes } = countBlockStats(compiled.blocks);
    assertBlockLimit(blockCount);
    assertUtf8ByteLimit(utf8Bytes);

    return {
        blocks: compiled.blocks,
        htmlFragments: compiled.htmlFragments,
        media,
        hasRawHtml,
        draft,
        isRtl: options?.isRtl,
        skipEntityDetection: options?.skipEntityDetection,
    };
};
