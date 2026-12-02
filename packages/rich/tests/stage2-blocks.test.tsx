/** @jsxImportSource @teleframe/view/rich */
import { describe, expect, it } from 'bun:test';
import {
    Anchor,
    Bold,
    Collage,
    Details,
    Img,
    Link,
    Map,
    Math,
    MathBlock,
    P,
    Reference,
    render,
    renderHtml,
    RichValidationError,
    Slideshow,
    Summary,
    Video,
} from '../lib';

describe('packages/rich Stage 2 advanced blocks', () => {
    it('normalizes Summary first inside Details and rejects prop+child conflicts', () => {
        const tree = (
            <Details open>
                <P>Hidden body</P>
                <Summary>
                    <Bold>Click</Bold> to expand
                </Summary>
            </Details>
        );
        const html = renderHtml(tree).html;
        expect(html).toBe(
            '<details open><summary><b>Click</b> to expand</summary><p>Hidden body</p></details>',
        );

        const msg = render(tree);
        expect(msg.blocks?.[0]).toMatchObject({
            type: 'details',
            is_open: true,
            summary: [{ type: 'bold', text: 'Click' }, ' to expand'],
        });

        expect(() =>
            render(
                <Details summary="Prop">
                    <Summary>Child</Summary>
                    <P>Body</P>
                </Details>,
            ),
        ).toThrow(RichValidationError);
    });

    it('renders Math, MathBlock, Collage, Slideshow, Map, Anchor, and Reference', () => {
        const msg = render(
            <>
                <Anchor name="top" />
                <P>
                    Formula <Math>E=mc^2</Math> and ref <Reference name="top">Back</Reference> or{' '}
                    <Link url="#top">Jump</Link>.
                </P>
                <MathBlock>{'\\int_0^1 x dx'}</MathBlock>
                <Collage>
                    <Img url="https://example.com/1.jpg" />
                    <Video url="https://example.com/2.mp4" />
                </Collage>
                <Slideshow>
                    <Img fileId="slide_1" />
                </Slideshow>
                {Map({ lat: 55.7558, long: 37.6173, zoom: 12 })}
            </>,
        );

        expect(msg.blocks?.[0]).toEqual({ type: 'anchor', name: 'top' });
        expect(msg.blocks?.[2]).toEqual({
            type: 'mathematical_expression',
            expression: '\\int_0^1 x dx',
        });
        expect(msg.blocks?.[3]?.type).toBe('collage');
        expect(msg.blocks?.[4]?.type).toBe('slideshow');
        expect(msg.blocks?.[5]).toEqual({
            type: 'map',
            location: { latitude: 55.7558, longitude: 37.6173 },
            zoom: 12,
        });
    });

    it('validates Map coordinate and zoom bounds', () => {
        expect(() => render(Map({ lat: 91, long: 0 }))).toThrow(RichValidationError);
        expect(() => render(Map({ lat: 0, long: -181 }))).toThrow(RichValidationError);
        expect(() => render(Map({ lat: 0, long: 0, zoom: 25 }))).toThrow(RichValidationError);
    });
});
