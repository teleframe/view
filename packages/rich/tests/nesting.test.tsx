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
    Ol,
    P,
    Pre,
    RichValidationError,
    Slideshow,
    Summary,
    Td,
    Thinking,
    Tr,
    Ul,
    render,
} from '../lib';

describe('packages/rich invalid nesting matrix', () => {
    it('rejects root-level child-only tags and empty Figure', () => {
        expect(() => render(<Li>Orphan</Li>)).toThrow(RichValidationError);
        expect(() => render(<checkbox checked />)).toThrow(RichValidationError);
        expect(() => render(<checkbox checked> </checkbox>)).toThrow(RichValidationError);
        expect(() =>
            render(
                <Li>
                    <checkbox checked>Inside li</checkbox>
                </Li>,
            ),
        ).toThrow(RichValidationError);
        expect(() =>
            render(
                <Ul>
                    <checkbox checked>In unordered list</checkbox>
                </Ul>,
            ),
        ).toThrow(RichValidationError);
        expect(() =>
            render(
                <Ol>
                    <checkbox checked>In ordered list</checkbox>
                </Ol>,
            ),
        ).toThrow(RichValidationError);
        expect(() =>
            render(
                <checkbox checked>
                    <Ul>
                        <Li>Nested inside checkbox</Li>
                    </Ul>
                </checkbox>,
            ),
        ).toThrow(RichValidationError);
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

    it('enforces full checkbox, aside, details, and void-tag nesting matrix', () => {
        // Allowed checkbox parents: root, blockquote, details
        expect(() =>
            render(
                <>
                    <checkbox checked>Root task</checkbox>
                    <blockquote>
                        <checkbox>Quoted task</checkbox>
                    </blockquote>
                    <details summary="Tasks">
                        <checkbox checked>Details task</checkbox>
                    </details>
                </>,
            ),
        ).not.toThrow();

        // Allowed checkbox children: <p> and inline formatting
        expect(() =>
            render(
                <checkbox checked>
                    <P>
                        <Bold>Bold</Bold> and <Link url="https://t.me">link</Link>
                    </P>
                </checkbox>,
            ),
        ).not.toThrow();

        // Empty or whitespace-only checkbox label (including inside <p>) is rejected
        expect(() =>
            render(
                <checkbox checked>
                    <P> </P>
                </checkbox>,
            ),
        ).toThrow(RichValidationError);

        // Forbidden parents for checkbox
        expect(() =>
            render(
                <Aside>
                    <checkbox>In aside</checkbox>
                </Aside>,
            ),
        ).toThrow(RichValidationError);
        expect(() =>
            render(
                <Thinking>
                    <checkbox>In thinking</checkbox>
                </Thinking>,
                { draft: true },
            ),
        ).toThrow(RichValidationError);
        expect(() =>
            render(
                <Footer>
                    <checkbox>In footer</checkbox>
                </Footer>,
            ),
        ).toThrow(RichValidationError);
        expect(() =>
            render(
                <P>
                    <checkbox>In paragraph</checkbox>
                </P>,
            ),
        ).toThrow(RichValidationError);
        expect(() =>
            render(
                <table>
                    <Caption>
                        <checkbox>In caption</checkbox>
                    </Caption>
                    <Tr>
                        <Td>cell</Td>
                    </Tr>
                </table>,
            ),
        ).toThrow(RichValidationError);
        expect(() =>
            render(
                <table>
                    <Tr>
                        <Td>
                            <checkbox>In td</checkbox>
                        </Td>
                    </Tr>
                </table>,
            ),
        ).toThrow(RichValidationError);
        expect(() =>
            render(
                <Details>
                    <Summary>
                        <checkbox>In summary</checkbox>
                    </Summary>
                    <P>Body</P>
                </Details>,
            ),
        ).toThrow(RichValidationError);
        expect(() =>
            render(
                <Figure>
                    <Img url="https://example.com/1.jpg" />
                    <Figcaption>
                        <checkbox>In figcaption</checkbox>
                    </Figcaption>
                </Figure>,
            ),
        ).toThrow(RichValidationError);
        expect(() =>
            render(
                <Bold>
                    <checkbox>In bold</checkbox>
                </Bold>,
            ),
        ).toThrow(RichValidationError);
        expect(() =>
            render(
                <Pre>
                    <checkbox>In pre</checkbox>
                </Pre>,
            ),
        ).toThrow(RichValidationError);

        // Forbidden children inside checkbox
        expect(() =>
            render(
                <checkbox>
                    <checkbox>Nested checkbox</checkbox>
                </checkbox>,
            ),
        ).toThrow(RichValidationError);
        expect(() =>
            render(
                <checkbox>
                    <blockquote>Quote inside checkbox</blockquote>
                </checkbox>,
            ),
        ).toThrow(RichValidationError);
        expect(() =>
            render(
                <checkbox>
                    <Img url="https://example.com/1.jpg" />
                </checkbox>,
            ),
        ).toThrow(RichValidationError);

        // Aside rejects block elements (only <p>, <cite>, inline allowed)
        expect(() =>
            render(
                <Aside>
                    <Ul>
                        <Li>Item</Li>
                    </Ul>
                </Aside>,
            ),
        ).toThrow(RichValidationError);
        expect(() =>
            render(
                <Aside>
                    <Pre>code</Pre>
                </Aside>,
            ),
        ).toThrow(RichValidationError);

        // Details rejects orphan child-only tags and Thinking
        expect(() =>
            render(
                <Details>
                    <Li>Orphan li</Li>
                </Details>,
            ),
        ).toThrow(RichValidationError);
        expect(() =>
            render(
                <Details>
                    <Thinking>Secret</Thinking>
                    <P>Body</P>
                </Details>,
                { draft: true },
            ),
        ).toThrow(RichValidationError);

        // Void elements (<hr>, <br>) reject child tags at runtime
        expect(() => render({ type: 'hr', props: { children: <b>nope</b> } })).toThrow(
            RichValidationError,
        );
        expect(() => render({ type: 'br', props: { children: <b>nope</b> } })).toThrow(
            RichValidationError,
        );
    });
});
