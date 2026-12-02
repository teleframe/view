/** @jsxImportSource @teleframe/view/rich */
import { describe, expect, it } from 'bun:test';
import {
    Anchor,
    Bold,
    Caption,
    Code,
    Collage,
    Details,
    Figcaption,
    Figure,
    Img,
    Italic,
    Map,
    Math,
    MathBlock,
    P,
    Reference,
    RichLimitError,
    RichValidationError,
    Slideshow,
    Summary,
    Table,
    Td,
    TeleframeError,
    Th,
    Tr,
    Video,
    render,
    renderHtml,
} from '../lib';

describe('@teleframe/view/rich — Limits & Stage 2 Blocks', () => {
    it('enforces UTF-8 32768 byte limit, 500 blocks, 50 media, and 16 nesting levels', () => {
        const exactText = 'а'.repeat(16_384);
        expect(() => render(<P>{exactText}</P>)).not.toThrow();

        try {
            render(<P>{exactText}b</P>);
            throw new Error('Expected RichLimitError');
        } catch (err) {
            expect(err instanceof RichLimitError).toBe(true);
            expect(err instanceof TeleframeError).toBe(true);
            expect((err as RichLimitError).limitType).toBe('utf8_bytes');
            expect((err as RichLimitError).actual).toBe(32_769);
            expect((err as RichLimitError).limit).toBe(32_768);
        }

        const fiveHundred = Array.from({ length: 500 }, (_, i) => <P key={i}>Item {i}</P>);
        expect(() => render(fiveHundred)).not.toThrow();
        expect(() => render([...fiveHundred, <P>Overflow</P>])).toThrow(RichLimitError);

        const fiftyMedia = Array.from({ length: 50 }, (_, i) => (
            <Img key={i} fileId={`file_${i}`} />
        ));
        expect(() => render([...fiftyMedia, <Img fileId="file_0" />])).not.toThrow();
        expect(() => render([...fiftyMedia, <Img fileId="file_50" />])).toThrow(RichLimitError);

        let deep: unknown = 'leaf';
        for (let i = 0; i < 17; i++) deep = <Bold>{deep}</Bold>;
        expect(() => render(<P>{deep}</P>)).toThrow(RichLimitError);
    });

    it('compiles Stage 2 blocks: Table, Details, Math, Collage, Slideshow, Map, Anchor, Reference', () => {
        const tree = (
            <>
                <Anchor name="pricing" />
                <Table bordered striped compact>
                    <Tr>
                        <Th colspan={2} align="center">
                            Plan
                        </Th>
                    </Tr>
                    <Caption>Pricing Table</Caption>
                    <Tr>
                        <Td rowspan={2} valign="middle">
                            Pro
                        </Td>
                        <Td>$10/mo</Td>
                    </Tr>
                    <Tr>
                        <Td>$100/yr</Td>
                    </Tr>
                </Table>
                <Details open>
                    <P>Hidden details content</P>
                    <Summary>Click to expand</Summary>
                </Details>
                <P>
                    Inline formula <Math>E = mc^2</Math> with footnote{' '}
                    <Reference name="fn-1">[1]</Reference>.
                </P>
                <MathBlock>{'\\int_0^\\infty e^{-x^2} dx = \\frac{\\sqrt{\\pi}}{2}'}</MathBlock>
                <Collage>
                    <Img url="https://example.com/1.jpg" />
                    <Video url="https://example.com/2.mp4" />
                </Collage>
                <Slideshow>
                    <Figure>
                        <Img fileId="SLIDE_1" />
                        <Figcaption>Slide 1</Figcaption>
                    </Figure>
                </Slideshow>
                {Map({ lat: 59.3293, long: 18.0686, zoom: 12 })}
            </>
        );

        const msg = render(tree);
        expect((msg.blocks ?? []).map((b) => b.type)).toEqual([
            'anchor',
            'table',
            'details',
            'paragraph',
            'mathematical_expression',
            'collage',
            'slideshow',
            'map',
        ]);

        const html = renderHtml(tree).html;
        expect(html).toContain(
            '<table bordered striped compact><caption>Pricing Table</caption><tr>',
        );
        expect(html).toContain('<details open><summary>Click to expand</summary><p>');
        expect(html).toContain('<tg-reference name="fn-1">[1]</tg-reference>');
        expect(html).toContain('<tg-map lat="59.3293" long="18.0686" zoom="12"></tg-map>');
    });

    it('validates table column limits, caption/summary conflicts, map bounds, and inline formatting restrictions', () => {
        const valid20 = (
            <Table>
                <Tr>
                    <Td rowspan={2} colspan={5}>
                        A
                    </Td>
                    <Td colspan={15}>B</Td>
                </Tr>
                <Tr>
                    <Td colspan={15}>C</Td>
                </Tr>
            </Table>
        );
        expect(() => render(valid20)).not.toThrow();

        const invalid21 = (
            <Table>
                <Tr>
                    <Td rowspan={2} colspan={5}>
                        A
                    </Td>
                    <Td colspan={15}>B</Td>
                </Tr>
                <Tr>
                    <Td colspan={16}>C</Td>
                </Tr>
            </Table>
        );
        expect(() => render(invalid21)).toThrow(RichLimitError);
        expect(() =>
            render(
                <Table>
                    <Tr>
                        <Td rowspan={2}>Overflow</Td>
                    </Tr>
                </Table>,
            ),
        ).toThrow(RichValidationError);
        expect(() =>
            render(
                <Table caption="A">
                    <Caption>B</Caption>
                    <Tr>
                        <Td>Cell</Td>
                    </Tr>
                </Table>,
            ),
        ).toThrow(RichValidationError);
        expect(() =>
            render(
                <Details summary="A">
                    <Summary>B</Summary>
                    <P>Body</P>
                </Details>,
            ),
        ).toThrow(RichValidationError);
        expect(() => render(Map({ lat: 91, long: 0 }))).toThrow(RichValidationError);
        expect(() => render(Map({ lat: 0, long: 181 }))).toThrow(RichValidationError);
        expect(() => render(Map({ lat: 0, long: 0, zoom: 25 }))).toThrow(RichValidationError);
        expect(() =>
            render(
                <P>
                    <Code>
                        <Bold>bad</Bold>
                    </Code>
                </P>,
            ),
        ).toThrow(RichValidationError);
        expect(() =>
            render(
                <P>
                    <Math>
                        <Italic>x</Italic>
                    </Math>
                </P>,
            ),
        ).toThrow(RichValidationError);
    });
});
