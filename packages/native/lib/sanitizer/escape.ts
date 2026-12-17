/**
 * @fileoverview Re-exports HTML escaping, integer normalization, and URL validation from @core
 * @module @teleframe/view/native/sanitizer/escape
 */

export {
    ALLOWED_URL_SCHEMES,
    escapeAttr,
    escapeHtml,
    isProhibitedUrlScheme,
    isValidUrl,
    normalizeInteger,
    parseTelegramUserMentionId,
    TeleframeError,
    TelegramSecurityError,
    TelegramValidationError,
    VALID_CODE_LANGUAGE_RE,
    validateCodeLanguage,
    type UrlValidationOptions,
} from '@core';
