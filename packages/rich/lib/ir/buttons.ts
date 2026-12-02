/**
 * @fileoverview Interactive button compilation for Rich IR
 * @module @teleframe/view/rich/ir/buttons
 */

import { escapeAttr, escapeHtml, type ResolvedNode, type TeleframeElement } from '@core';
import type { RichButtonType, RichMessageButton, RichText } from '../types';

export type RichTextCompiler = (input: ResolvedNode) => {
    richText: RichText;
    html: string;
    plainText: string;
};

export const buildButton = (
    el: TeleframeElement,
    toRichText: RichTextCompiler,
): { button: RichMessageButton; html: string } => {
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
    if (props.url !== undefined) attrs.push(`url="${escapeAttr(props.url)}"`);
    if (props.data !== undefined) attrs.push(`data="${escapeAttr(props.data)}"`);
    if (props.query !== undefined) attrs.push(`query="${escapeAttr(props.query)}"`);
    if (props.text !== undefined) attrs.push(`text="${escapeAttr(props.text)}"`);

    const forwardText = props.forwardText ?? props['forward-text'];
    if (forwardText !== undefined) attrs.push(`forward-text="${escapeAttr(forwardText)}"`);

    const reqWrite = props.requestWriteAccess ?? props['request-write-access'];
    if (reqWrite === true) attrs.push('request-write-access');

    const allowUser = props.allowUserChats ?? props['allow-user-chats'];
    if (allowUser === true) attrs.push('allow-user-chats');

    const allowBot = props.allowBotChats ?? props['allow-bot-chats'];
    if (allowBot === true) attrs.push('allow-bot-chats');

    const allowGroup = props.allowGroupChats ?? props['allow-group-chats'];
    if (allowGroup === true) attrs.push('allow-group-chats');

    const allowChannel = props.allowChannelChats ?? props['allow-channel-chats'];
    if (allowChannel === true) attrs.push('allow-channel-chats');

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
            button = { ...base, copy_text: { text: String(props.text ?? plainText) } };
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
