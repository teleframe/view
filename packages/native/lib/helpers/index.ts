/**
 * @fileoverview Optional composition, chunking, diff, and payload helpers for @teleframe/view/native.
 * @module @teleframe/view/native/helpers
 */

import {
    type ChunkOptions,
    renderChunks,
    renderHtmlChunks,
    splitRenderedMessage,
} from '../chunking.ts';
import { isSameMessage } from './diff.ts';
import { expandableQuote } from './expandable-quote.ts';
import { join } from './join.ts';
import { lines } from './lines.ts';
import { mention } from './mention.ts';
import {
    type NativeHtmlPayload,
    type NativeWebhookHtmlPayload,
    type NativeWebhookMessagePayload,
    toHtmlPayload,
    toMessagePayload,
    toWebhookHtml,
    toWebhookMessage,
} from './payloads.ts';

export {
    expandableQuote,
    isSameMessage,
    join,
    lines,
    mention,
    renderChunks,
    renderHtmlChunks,
    splitRenderedMessage,
    toHtmlPayload,
    toMessagePayload,
    toWebhookHtml,
    toWebhookMessage,
    type ChunkOptions,
    type NativeHtmlPayload,
    type NativeWebhookHtmlPayload,
    type NativeWebhookMessagePayload,
};

/**
 * Namespace object grouping all optional `@teleframe/view/native` helpers.
 */
export const nativeHelpers = {
    lines,
    join,
    expandableQuote,
    mention,
    isSameMessage,
    splitRenderedMessage,
    renderChunks,
    renderHtmlChunks,
    toMessagePayload,
    toHtmlPayload,
    toWebhookMessage,
    toWebhookHtml,
} as const;
