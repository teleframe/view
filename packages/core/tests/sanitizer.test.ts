import { describe, expect, it } from 'bun:test';
import { TelegramSecurityError } from '../lib/errors';
import {
    escapeAttr,
    escapeHtml,
    isProhibitedUrlScheme,
    isValidUrl,
    normalizeInteger,
    parseTelegramUserMentionId,
    validateCodeLanguage,
} from '../lib/sanitizer';

describe('packages/core sanitizer', () => {
    it('escapes HTML and attributes including zero-allocation fast path', () => {
        const plain = 'Hello Telegram world 123!';
        expect(escapeHtml(plain)).toBe(plain);
        expect(escapeAttr(plain)).toBe(plain);
        expect(escapeHtml(null)).toBe('');
        expect(escapeHtml(undefined)).toBe('');
        expect(escapeAttr(null)).toBe('');
        expect(escapeAttr(undefined)).toBe('');

        expect(escapeHtml('<script>"&"</script>')).toBe('&lt;script&gt;"&amp;"&lt;/script&gt;');
        expect(escapeAttr('"hello" & <world>')).toBe('&quot;hello&quot; &amp; &lt;world&gt;');
        expect(escapeHtml('a & b < c > d')).toBe('a &amp; b &lt; c &gt; d');
        expect(escapeAttr('a="1" & b=<2>')).toBe('a=&quot;1&quot; &amp; b=&lt;2&gt;');
    });

    it('detects prohibited URL schemes and control characters', () => {
        expect(isProhibitedUrlScheme('javascript:alert(1)')).toBe(true);
        expect(isProhibitedUrlScheme('  JAVASCRIPT:void(0)')).toBe(true);
        expect(isProhibitedUrlScheme('data:text/html,<h1>x</h1>')).toBe(true);
        expect(isProhibitedUrlScheme('vbscript:msgbox(1)')).toBe(true);
        expect(isProhibitedUrlScheme('file:///etc/passwd')).toBe(true);
        expect(isProhibitedUrlScheme('blob:https://example.com/uuid')).toBe(true);
        expect(isProhibitedUrlScheme('https://example.com/\nfoo')).toBe(true);
        expect(isProhibitedUrlScheme('https://example.com/\u0000foo')).toBe(true);

        expect(isProhibitedUrlScheme('https://telegram.org')).toBe(false);
        expect(isProhibitedUrlScheme('tg://user?id=123')).toBe(false);
        expect(isProhibitedUrlScheme('mailto:user@example.com')).toBe(false);
        expect(isProhibitedUrlScheme('')).toBe(false);
    });

    it('validates URLs strictly including tg:// links and fragments', () => {
        expect(isValidUrl('https://telegram.org')).toBe(true);
        expect(isValidUrl('http://example.com/path?a=1&b=2')).toBe(true);
        expect(isValidUrl('mailto:dev@example.com')).toBe(true);
        expect(isValidUrl('tel:+15551234567')).toBe(true);
        expect(isValidUrl('tg://user?id=123')).toBe(true);
        expect(isValidUrl('tg://resolve?domain=telegram')).toBe(true);
        expect(isValidUrl('tg://join?invite=abc123')).toBe(true);

        // Dangerous schemes
        expect(isValidUrl('javascript:alert(1)')).toBe(false);
        expect(isValidUrl('data:text/html,<h1>x</h1>')).toBe(false);
        expect(isValidUrl('vbscript:msgbox(1)')).toBe(false);
        expect(isValidUrl('file:///etc/passwd')).toBe(false);
        expect(isValidUrl('blob:https://example.com/id')).toBe(false);

        // Whitespace, newlines, and control characters
        expect(isValidUrl('https://example.com/has space')).toBe(false);
        expect(isValidUrl('https://example.com/\nnewline')).toBe(false);
        expect(isValidUrl('https://example.com/\ttab')).toBe(false);
        expect(isValidUrl('https://example.com/\u0007bell')).toBe(false);
        expect(isValidUrl('tg://user?id=123\n')).toBe(false);
        expect(isValidUrl('tg://resolve?domain=foo bar')).toBe(false);
        expect(isValidUrl('tg://resolve?domain="xss"')).toBe(false);
        expect(isValidUrl('tg://resolve?domain=<script>')).toBe(false);

        // Fragment handling
        expect(isValidUrl('#section')).toBe(false);
        expect(isValidUrl('#section', { allowFragment: true })).toBe(true);
        expect(isValidUrl('#', { allowFragment: true })).toBe(false);
        expect(isValidUrl('#bad section', { allowFragment: true })).toBe(false);
    });

    it('parses and strictly validates tg://user mention IDs', () => {
        expect(parseTelegramUserMentionId('https://example.com')).toBeNull();
        expect(parseTelegramUserMentionId('tg://resolve?domain=telegram')).toBeNull();
        expect(parseTelegramUserMentionId('tg://user?id=123456')).toBe(123456);

        expect(() => parseTelegramUserMentionId('tg://user?id=abc')).toThrow(TelegramSecurityError);
        expect(() => parseTelegramUserMentionId('tg://user?id=123&extra=1')).toThrow(
            TelegramSecurityError,
        );
        expect(() => parseTelegramUserMentionId('tg://user?id=0')).toThrow(TelegramSecurityError);
        expect(() => parseTelegramUserMentionId('tg://user?id=-5')).toThrow(TelegramSecurityError);
        expect(() => parseTelegramUserMentionId('tg://user?id=99999999999999999999')).toThrow(
            TelegramSecurityError,
        );
        expect(() => parseTelegramUserMentionId('tg://user')).toThrow(TelegramSecurityError);
    });

    it('validates code block language identifiers', () => {
        expect(validateCodeLanguage(undefined)).toBeUndefined();
        expect(validateCodeLanguage(null)).toBeUndefined();
        expect(validateCodeLanguage('   ')).toBeUndefined();
        expect(validateCodeLanguage('typescript')).toBe('typescript');
        expect(validateCodeLanguage('  c++  ')).toBe('c++');
        expect(validateCodeLanguage('c#')).toBe('c#');
        expect(validateCodeLanguage('objective-c')).toBe('objective-c');
        expect(validateCodeLanguage('node.js')).toBe('node.js');
        expect(validateCodeLanguage('python_3')).toBe('python_3');

        expect(() => validateCodeLanguage('ts"><script>')).toThrow(TelegramSecurityError);
        expect(() => validateCodeLanguage('js onclick=alert(1)')).toThrow(TelegramSecurityError);
        expect(() => validateCodeLanguage('py\njs')).toThrow(TelegramSecurityError);
    });

    it('normalizes integers within bounds', () => {
        expect(normalizeInteger(undefined, 1)).toBe(1);
        expect(normalizeInteger(-5, 1, 0, 10)).toBe(0);
        expect(normalizeInteger(99, 1, 0, 10)).toBe(10);
        expect(normalizeInteger(3.9, 1, 0, 10)).toBe(3);
    });
});
