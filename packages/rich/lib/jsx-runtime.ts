/**
 * @fileoverview Isolated JSX Runtime for @teleframe/view/rich
 * @module @teleframe/view/rich/jsx-runtime
 */

import type { TeleframeElement } from '@core';
import { normalizeTimeFormat } from '@core';

export * from './jsx-types';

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

    if (normalizedType === 'tg-time' && typeof resolvedProps.format === 'string') {
        resolvedProps.format = normalizeTimeFormat(resolvedProps.format);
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
