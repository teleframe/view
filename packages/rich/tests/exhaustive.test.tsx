/** @jsxImportSource @teleframe/view/rich */
import { describe, expect, it } from 'bun:test';
import {
    Anchor,
    Aside,
    Blockquote,
    Bold,
    Br,
    Button,
    ButtonRow,
    Caption,
    Collage,
    Details,
    Emoji,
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
    RawHtml,
    Reference,
    RichLimitError,
    RichValidationError,
    Slideshow,
    Summary,
    Table,
    Td,
    Th,
    Thinking,
    Time,
    Tr,
    Ul,
    anchor,
    blockquote,
    buttonRow,
    details,
    li,
    ol,
    p,
    reference,
    render,
    renderHtml,
    table,
    td,
    th,
} from '../lib';

describe('packages/rich exhaustive validation & error coverage', () => {
    it('covers functional component calls without props objects', () => {
        const tree = [
            anchor('top'),
            p('Paragraph text'),
            blockquote('Quoted text'),
            ol(li('Ordered item')),
            details('Details body'),
            table(trWrapper()),
            reference('top', 'Back'),
            buttonRow(
                <Button type="disabled" style="link">
                    Disabled
                </Button>,
            ),
        ];

        function trWrapper() {
            return <Tr>{[th('H'), td('D')]}</Tr>;
        }

        const msg = render(tree);
        expect(msg.blocks?.length).toBeGreaterThanOrEqual(7);
        const html = renderHtml(tree).html;
        expect(html).toContain('<a name="top"></a>');
        expect(html).toContain('<tg-reference name="top">Back</tg-reference>');
    });

    it('covers inline span, tg-spoiler, br, RawHtml, Emoji, Time, and Button attributes', () => {
        const tree = (
            <>
                <P>
                    <span class="tg-spoiler">hidden</span> <span>plain</span>{' '}
                    <Br count={2} as="br" />
                    <Emoji id="5368324170671202286">🔥</Emoji>{' '}
                    <Time unix={1700000000} format="r">
                        now
                    </Time>{' '}
                    <RawHtml html="<b>inline-raw</b>" />
                </P>
                <ButtonRow>
                    <Button
                        type="switch_inline_query_chosen_chat"
                        query="q"
                        allowUserChats
                        allowBotChats
                        allowGroupChats
                        allowChannelChats
                    >
                        Share
                    </Button>
                </ButtonRow>
            </>
        );

        const res = renderHtml(tree);
        expect(res.html).toContain('<span class="tg-spoiler">hidden</span>');
        expect(res.html).toContain('<br><br>');
        expect(res.html).toContain('<b>inline-raw</b>');
        expect(res.html).toContain(
            'allow-user-chats allow-bot-chats allow-group-chats allow-channel-chats',
        );
    });

    it('rejects invalid media combinations, missing media sources, and invalid URLs', () => {
        expect(() => render(<Img url="https://a.com/1.png" fileId="id1" />)).toThrow(
            RichValidationError,
        );
        expect(() => render(<Img />)).toThrow(RichValidationError);
        expect(() => render(<Img url="not-a-valid-url" />)).toThrow(RichValidationError);
        expect(() => render(<Anchor name="   " />)).toThrow(RichValidationError);
    });

    it('rejects invalid table structures (empty table, empty row, bad colspan/rowspan, overlap)', () => {
        expect(() => render(<Table />)).toThrow(RichValidationError);
        expect(() =>
            render(
                <Table>
                    <Tr />
                </Table>,
            ),
        ).toThrow(RichValidationError);
        expect(() =>
            render(
                <Table>
                    <Tr>
                        <Td colspan={0}>Bad</Td>
                    </Tr>
                </Table>,
            ),
        ).toThrow(RichValidationError);
        expect(() =>
            render(
                <Table>
                    <Tr>
                        <Td rowspan={0}>Bad</Td>
                    </Tr>
                </Table>,
            ),
        ).toThrow(RichValidationError);
        expect(() =>
            render(
                <Table>
                    <Caption>1</Caption>
                    <Caption>2</Caption>
                    <Tr>
                        <Td>A</Td>
                    </Tr>
                </Table>,
            ),
        ).toThrow(RichValidationError);
    });

    it('rejects invalid nesting across all block and inline containers', () => {
        // Root-level forbidden tags
        expect(() => render(<Li>Orphan</Li>)).toThrow(RichValidationError);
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

        // Figure without media
        expect(() => render(<Figure />)).toThrow(RichValidationError);

        // Details with >1 Summary or Thinking inside Details
        expect(() =>
            render(
                <Details>
                    <Summary>1</Summary>
                    <Summary>2</Summary>
                    <P>Body</P>
                </Details>,
            ),
        ).toThrow(RichValidationError);
        expect(() =>
            render(
                <Details>
                    <Thinking>
                        <P>No</P>
                    </Thinking>
                </Details>,
                { draft: true },
            ),
        ).toThrow(RichValidationError);

        // Collage / Slideshow with invalid children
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

        // Collage with Figure + Figcaption
        const collageRes = render(
            <Collage>
                <Figure>
                    <Img url="https://example.com/1.jpg" />
                    <Figcaption>Cap</Figcaption>
                </Figure>
            </Collage>,
        );
        expect(collageRes.blocks?.[0]?.type).toBe('collage');

        // Formatting inside Math / MathBlock / Pre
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

        // Nested Link
        expect(() =>
            render(
                <P>
                    <Link url="https://a.com">
                        <Link url="https://b.com">Nested</Link>
                    </Link>
                </P>,
            ),
        ).toThrow(RichValidationError);

        // Block inside P / Footer / Aside / Ul / ButtonRow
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

    it('covers cell align/valign and RichLimitError fields', () => {
        const res = render(
            <Table>
                <Tr>
                    <Th align="center" valign="middle">
                        Header
                    </Th>
                    <Td align="right" valign="bottom">
                        Val
                    </Td>
                </Tr>
            </Table>,
        );
        expect(res.blocks?.[0]?.type).toBe('table');

        const err = new RichLimitError('limit', 'blocks', 501, 500, {
            blockIndex: 500,
            tagPath: 'p',
        });
        expect(err.actual).toBe(501);
        expect(err.limit).toBe(500);
        expect(err.blockIndex).toBe(500);
        expect(err.tagPath).toBe('p');
    });
});
