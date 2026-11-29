/** @jsxImportSource @teleframe/view/rich */
import { describe, expect, it } from 'bun:test';
import { P, render, renderHtml, RichValidationError, Thinking } from '../lib';

describe('packages/rich draft Thinking mode', () => {
    it('rejects Thinking when draft is false or undefined', () => {
        expect(() => render(Thinking({ children: <P>Analyzing...</P> }))).toThrow(
            RichValidationError,
        );

        expect(() =>
            renderHtml(Thinking({ children: <P>Analyzing...</P> }), { draft: false }),
        ).toThrow(RichValidationError);
    });

    it('renders Thinking in blocks and html when draft: true', () => {
        const tree = (
            <>
                {Thinking({ children: <P>Step 1</P> })}
                <P>Final answer</P>
            </>
        );

        const blocksRes = render(tree, { draft: true });
        expect(blocksRes.blocks?.[0]).toEqual({
            type: 'thinking',
            text: 'Step 1',
        });

        const htmlRes = renderHtml(tree, { draft: true });
        expect(htmlRes.html).toBe('<tg-thinking><p>Step 1</p></tg-thinking><p>Final answer</p>');
    });

    it('forbids nested Thinking even when draft: true', () => {
        expect(() =>
            render(
                Thinking({
                    children: Thinking({ children: <P>Nested</P> }),
                }),
                { draft: true },
            ),
        ).toThrow(RichValidationError);
    });
});
