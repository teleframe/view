import { describe, expect, it } from 'bun:test';
import { normalizeTimeFormat, normalizeTimestamp } from '../lib/time';

describe('packages/core time', () => {
    it('normalizes time format aliases and raw formats', () => {
        expect(normalizeTimeFormat('relative')).toBe('r');
        expect(normalizeTimeFormat('short')).toBe('dt');
        expect(normalizeTimeFormat('wDT')).toBe('wDT');
        expect(normalizeTimeFormat(undefined)).toBeUndefined();
        expect(() => normalizeTimeFormat('invalid')).toThrow();
    });

    it('normalizes timestamps from Date, ms, and seconds', () => {
        expect(normalizeTimestamp(1700000000)).toBe(1700000000);
        expect(normalizeTimestamp(1700000000000)).toBe(1700000000);
        expect(normalizeTimestamp(new Date(1700000000000))).toBe(1700000000);
        expect(() => normalizeTimestamp(-1)).toThrow();
        expect(() => normalizeTimestamp(new Date('invalid'))).toThrow();
    });
});
