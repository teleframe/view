/** @jsxImportSource @teleframe/view/rich */
import { describe, expect, it } from 'bun:test';
import { Aside, Blockquote, Bold, Code, Link, P, Pre, render, RichValidationError } from '../lib';

describe('packages/rich nesting & URL rules', () => {
    it('allows #anchor fragment URLs in Rich Link and blocks javascript:', () => {
        expect(() =>
            render(
                <P>
                    <Link url="#section-1">Jump</Link>
                </P>,
            ),
        ).not.toThrow();
        expect(() =>
            render(
                <P>
                    <Link url="javascript:alert(1)">XSS</Link>
                </P>,
            ),
        ).toThrow(RichValidationError);
    });

    it('forbids nested Blockquote and Aside inside Blockquote', () => {
        expect(() =>
            render(
                <Blockquote>
                    <Blockquote>
                        <P>Nested</P>
                    </Blockquote>
                </Blockquote>,
            ),
        ).toThrow(RichValidationError);

        expect(() =>
            render(
                <Blockquote>
                    <Aside>
                        <P>Nested</P>
                    </Aside>
                </Blockquote>,
            ),
        ).toThrow(RichValidationError);
    });

    it('forbids formatting tags inside Code and Pre', () => {
        expect(() =>
            render(
                <P>
                    <Code>
                        <Bold>x</Bold>
                    </Code>
                </P>,
            ),
        ).toThrow(RichValidationError);

        expect(() =>
            render(
                <Pre>
                    <Bold>x</Bold>
                </Pre>,
            ),
        ).toThrow(RichValidationError);
    });
});
