import { describe, expect, it } from 'bun:test';
import { TeleframeError } from '../lib/errors';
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

    it('throws TeleframeError when depth exceeds maxDepth', () => {
        const Infinite = (): any => ({ type: Infinite, props: {} });
        expect(() => resolveTree({ type: Infinite, props: {} }, { maxDepth: 10 })).toThrow(
            TeleframeError,
        );
    });
});
