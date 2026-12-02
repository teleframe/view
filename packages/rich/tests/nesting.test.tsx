/** @jsxImportSource @teleframe/view/rich */
import { describe, expect, it } from 'bun:test';
import {
    Aside,
    Bold,
    Button,
    ButtonRow,
    Caption,
    Collage,
    Details,
    Figcaption,
    Figure,
    Footer,
    Img,
    Li,
    Link,
    Math as RichMath,
    MathBlock,
    P,
    Pre,
    RichValidationError,
    Slideshow,
    Summary,
    Thinking,
    Tr,
    Ul,
    render,
} from '../lib';

describe('packages/rich invalid nesting matrix', () => {
    it('rejects root-level child-only tags and empty Figure', () => {
        expect(() => render(<Li>Orphan</Li>)).toThrow(RichValidationError);
        expect(() => render(<checkbox checked />)).toThrow(RichValidationError);
        expect(() => render(<Tr />)).toThrow(RichValidationError);
        expect(() => render(<Caption>Orphan</Caption>)).toThrow(RichValidationError);
        expect(() => render(<Summary>Orphan</Summary>)).toThrow(RichValidationError);
        expect(() => render(<Figcaption>Orphan</Figcaption>)).toThrow(RichValidationError);
        expect(() =>
            render(
                <Button type="url" url="https://t.me">
                    Orphan
                </Button>,
            ),
        ).toThrow(RichValidationError);
        expect(() => render(<Figure />)).toThrow(RichValidationError);
    });

    it('validates Details, Collage, and Slideshow child constraints', () => {
        expect(() =>
            render(
                <Details>
                    <Summary>1</Summary>
                    <Summary>2</Summary>
                    <P>Body</P>
                </Details>,
            ),
        ).toThrow(RichValidationError);
        expect(() => render(<Details></Details>, { draft: true })).toThrow(RichValidationError);
        expect(() =>
            render(
                <Collage>
                    <P>Not media</P>
                </Collage>,
            ),
        ).toThrow(RichValidationError);
        expect(() =>
            render(
                <Slideshow>
                    <P>Not media</P>
                </Slideshow>,
            ),
        ).toThrow(RichValidationError);

        const collageRes = render(
            <Collage>
                <Figure>
                    <Img url="https://example.com/1.jpg" />
                    <Figcaption>Cap</Figcaption>
                </Figure>
            </Collage>,
        );
        expect(collageRes.blocks?.[0]?.type).toBe('collage');
    });

    it('rejects disallowed inline and block nesting combinations', () => {
        expect(() =>
            render(
                <P>
                    <RichMath>
                        <Bold>x</Bold>
                    </RichMath>
                </P>,
            ),
        ).toThrow(RichValidationError);
        expect(() =>
            render(
                <MathBlock>
                    <Bold>x</Bold>
                </MathBlock>,
            ),
        ).toThrow(RichValidationError);
        expect(() =>
            render(
                <Pre>
                    <Bold>x</Bold>
                </Pre>,
            ),
        ).toThrow(RichValidationError);
        expect(() =>
            render(
                <P>
                    <Link url="https://a.com">
                        <Link url="https://b.com">Nested</Link>
                    </Link>
                </P>,
            ),
        ).toThrow(RichValidationError);
        expect(() =>
            render(
                <P>
                    <P>Nested</P>
                </P>,
            ),
        ).toThrow(RichValidationError);
        expect(() =>
            render(
                <Footer>
                    <P>Block</P>
                </Footer>,
            ),
        ).toThrow(RichValidationError);
        expect(() =>
            render(
                <Aside>
                    <ButtonRow />
                </Aside>,
            ),
        ).toThrow(RichValidationError);
        expect(() =>
            render(
                <Ul>
                    <P>Not li</P>
                </Ul>,
            ),
        ).toThrow(RichValidationError);
        expect(() =>
            render(
                <ButtonRow>
                    <P>Not button</P>
                </ButtonRow>,
            ),
        ).toThrow(RichValidationError);
    });
});
