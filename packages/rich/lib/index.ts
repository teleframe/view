/**
 * @fileoverview Main entry point for @teleframe/view/rich
 * @module @teleframe/view/rich
 */

export {
    TeleframeError,
    TelegramSecurityError,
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
    type TelegramUser,
    type TextLinkMessageEntity,
    type TextMentionMessageEntity,
} from '@core';
export * from './components';
export * from './errors';
export { buildRichIR, type RichIR } from './ir';
export { Fragment, jsx, jsxDEV, jsxs } from './jsx-runtime';
export * from './render';
export * from './render-html';
export type * from './types';
export {
    MAX_RICH_BLOCKS,
    MAX_RICH_MEDIA,
    MAX_RICH_NESTING_DEPTH,
    MAX_RICH_UTF8_BYTES,
    MAX_TABLE_COLUMNS,
} from './validation';
