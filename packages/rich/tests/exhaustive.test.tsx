/** @jsxImportSource @teleframe/view/rich */
import { describe, expect, it } from 'bun:test';
import {
    Anchor,
    Br,
    Button,
    ButtonRow,
    Caption,
    Emoji,
    Img,
    P,
    RawHtml,
    RichLimitError,
    RichValidationError,
    Table,
    Td,
    Th,
    Time,
    Tr,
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

describe('packages/rich exhaustive functional & table/inline coverage', () => {
    it('covers functional component calls without props objects', () => {
        const tree = [
            anchor('top'),
            p('Paragraph text'),
            blockquote('Quoted text'),
            ol(li('Ordered item')),
            details('Details body'),
            table(<Tr>{[th('H'), td('D')]}</Tr>),
            reference('top', 'Back'),
            buttonRow(
                <Button type="disabled" style="link">
                    Disabled
                </Button>,
            ),
        ];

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

    it('rejects invalid table structures and covers cell align/valign & RichLimitError fields', () => {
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
