/**
 * @fileoverview HTML escaping, integer normalization, and URL validation
 * @module @teleframe/view/core/sanitizer
 */

/**
 * Escapes characters with special meaning in HTML: &, <, >
 */
export const escapeHtml = (value: unknown): string => {
    if (value === null || value === undefined) return '';
    const str = String(value);
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
};

/**
 * Escapes attribute values in HTML: &, <, >, "
 */
export const escapeAttr = (value: unknown): string => {
    if (value === null || value === undefined) return '';
    return escapeHtml(value).replace(/"/g, '&quot;');
};

/**
 * Normalizes and clamps integer parameters to safe, finite bounds.
 */
export const normalizeInteger = (
    value: unknown,
    defaultValue: number,
    min: number = 0,
    max: number = 4096,
): number => {
    if (value === undefined || value === null) return defaultValue;
    const num = Number(value);
    if (!Number.isFinite(num) || Number.isNaN(num)) return defaultValue;
    const intVal = Math.trunc(num);
    if (intVal < min) return min;
    if (intVal > max) return max;
    return intVal;
};

/**
 * Whitelist of URL schemes supported by Telegram Bot API.
 */
export const ALLOWED_URL_SCHEMES: readonly string[] = ['http:', 'https:', 'tg:', 'mailto:', 'tel:'];

/** Options controlling URL validation in `isValidUrl()`. */
export interface UrlValidationOptions {
    /** Allow `#anchor` fragment-only URLs (used by Rich Messages internal anchors) */
    allowFragment?: boolean;
}

/**
 * Validates whether a URL is secure and compliant with Telegram Bot API.
 */
export const isValidUrl = (url: string, options?: UrlValidationOptions): boolean => {
    if (!url || typeof url !== 'string') return false;
    const trimmed = url.trim();
    if (!trimmed) return false;

    if (/^(?:javascript|data|vbscript):/i.test(trimmed)) {
        return false;
    }

    if (options?.allowFragment && trimmed.startsWith('#')) {
        return trimmed.length > 1;
    }

    if (/^tg:\/\//i.test(trimmed)) {
        return true;
    }

    try {
        const parsed = new URL(trimmed);
        return ALLOWED_URL_SCHEMES.includes(parsed.protocol.toLowerCase());
    } catch {
        return false;
    }
};
