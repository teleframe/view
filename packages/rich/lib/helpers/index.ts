/**
 * @fileoverview Optional composition, button-factory, and payload helpers for @teleframe/view/rich.
 * @module @teleframe/view/rich/helpers
 */

import { type ButtonGridOptions, buttonGrid } from './button-grid.ts';
import { type RichButtonFactoryOptions, buttons } from './buttons.ts';
import { Callout, type CalloutOptions, type CalloutProps, callout } from './callout.ts';
import { isSameRichMessage } from './diff.ts';
import { KeyValue, type KeyValueOptions, type KeyValueProps, kv } from './kv.ts';
import {
    type RichHtmlApiPayload,
    type RichMessageApiPayload,
    type RichWebhookMessagePayload,
    asRichHtml,
    asRichMessage,
    toRichWebhookMessage,
} from './payloads.ts';
import {
    type RichDraftStreamController,
    type RichDraftStreamOptions,
    createRichDraftStream,
} from './stream.ts';

export {
    Callout,
    KeyValue,
    asRichHtml,
    asRichMessage,
    buttonGrid,
    buttons,
    callout,
    createRichDraftStream,
    isSameRichMessage,
    kv,
    toRichWebhookMessage,
    type ButtonGridOptions,
    type CalloutOptions,
    type CalloutProps,
    type KeyValueOptions,
    type KeyValueProps,
    type RichButtonFactoryOptions,
    type RichDraftStreamController,
    type RichDraftStreamOptions,
    type RichHtmlApiPayload,
    type RichMessageApiPayload,
    type RichWebhookMessagePayload,
};

/**
 * Namespace object grouping all optional `@teleframe/view/rich` helpers.
 */
export const richHelpers = {
    buttons,
    buttonGrid,
    kv,
    KeyValue,
    callout,
    Callout,
    asRichMessage,
    asRichHtml,
    toRichWebhookMessage,
    isSameRichMessage,
    createRichDraftStream,
} as const;
