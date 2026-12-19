/**
 * @fileoverview Main entry point for @teleframe/view/rich
 * @module @teleframe/view/rich
 */

export {
    TeleframeError,
    TelegramSecurityError,
    TelegramValidationError,
    type BaseMessageEntity,
    type CommonMessageEntity,
    type CustomEmojiMessageEntity,
    type DateTimeMessageEntity,
    type MessageEntity,
    type MessageEntityType,
    type PreMessageEntity,
    type TeleframeErrorDetails,
    type TeleframeErrorScope,
    type TeleframeElement,
    type TeleframeEngineKind,
    type TelegramUser,
    type TextLinkMessageEntity,
    type TextMentionMessageEntity,
} from '@core';
export * from './components/index.ts';
export * from './errors.ts';
export { buildRichIR, type RichIR } from './ir/index.ts';
export { Fragment, jsx, jsxDEV, jsxs } from './jsx-runtime.ts';
export * from './render.ts';
export * from './render-html.ts';
export type * from './types/index.ts';
export {
    MAX_RICH_BLOCKS,
    MAX_RICH_MEDIA,
    MAX_RICH_NESTING_DEPTH,
    MAX_RICH_UTF8_BYTES,
    MAX_TABLE_COLUMNS,
} from './validation/index.ts';
/** Optional composition, button-factory, streaming, and payload helpers for `@teleframe/view/rich`. */
export * as helpers from './helpers/index.ts';
