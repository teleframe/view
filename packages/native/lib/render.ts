/**
 * @fileoverview Main rendering engine for @teleframe/view/native:
 * - render(): Primary compiler returning { text, entities } (Telegram Bot API MessageEntity[])
 * - renderToString() / renderHTML(): Alternative serializer returning compliant Telegram HTML string
 * @module @teleframe/view/native/render
 */

import { compileToEntities, type MessageEntity, type RenderResult } from './entities/index.ts';
import {
    renderHtml,
    renderHTML,
    renderToHtml,
    renderToString,
    type RenderToStringOptions,
} from './render-html.ts';
import type { NativeRenderable } from './tags/base.ts';
import { validateCaptionLength, validateMessageLength } from './validation/limits.ts';

export { escapeAttr, escapeHtml } from './sanitizer/index.ts';
export type { MessageEntity, RenderResult } from './entities/index.ts';
export { renderHtml, renderHTML, renderToHtml, renderToString, type RenderToStringOptions };

/** Options controlling length validation during `render()`. */
export interface RenderOptions {
    /** Validate output length against Telegram Bot API limits */
    validate?: 'message' | 'caption' | false;
}

/**
 * Primary compiler for Telegram messages.
 * Compiles JSX elements directly into text and Telegram Bot API MessageEntity array.
 */
export const render = (node: NativeRenderable, options?: RenderOptions): RenderResult => {
    const result = compileToEntities(node);

    if (options?.validate === 'message') {
        validateMessageLength(result);
    } else if (options?.validate === 'caption') {
        validateCaptionLength(result);
    }

    return result;
};

/**
 * Compiles JSX elements into text and `MessageEntity[]` with length validation enabled by default.
 * Defaults to `'message'` limits (`1..4096` UTF-16 code units); pass `'caption'` for media captions (`0..1024`).
 */
export const renderChecked = (
    node: NativeRenderable,
    target: 'message' | 'caption' = 'message',
): RenderResult => render(node, { validate: target });

/**
 * Compiles JSX elements into text and `MessageEntity[]` while enforcing standard Telegram message limits (`1..4096` UTF-16 code units).
 */
export const renderMessage = (node: NativeRenderable): RenderResult =>
    render(node, { validate: 'message' });

/**
 * Compiles JSX elements into text and `MessageEntity[]` while enforcing Telegram media caption limits (`0..1024` UTF-16 code units).
 */
export const renderCaption = (node: NativeRenderable): RenderResult =>
    render(node, { validate: 'caption' });

export default render;
