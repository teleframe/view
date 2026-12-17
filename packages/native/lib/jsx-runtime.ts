/**
 * @fileoverview Strict Telegram Native HTML JSX Runtime
 * @module @teleframe/view/native/jsx-runtime
 */

import {
    TelegramSecurityError,
    TelegramValidationError,
    validateCodeLanguage,
} from './sanitizer/index.ts';
import type { NativeChildren, TelegramNativeElement } from './tags/base.ts';
import { normalizeTimestamp, normalizeTimeFormat } from './tags/time.ts';

export * from './jsx-types.ts';
export * from './tags/index.ts';

const INTRINSIC_TAG_ALIASES: Record<string, string> = {
    spoiler: 'tg-spoiler',
    emoji: 'tg-emoji',
    time: 'tg-time',
    quote: 'blockquote',
    break: 'br',
    newline: 'br',
};

const wrapLanguage = (
    language: string,
    children: any,
    rest: any,
    key?: any,
): TelegramNativeElement => ({
    type: 'pre',
    props: {
        ...rest,
        children: {
            type: 'code',
            props: {
                class: `language-${language}`,
                children,
            },
        },
    },
    key,
});

/**
 * Creates and transforms a Telegram virtual native JSX element node.
 */
export const jsx = (type: any, props: any, key?: any): TelegramNativeElement => {
    const resolvedType = typeof type === 'string' ? (INTRINSIC_TAG_ALIASES[type] ?? type) : type;

    // 1. Transform virtual <user id={...}> or <link userId={...} | href={...}> into <a>
    if (resolvedType === 'user') {
        const { id, children, ...rest } = props ?? {};
        if (id === undefined || id === null || String(id).trim() === '') {
            throw new TelegramValidationError('<user> requires a valid "id" prop.', {
                tagPath: 'user',
            });
        }
        const numId = Number(id);
        if (!Number.isSafeInteger(numId) || numId <= 0) {
            throw new TelegramSecurityError(
                `Invalid user ID: "${id}". Telegram user ID must be a positive integer.`,
                { tagPath: 'user', actual: String(id) },
            );
        }
        return {
            type: 'a',
            props: { ...rest, href: `tg://user?id=${numId}`, children },
            key,
        };
    }

    if (resolvedType === 'a') {
        const { href, url, children, ...rest } = props ?? {};
        const resolvedHref = href === undefined ? url : href;
        return {
            type: 'a',
            props:
                resolvedHref !== undefined
                    ? { ...rest, href: resolvedHref, children }
                    : { ...rest, children },
            key,
        };
    }

    if (resolvedType === 'link') {
        const { href, userId, children, ...rest } = props ?? {};
        if (userId !== undefined) {
            return jsx('user', { id: userId, children, ...rest }, key);
        }
        return {
            type: 'a',
            props: { ...rest, href, children },
            key,
        };
    }

    // 2. Transform virtual <mono>...</mono> into Telegram inline <code>...</code>
    if (resolvedType === 'mono') {
        return { type: 'code', props, key };
    }

    // 3. Normalize <emoji id="..."> / <tg-emoji id="..." | emojiId="..."> to emoji-id
    if (resolvedType === 'tg-emoji') {
        const { id, 'emoji-id': emojiId, emojiId: camelEmojiId, ...rest } = props ?? {};
        return {
            type: 'tg-emoji',
            props: { ...rest, 'emoji-id': emojiId ?? camelEmojiId ?? id },
            key,
        };
    }

    // 4. Normalize date and format aliases on <tg-time> / <time>
    if (resolvedType === 'tg-time') {
        const { date, unix, format, ...rest } = props ?? {};
        const nextProps: Record<string, any> = { ...rest };
        if (unix !== undefined) {
            nextProps.unix = unix;
        } else if (date !== undefined) {
            nextProps.unix = normalizeTimestamp(date);
        }
        if (format) {
            nextProps.format = normalizeTimeFormat(format);
        }
        return {
            type: 'tg-time',
            props: nextProps,
            key,
        };
    }

    // 5. Transform virtual <codeblock language="..."> into Telegram code block
    if (resolvedType === 'codeblock' || resolvedType === 'code' || resolvedType === 'pre') {
        const { language, children, ...rest } = props ?? {};
        if (language !== undefined && language !== null) {
            const validated = validateCodeLanguage(language);
            if (validated) {
                return wrapLanguage(validated, children, rest, key);
            }
        }
        return {
            type: resolvedType === 'codeblock' ? 'pre' : resolvedType,
            props: { ...rest, children },
            key,
        };
    }

    return { type: resolvedType, props, key };
};

/**
 * Creates static children JSX elements (aliased to `jsx`).
 */
export const jsxs = (type: any, props: any, key?: any): TelegramNativeElement => {
    return jsx(type, props, key);
};

/**
 * Development JSX element factory (aliased to `jsx`).
 */
export const jsxDEV = (type: any, props: any, key?: any): TelegramNativeElement => {
    return jsx(type, props, key);
};

/**
 * Fragment wrapper returning its inner children directly.
 */
export const Fragment = (props: { children?: NativeChildren; key?: any }): any => {
    return props?.children;
};

/**
 * Classic JSX factory function for `/** @jsx h * /` pragmas and direct calls.
 */
export const h = (type: any, props: any, ...children: any[]): TelegramNativeElement => {
    const finalProps: Record<string, any> = { ...props };
    if (children.length === 1) {
        finalProps.children = children[0];
    } else if (children.length > 1) {
        finalProps.children = children;
    }
    return jsx(type, finalProps);
};
