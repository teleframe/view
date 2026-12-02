/**
 * @fileoverview Unit tests for integer parameter normalization, clamping, and resilience
 */

import { describe, expect, test } from 'bun:test';
import { Br, render, renderToString } from '../lib';
import { normalizeInteger } from '../lib/sanitizer';

describe('Integer Parameter Normalization & Resilience', () => {
    test('normalizeInteger handles edge cases and clamps to safe bounds', () => {
        expect(normalizeInteger(undefined, 10)).toBe(10);
        expect(normalizeInteger(null, 10)).toBe(10);
        expect(normalizeInteger(NaN, 10)).toBe(10);
        expect(normalizeInteger(Infinity, 10)).toBe(10);
        expect(normalizeInteger(-Infinity, 10)).toBe(10);
        expect(normalizeInteger('not-a-number', 10)).toBe(10);

        // Clamping to bounds
        expect(normalizeInteger(-50, 10, 0, 100)).toBe(0);
        expect(normalizeInteger(200, 10, 0, 100)).toBe(100);
        expect(normalizeInteger(42, 10, 0, 100)).toBe(42);

        // Truncation
        expect(normalizeInteger(3.99, 10, 0, 100)).toBe(3);
        expect(normalizeInteger('25', 10, 0, 100)).toBe(25);
    });

    test('resilient against Infinity, NaN, and huge numbers without RangeError', () => {
        // Br
        expect(() => {
            renderToString(<Br count={Infinity} />);
            render(<Br count={Infinity} />);
        }).not.toThrow();

        // Intrinsic <br>
        expect(() => {
            renderToString(<br count={Infinity as any} />);
            render(<br count={Infinity as any} />);
        }).not.toThrow();
    });
});
