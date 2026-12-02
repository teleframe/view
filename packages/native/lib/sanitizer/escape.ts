/**
 * @fileoverview Re-exports HTML escaping, integer normalization, and URL validation from @core
 * @module @teleframe/view/native/sanitizer/escape
 */

export {
    ALLOWED_URL_SCHEMES,
    escapeAttr,
    escapeHtml,
    isValidUrl,
    normalizeInteger,
    TeleframeError,
    TelegramSecurityError,
    type UrlValidationOptions,
} from '@core';
