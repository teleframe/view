/**
 * @fileoverview Main entry point for @teleframe/view/native package
 * @module @teleframe/view/native
 */

export * from './components';
export {
    TIME_FORMAT_ALIASES,
    type PrimitiveChildren,
    type TagComponent,
    type TeleframeElement,
    type TeleframeErrorScope,
} from '@core';
export type {
    BaseMessageEntity,
    CommonMessageEntity,
    CustomEmojiMessageEntity,
    DateTimeMessageEntity,
    MessageEntity,
    MessageEntityType,
    PreMessageEntity,
    RenderResult,
    TelegramUser,
    TextLinkMessageEntity,
    TextMentionMessageEntity,
} from './entities';
export { Fragment, h, jsx, jsxDEV, jsxs } from './jsx-runtime';
export * from './render';
export {
    ALLOWED_URL_SCHEMES,
    escapeAttr,
    escapeHtml,
    isValidUrl,
    TelegramSecurityError,
    type UrlValidationOptions,
} from './sanitizer';
export type * from './tags';
export {
    TELEGRAM_LIMITS,
    TelegramLimitError,
    TelegramNestingError,
    validateCaptionLength,
    validateMessageLength,
    validateNesting,
    type LimitValidationOptions,
} from './validation';
