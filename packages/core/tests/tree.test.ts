import { describe, expect, it } from 'bun:test';
import { TeleframeError, TelegramValidationError } from '../lib/errors';
import { isPropsObject } from '../lib/primitives/shared';
import { RAW_HTML_TYPE, resolveTree } from '../lib/tree';

describe('packages/core resolveTree', () => {
    it('evaluates function components once and resolves propKeys', () => {
        let calls = 0;
        const SummaryComp = () => {
            calls++;
            return { type: 'b', props: { children: 'Title' } };
        };

        const tree = {
            type: 'details',
            props: {
                summary: { type: SummaryComp, props: {} },
                children: 'Body',
            },
        };

        const resolved = resolveTree(tree, { propKeys: ['summary', 'caption'] }) as any;
        expect(calls).toBe(1);
        expect(resolved.props.summary).toEqual({ type: 'b', props: { children: 'Title' } });
        expect(resolved.props.children).toBe('Body');
    });

    it('preserves RAW_HTML_TYPE nodes untouched', () => {
        const raw = { type: RAW_HTML_TYPE, props: { html: '<b>raw</b>' } };
        expect(resolveTree(raw)).toBe(raw);
    });

    it('throws TeleframeError (RECURSION) when component depth exceeds maxDepth', () => {
        const Infinite = (): any => ({ type: Infinite, props: {} });
        let caught: unknown;
        try {
            resolveTree({ type: Infinite, props: {} }, { maxDepth: 10 });
        } catch (err) {
            caught = err;
        }
        expect(caught).toBeInstanceOf(TeleframeError);
        expect((caught as TeleframeError).code).toBe('RECURSION');
    });

    it('throws TeleframeError (RECURSION) for deeply nested and circular arrays', () => {
        let deep: unknown = 'leaf';
        for (let i = 0; i < 80; i++) {
            deep = [deep];
        }
        let deepErr: unknown;
        try {
            resolveTree(deep);
        } catch (err) {
            deepErr = err;
        }
        expect(deepErr).toBeInstanceOf(TeleframeError);
        expect((deepErr as TeleframeError).code).toBe('RECURSION');

        const circular: unknown[] = [];
        circular.push(circular);
        let circularErr: unknown;
        try {
            resolveTree(circular);
        } catch (err) {
            circularErr = err;
        }
        expect(circularErr).toBeInstanceOf(TeleframeError);
        expect((circularErr as TeleframeError).code).toBe('RECURSION');
    });

    it('throws TelegramValidationError for async/Promise components and thenables', () => {
        const AsyncComp = async () => ({ type: 'b', props: { children: 'async' } });
        expect(() => resolveTree({ type: AsyncComp, props: {} })).toThrow(TelegramValidationError);
        expect(() => resolveTree(Promise.resolve('hello'))).toThrow(TelegramValidationError);
        expect(() => resolveTree({ then: () => {} })).toThrow(TelegramValidationError);
    });

    it('throws TelegramValidationError for NaN and Infinity numbers', () => {
        expect(() => resolveTree(Number.NaN)).toThrow(TelegramValidationError);
        expect(() => resolveTree(Number.POSITIVE_INFINITY)).toThrow(TelegramValidationError);
        expect(() => resolveTree(Number.NEGATIVE_INFINITY)).toThrow(TelegramValidationError);
    });

    it('passes bigint values through unchanged', () => {
        const value = 9007199254740993123456n;
        expect(resolveTree(value)).toBe(value);
        const tree = { type: 'b', props: { children: value } };
        expect(resolveTree(tree)).toBe(tree);
    });

    it('uses copy-on-write to preserve exact object and array references on static trees', () => {
        const staticChild = { type: 'i', props: { children: 'static' } };
        const staticArray = ['hello', staticChild, 42];
        const staticTree = { type: 'b', props: { children: staticArray } };

        const resolved = resolveTree(staticTree) as typeof staticTree;
        expect(resolved).toBe(staticTree);
        expect(resolved.props).toBe(staticTree.props);
        expect(resolved.props.children).toBe(staticArray);
        expect(resolved.props.children[1]).toBe(staticChild);

        const Dynamic = () => 'resolved';
        const dynamicTree = {
            type: 'b',
            props: { children: [staticChild, { type: Dynamic, props: {} }] },
        };
        const resolvedDynamic = resolveTree(dynamicTree) as any;
        expect(resolvedDynamic).not.toBe(dynamicTree);
        expect(resolvedDynamic.props.children[0]).toBe(staticChild);
        expect(resolvedDynamic.props.children[1]).toBe('resolved');
    });

    it('isPropsObject treats empty plain object {} as props object', () => {
        expect(isPropsObject({}, ['children', 'key'])).toBe(true);
        expect(isPropsObject({ children: 'hi' }, ['children', 'key'])).toBe(true);
        expect(isPropsObject({ unknown: 1 }, ['children', 'key'])).toBe(false);
        expect(isPropsObject({ type: 'b', props: {} }, ['children', 'key'])).toBe(false);
        expect(isPropsObject([], ['children', 'key'])).toBe(false);
        expect(isPropsObject(null, ['children', 'key'])).toBe(false);
    });
});
