/**
 * @fileoverview Main entry point for @teleframe/view/native package
 * @module @teleframe/view/native
 */

export {
    renderChunks,
    renderHtmlChunks,
    splitRenderedMessage,
    type ChunkOptions,
} from './chunking.ts';
export * from './components/index.ts';
export {
    TIME_FORMAT_ALIASES,
    type PrimitiveChildren,
    type TagComponent,
    type TeleframeElement,
    type TeleframeEngineKind,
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
} from './entities/index.ts';
export { Fragment, h, jsx, jsxDEV, jsxs } from './jsx-runtime.ts';
export * from './render.ts';
export {
    ALLOWED_URL_SCHEMES,
    escapeAttr,
    escapeHtml,
    isProhibitedUrlScheme,
    isValidUrl,
    parseTelegramUserMentionId,
    TelegramSecurityError,
    TelegramValidationError,
    validateCodeLanguage,
    type UrlValidationOptions,
} from './sanitizer/index.ts';
export type * from './tags/index.ts';
export {
    RICH_ONLY_TAGS,
    TELEGRAM_LIMITS,
    TelegramLimitError,
    TelegramNestingError,
    validateCaptionLength,
    validateMessageLength,
    validateNesting,
    type LimitValidationOptions,
} from './validation/index.ts';
/** Optional composition, chunking, diff, and payload helpers for `@teleframe/view/native`. */
export * as helpers from './helpers/index.ts';
