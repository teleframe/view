/**
 * @fileoverview Fast-path HTML escaping, integer normalization, language checks, and URL validation
 * @module @teleframe/view/core/sanitizer
 */

import { TelegramSecurityError } from './errors.ts';

/**
 * Escapes characters with special meaning in HTML: &, <, >.
 * Uses a zero-allocation fast-path scan when no escapable characters are present.
 */
export const escapeHtml = (value: unknown): string => {
    if (value === null || value === undefined) return '';
    const str = typeof value === 'string' ? value : String(value);
    const len = str.length;
    let firstEscape = -1;
    for (let i = 0; i < len; i++) {
        const ch = str.charCodeAt(i);
        if (ch === 38 || ch === 60 || ch === 62) {
            firstEscape = i;
            break;
        }
    }
    if (firstEscape === -1) return str;

    let out = str.slice(0, firstEscape);
    let lastIndex = firstEscape;
    for (let i = firstEscape; i < len; i++) {
        const ch = str.charCodeAt(i);
        let replacement: string | undefined;
        if (ch === 38) replacement = '&amp;';
        else if (ch === 60) replacement = '&lt;';
        else if (ch === 62) replacement = '&gt;';
        if (replacement !== undefined) {
            if (lastIndex < i) out += str.slice(lastIndex, i);
            out += replacement;
            lastIndex = i + 1;
        }
    }
    if (lastIndex < len) out += str.slice(lastIndex);
    return out;
};

/**
 * Escapes attribute values in HTML: &, <, >, ".
 * Uses a zero-allocation fast-path scan when no escapable characters are present.
 */
export const escapeAttr = (value: unknown): string => {
    if (value === null || value === undefined) return '';
    const str = typeof value === 'string' ? value : String(value);
    const len = str.length;
    let firstEscape = -1;
    for (let i = 0; i < len; i++) {
        const ch = str.charCodeAt(i);
        if (ch === 34 || ch === 38 || ch === 60 || ch === 62) {
            firstEscape = i;
            break;
        }
    }
    if (firstEscape === -1) return str;

    let out = str.slice(0, firstEscape);
    let lastIndex = firstEscape;
    for (let i = firstEscape; i < len; i++) {
        const ch = str.charCodeAt(i);
        let replacement: string | undefined;
        if (ch === 34) replacement = '&quot;';
        else if (ch === 38) replacement = '&amp;';
        else if (ch === 60) replacement = '&lt;';
        else if (ch === 62) replacement = '&gt;';
        if (replacement !== undefined) {
            if (lastIndex < i) out += str.slice(lastIndex, i);
            out += replacement;
            lastIndex = i + 1;
        }
    }
    if (lastIndex < len) out += str.slice(lastIndex);
    return out;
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

/** Regex matching prohibited executable or dangerous URL schemes. */
const PROHIBITED_SCHEME_RE = /^(?:javascript|data|vbscript|file|blob):/i;
/** Regex matching ASCII control characters (0x00-0x1F, 0x7F). */
// eslint-disable-next-line no-control-regex
const CONTROL_CHAR_RE = /[\u0000-\u001f\u007f]/;
/** Regex matching strict `tg://` deep links without whitespace, quotes, or angle brackets. */
const VALID_TG_URL_RE = /^tg:\/\/[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_.-]*)?(?:\?[^\s<>"'`\\]*)?$/;
/** Regex matching safe programming language identifiers for `<pre><code class="language-...">`. */
export const VALID_CODE_LANGUAGE_RE: RegExp = /^[a-zA-Z0-9_#+.-]+$/;

/** Options controlling URL validation in `isValidUrl()`. */
export interface UrlValidationOptions {
    /** Allow `#anchor` fragment-only URLs (used by Rich Messages internal anchors) */
    allowFragment?: boolean;
}

/**
 * Returns `true` if a URL uses an explicitly prohibited dangerous scheme
 * (`javascript:`, `data:`, `vbscript:`, `file:`, `blob:`) or contains ASCII control characters.
 */
export const isProhibitedUrlScheme = (url: string): boolean => {
    if (!url || typeof url !== 'string') return false;
    const trimmed = url.trim();
    return PROHIBITED_SCHEME_RE.test(trimmed) || CONTROL_CHAR_RE.test(url);
};

/**
 * Validates whether a URL is secure and compliant with Telegram Bot API.
 */
export const isValidUrl = (url: string, options?: UrlValidationOptions): boolean => {
    if (!url || typeof url !== 'string') return false;
    if (CONTROL_CHAR_RE.test(url)) {
        return false;
    }
    const trimmed = url.trim();
    if (!trimmed) return false;

    if (PROHIBITED_SCHEME_RE.test(trimmed)) {
        return false;
    }

    if (/\s/.test(trimmed)) {
        return false;
    }

    if (options?.allowFragment && trimmed.startsWith('#')) {
        return trimmed.length > 1;
    }

    if (/^tg:\/\//i.test(trimmed)) {
        return VALID_TG_URL_RE.test(trimmed);
    }

    try {
        const parsed = new URL(trimmed);
        return ALLOWED_URL_SCHEMES.includes(parsed.protocol.toLowerCase());
    } catch {
        return false;
    }
};

/**
 * Parses and validates a `tg://user?id=<digits>` mention URL.
 * Returns the positive safe integer user ID if the URL targets `tg://user`,
 * returns `null` if the URL is not a `tg://user` link, or throws `TelegramSecurityError` if malformed.
 */
export const parseTelegramUserMentionId = (trimmedUrl: string): number | null => {
    if (!/^tg:\/\/user(?:\?|\/|$)/i.test(trimmedUrl)) {
        return null;
    }
    const match = /^tg:\/\/user\?id=(\d+)$/i.exec(trimmedUrl);
    if (!match) {
        throw new TelegramSecurityError(
            `Invalid user ID in mention link: "${trimmedUrl}". User ID must be a positive integer.`,
            { tagPath: 'a', actual: trimmedUrl },
        );
    }
    const userId = Number(match[1]);
    if (!Number.isSafeInteger(userId) || userId <= 0) {
        throw new TelegramSecurityError(
            `Invalid user ID in mention link: "${trimmedUrl}". User ID must be a positive integer.`,
            { tagPath: 'a', actual: trimmedUrl },
        );
    }
    return userId;
};

/**
 * Validates and trims a code block language identifier against `VALID_CODE_LANGUAGE_RE`.
 * Returns `undefined` when empty, or throws `TelegramSecurityError` if unsafe characters are present.
 */
export const validateCodeLanguage = (language: unknown): string | undefined => {
    if (language === undefined || language === null) return undefined;
    const trimmed = String(language).trim();
    if (!trimmed) return undefined;
    if (!VALID_CODE_LANGUAGE_RE.test(trimmed)) {
        throw new TelegramSecurityError(
            `Invalid code block language identifier: "${trimmed}". Only letters, digits, "_", "#", "+", ".", and "-" are allowed.`,
            { tagPath: 'code', actual: trimmed },
        );
    }
    return trimmed;
};
