/**
 * @fileoverview Deterministic deep equality helper for Rich Message payloads.
 * @module @teleframe/view/rich/helpers/diff
 */

import type { InputRichMessage, RichHtmlResult } from '../types/index.ts';

const isPlainObject = (value: unknown): value is Record<string, unknown> => {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
    const proto = Object.getPrototypeOf(value);
    return proto === Object.prototype || proto === null;
};

const deepEqual = (a: unknown, b: unknown): boolean => {
    if (Object.is(a, b)) return true;

    if (typeof a !== 'object' || a === null || typeof b !== 'object' || b === null) {
        return false;
    }

    if (Array.isArray(a) || Array.isArray(b)) {
        if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
        for (let i = 0; i < a.length; i++) {
            if (!deepEqual(a[i], b[i])) return false;
        }
        return true;
    }

    if (!isPlainObject(a) || !isPlainObject(b)) {
        return false;
    }

    const keysA = Object.keys(a).filter((k) => a[k] !== undefined);
    const keysB = Object.keys(b).filter((k) => b[k] !== undefined);
    if (keysA.length !== keysB.length) return false;

    for (let i = 0; i < keysA.length; i++) {
        const key = keysA[i]!;
        if (!Object.prototype.hasOwnProperty.call(b, key) || b[key] === undefined) {
            return false;
        }
        if (!deepEqual(a[key], b[key])) return false;
    }

    return true;
};

/**
 * Performs a deterministic deep equality check between two compiled Rich Message payloads
 * (`InputRichMessage` or `RichHtmlResult`), ignoring object key insertion order and `undefined`
 * optional properties.
 *
 * Useful for skipping redundant draft updates or message edits during streaming.
 *
 * @param prev - Previously sent Rich Message payload, or `null`/`undefined`
 * @param next - Newly compiled Rich Message payload
 * @returns `true` if `prev` and `next` are structurally equal
 */
export const isSameRichMessage = (
    prev: InputRichMessage | RichHtmlResult | null | undefined,
    next: InputRichMessage | RichHtmlResult,
): boolean => {
    if (prev === null || prev === undefined) return false;
    return deepEqual(prev, next);
};
