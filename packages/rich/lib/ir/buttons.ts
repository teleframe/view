/**
 * @fileoverview Interactive button compilation for Rich IR
 * @module @teleframe/view/rich/ir/buttons
 */

import {
    escapeAttr,
    escapeHtml,
    isProhibitedUrlScheme,
    isValidUrl,
    parseTelegramUserMentionId,
    type ResolvedNode,
    type TeleframeElement,
    TelegramSecurityError,
} from '@core';
import { RichValidationError } from '../errors.ts';
import type {
    RichButtonStyle,
    RichButtonType,
    RichMessageButton,
    RichText,
} from '../types/index.ts';
import { utf8ByteLength } from '../validation/limits.ts';

export type RichTextCompiler = (input: ResolvedNode) => {
    richText: RichText;
    html: string;
    plainText: string;
};

const VALID_BUTTON_TYPES: ReadonlySet<string> = new Set<RichButtonType>([
    'url',
    'callback_data',
    'web_app',
    'login_url',
    'switch_inline_query',
    'switch_inline_query_current_chat',
    'switch_inline_query_chosen_chat',
    'copy_text',
    'disabled',
]);

const VALID_BUTTON_STYLES: ReadonlySet<string> = new Set<RichButtonStyle>([
    'primary',
    'success',
    'danger',
    'link',
]);

const assertButtonRichText = (text: RichText): void => {
    if (typeof text === 'string') return;
    if (Array.isArray(text)) {
        for (const item of text) {
            if (typeof item === 'string') continue;
            if (item.type === 'custom_emoji') continue;
            if (item.type === 'date_time') {
                assertButtonRichText(item.text);
                continue;
            }
            throw new RichValidationError(
                `<Button> text may contain only plain text, <Emoji>, and <Time> (found "${item.type}").`,
                { tagPath: 'tg-button' },
            );
        }
    }
};

const isButtonTextEmpty = (text: RichText): boolean => {
    if (typeof text === 'string') return text.length === 0;
    return text.length === 0;
};

const assertHttpsUrl = (raw: unknown, btnType: 'web_app' | 'login_url'): string => {
    const rawStr = typeof raw === 'string' ? raw : '';
    const url = rawStr.trim();
    if (rawStr && (isProhibitedUrlScheme(rawStr) || isProhibitedUrlScheme(url))) {
        throw new TelegramSecurityError(
            `Prohibited URL scheme in <Button type="${btnType}">: "${url}".`,
            { scope: 'Telegram Rich', tagPath: 'tg-button', actual: url },
        );
    }
    if (!url || !isValidUrl(url)) {
        throw new RichValidationError(`<Button type="${btnType}"> requires a valid HTTPS URL.`, {
            tagPath: 'tg-button',
        });
    }
    try {
        if (new URL(url).protocol !== 'https:') {
            throw new RichValidationError(
                `<Button type="${btnType}"> URL must use the https:// scheme (got "${url}").`,
                { tagPath: 'tg-button' },
            );
        }
    } catch (err) {
        if (err instanceof RichValidationError) throw err;
        throw new RichValidationError(`<Button type="${btnType}"> requires a valid HTTPS URL.`, {
            tagPath: 'tg-button',
        });
    }
    return url;
};

const assertButtonUrl = (raw: unknown): string => {
    const rawStr = typeof raw === 'string' ? raw : '';
    const url = rawStr.trim();
    if (rawStr && (isProhibitedUrlScheme(rawStr) || isProhibitedUrlScheme(url))) {
        throw new TelegramSecurityError(`Prohibited URL scheme in <Button type="url">: "${url}".`, {
            scope: 'Telegram Rich',
            tagPath: 'tg-button',
            actual: url,
        });
    }
    if (!url) {
        throw new RichValidationError(
            '<Button type="url"> requires a valid HTTP(S) or tg:// URL.',
            { tagPath: 'tg-button' },
        );
    }
    try {
        parseTelegramUserMentionId(url);
    } catch (err) {
        if (err instanceof TelegramSecurityError) {
            throw new TelegramSecurityError(err.rawMessage, {
                scope: 'Telegram Rich',
                tagPath: 'tg-button',
                actual: url,
            });
        }
        throw err;
    }
    if (!isValidUrl(url)) {
        throw new RichValidationError(
            '<Button type="url"> requires a valid HTTP(S) or tg:// URL.',
            { tagPath: 'tg-button' },
        );
    }
    if (!/^tg:\/\//i.test(url)) {
        const protocol = new URL(url).protocol.toLowerCase();
        if (protocol !== 'http:' && protocol !== 'https:') {
            throw new RichValidationError(
                `<Button type="url"> only supports http://, https://, or tg:// URLs (got "${protocol}").`,
                { tagPath: 'tg-button' },
            );
        }
    }
    return url;
};

