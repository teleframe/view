/**
 * @fileoverview Isolated JSX Runtime for @teleframe/view/rich
 * @module @teleframe/view/rich/jsx-runtime
 */

import {
    normalizeTimeFormat,
    type TeleframeElement,
    TelegramSecurityError,
    validateCodeLanguage,
} from '@core';

export * from './jsx-types.ts';

const INTRINSIC_TAG_ALIASES: Record<string, string> = {
    spoiler: 'tg-spoiler',
    emoji: 'tg-emoji',
    time: 'tg-time',
    voice: 'tg-voice',
    animation: 'tg-animation',
    document: 'tg-document',
    'button-row': 'tg-button-row',
    button: 'tg-button',
    thinking: 'tg-thinking',
    math: 'tg-math',
    'math-block': 'tg-math-block',
    collage: 'tg-collage',
    slideshow: 'tg-slideshow',
    map: 'tg-map',
    reference: 'tg-reference',
};

/**
 * Fragment wrapper returning its inner children directly.
 */
export const Fragment = (props: { children?: unknown }): unknown => props?.children ?? null;

/**
 * Creates and normalizes a Telegram Rich Message virtual JSX element.
 */
export const jsx = (
    type: unknown,
    props: Record<string, unknown> | null,
    key?: unknown,
): TeleframeElement => {
    const normalizedType = typeof type === 'string' ? (INTRINSIC_TAG_ALIASES[type] ?? type) : type;
    const resolvedProps = props ? { ...props } : {};

    if (normalizedType === 'tg-emoji') {
        const emojiId = resolvedProps['emoji-id'] ?? resolvedProps.emojiId ?? resolvedProps.id;
        if (emojiId !== undefined) {
            resolvedProps['emoji-id'] = emojiId;
            delete resolvedProps.emojiId;
            delete resolvedProps.id;
        }
    }

    if (normalizedType === 'tg-time') {
        if (resolvedProps.date !== undefined && resolvedProps.unix === undefined) {
            resolvedProps.unix = resolvedProps.date;
            delete resolvedProps.date;
        }
        if (typeof resolvedProps.format === 'string') {
            resolvedProps.format = normalizeTimeFormat(resolvedProps.format);
        }
    }

    if (normalizedType === 'code' || normalizedType === 'pre') {
        try {
            if (resolvedProps.language !== undefined) {
                resolvedProps.language = validateCodeLanguage(resolvedProps.language);
            }
            const cls = (resolvedProps.class ?? resolvedProps.className) as string | undefined;
            if (typeof cls === 'string' && cls.startsWith('language-')) {
                validateCodeLanguage(cls.slice('language-'.length));
            }
        } catch (err) {
            if (err instanceof TelegramSecurityError) {
                throw new TelegramSecurityError(err.rawMessage, {
                    scope: 'Telegram Rich',
                    tagPath: normalizedType,
                    actual: err.actual,
                });
            }
            throw err;
        }
    }

    if (
        normalizedType === 'a' &&
        resolvedProps.url !== undefined &&
        resolvedProps.href === undefined
    ) {
        resolvedProps.href = resolvedProps.url;
        delete resolvedProps.url;
    }

    return {
        type: normalizedType as TeleframeElement['type'],
        props: resolvedProps,
        ...(key !== undefined ? { key: key as string | number | null } : {}),
    };
};

/**
 * Creates static children JSX elements (aliased to `jsx`).
 */
export const jsxs: typeof jsx = jsx;

/**
 * Development JSX element factory (aliased to `jsx`).
 */
export const jsxDEV: typeof jsx = jsx;
