import { describe, expect, it } from 'bun:test';
import { escapeAttr, escapeHtml, isValidUrl, normalizeInteger } from '../lib/sanitizer';

describe('packages/core sanitizer', () => {
    it('escapes HTML and attributes', () => {
        expect(escapeHtml('<script>"&"</script>')).toBe('&lt;script&gt;"&amp;"&lt;/script&gt;');
        expect(escapeAttr('"hello" & <world>')).toBe('&quot;hello&quot; &amp; &lt;world&gt;');
    });

    it('validates URLs with and without allowFragment', () => {
        expect(isValidUrl('https://telegram.org')).toBe(true);
        expect(isValidUrl('tg://user?id=123')).toBe(true);
        expect(isValidUrl('javascript:alert(1)')).toBe(false);
        expect(isValidUrl('data:text/html,<h1>x</h1>')).toBe(false);
        expect(isValidUrl('vbscript:msgbox(1)')).toBe(false);

        expect(isValidUrl('#section')).toBe(false);
        expect(isValidUrl('#section', { allowFragment: true })).toBe(true);
        expect(isValidUrl('#', { allowFragment: true })).toBe(false);
    });

    it('normalizes integers within bounds', () => {
        expect(normalizeInteger(undefined, 1)).toBe(1);
        expect(normalizeInteger(-5, 1, 0, 10)).toBe(0);
        expect(normalizeInteger(99, 1, 0, 10)).toBe(10);
        expect(normalizeInteger(3.9, 1, 0, 10)).toBe(3);
    });
});