export const buildButton = (
    el: TeleframeElement,
    toRichText: RichTextCompiler,
): { button: RichMessageButton; html: string } => {
    const props = el.props ?? {};
    const btnType = (props.type ?? 'callback_data') as RichButtonType;
    if (!VALID_BUTTON_TYPES.has(btnType)) {
        throw new RichValidationError(`Unsupported <Button> type: "${String(btnType)}".`, {
            tagPath: 'tg-button',
        });
    }

    const { richText, html: labelHtml, plainText } = toRichText(props.children as ResolvedNode);
    const btnText: RichText =
        props.text !== undefined && btnType !== 'copy_text'
            ? String(props.text)
            : richText !== ''
              ? richText
              : '';

    assertButtonRichText(btnText);
    if (isButtonTextEmpty(btnText)) {
        throw new RichValidationError('<Button> text must not be empty.', {
            tagPath: 'tg-button',
        });
    }

    const base: { text: RichText; style?: RichMessageButton['style'] } = { text: btnText };
    const attrs: string[] = [`type="${escapeAttr(btnType)}"`];

    if (props.style !== undefined) {
        const style = String(props.style);
        if (!VALID_BUTTON_STYLES.has(style)) {
            throw new RichValidationError(
                `Invalid <Button> style: "${style}" (must be "primary", "success", "danger", or "link").`,
                { tagPath: 'tg-button' },
            );
        }
        if (style === 'link' && btnType !== 'callback_data') {
            throw new RichValidationError(
                'The <Button> style "link" is allowed only for "callback_data" buttons.',
                { tagPath: 'tg-button' },
            );
        }
        base.style = style as RichButtonStyle;
        attrs.push(`style="${escapeAttr(style)}"`);
    }

    let validatedUrl: string | undefined;
    if (btnType === 'url') {
        validatedUrl = assertButtonUrl(props.url);
    } else if (btnType === 'web_app' || btnType === 'login_url') {
        validatedUrl = assertHttpsUrl(props.url, btnType);
    }

    if (validatedUrl !== undefined) {
        attrs.push(`url="${escapeAttr(validatedUrl)}"`);
    } else if (props.url !== undefined) {
        attrs.push(`url="${escapeAttr(String(props.url).trim())}"`);
    }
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
            button = { ...base, url: validatedUrl! };
            break;
        case 'web_app':
            button = { ...base, web_app: { url: validatedUrl! } };
            break;
        case 'login_url':
            button = {
                ...base,
                login_url: {
                    url: validatedUrl!,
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
        case 'copy_text': {
            const copyValue = String(props.text ?? plainText);
            if (copyValue.length < 1 || copyValue.length > 256) {
                throw new RichValidationError(
                    `<Button type="copy_text"> text must be 1-256 characters (got ${copyValue.length}).`,
                    { tagPath: 'tg-button' },
                );
            }
            button = { ...base, copy_text: { text: copyValue } };
            break;
        }
        case 'disabled':
            button = { ...base, disabled: {} };
            break;
        case 'callback_data': {
            if (typeof props.data !== 'string' || props.data.length === 0) {
                throw new RichValidationError(
                    '<Button type="callback_data"> requires a non-empty "data" payload (1-64 bytes).',
                    { tagPath: 'tg-button' },
                );
            }
            const byteLen = utf8ByteLength(props.data);
            if (byteLen < 1 || byteLen > 64) {
                throw new RichValidationError(
                    `<Button type="callback_data"> "data" must be 1-64 UTF-8 bytes (got ${byteLen}).`,
                    { tagPath: 'tg-button' },
                );
            }
            button = { ...base, callback_data: props.data };
            break;
        }
    }

    const inner = labelHtml || escapeHtml(plainText);
    return { button, html: `<tg-button ${attrs.join(' ')}>${inner}</tg-button>` };
};
