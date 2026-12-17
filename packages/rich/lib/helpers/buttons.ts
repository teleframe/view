/**
 * @fileoverview Typed button factories for @teleframe/view/rich/helpers.
 * @module @teleframe/view/rich/helpers/buttons
 */

import { Button, type RichElement } from '../components/index.ts';
import type { RichChildren } from '../jsx-types.ts';
import type { RichButtonStyle } from '../types/index.ts';

/** Shared visual style options for typed `buttons.*` factories. */
export interface RichButtonFactoryOptions {
    /** Telegram button visual style */
    style?: RichButtonStyle;
    /** Whether the button is disabled */
    disabled?: boolean;
    /** Optional JSX element key */
    key?: string | number | null;
}

/**
 * Typed button factories reducing boilerplate when creating `<Button>` elements without JSX.
 *
 * @example
 * ```ts
 * buttons.callback('Approve', 'approve:42', { style: 'primary' })
 * buttons.url('Open Docs', 'https://example.com')
 * ```
 */
export const buttons = {
    /** Creates a `callback_data` button (`1..64` UTF-8 bytes). */
    callback: (
        children: RichChildren,
        data: string,
        options?: RichButtonFactoryOptions,
    ): RichElement =>
        Button({
            type: 'callback_data',
            data,
            children,
            ...(options?.style ? { style: options.style } : {}),
            ...(options?.disabled !== undefined ? { disabled: options.disabled } : {}),
            ...(options?.key !== undefined ? { key: options.key } : {}),
        }),

    /** Creates a `url` button (`http:`, `https:`, or `tg:`). */
    url: (children: RichChildren, url: string, options?: RichButtonFactoryOptions): RichElement =>
        Button({
            type: 'url',
            url,
            children,
            ...(options?.style ? { style: options.style } : {}),
            ...(options?.disabled !== undefined ? { disabled: options.disabled } : {}),
            ...(options?.key !== undefined ? { key: options.key } : {}),
        }),

    /** Creates a `copy_text` button (`1..256` characters). */
    copy: (children: RichChildren, text: string, options?: RichButtonFactoryOptions): RichElement =>
        Button({
            type: 'copy_text',
            text,
            children,
            ...(options?.style ? { style: options.style } : {}),
            ...(options?.disabled !== undefined ? { disabled: options.disabled } : {}),
            ...(options?.key !== undefined ? { key: options.key } : {}),
        }),

    /** Creates a `web_app` button (`https://`). */
    webApp: (
        children: RichChildren,
        url: string,
        options?: RichButtonFactoryOptions,
    ): RichElement =>
        Button({
            type: 'web_app',
            url,
            children,
            ...(options?.style ? { style: options.style } : {}),
            ...(options?.disabled !== undefined ? { disabled: options.disabled } : {}),
            ...(options?.key !== undefined ? { key: options.key } : {}),
        }),

    /** Creates a `login_url` button (`https://`). */
    loginUrl: (
        children: RichChildren,
        url: string,
        options?: RichButtonFactoryOptions,
    ): RichElement =>
        Button({
            type: 'login_url',
            url,
            children,
            ...(options?.style ? { style: options.style } : {}),
            ...(options?.disabled !== undefined ? { disabled: options.disabled } : {}),
            ...(options?.key !== undefined ? { key: options.key } : {}),
        }),
} as const;
