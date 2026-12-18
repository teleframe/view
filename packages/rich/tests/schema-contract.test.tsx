/** @jsxImportSource ../lib */
import { describe, expect, it } from 'bun:test';
import {
    Animation,
    Anchor,
    Aside,
    Audio,
    Blockquote,
    Bold,
    Button,
    ButtonRow,
    Cite,
    Code,
    Collage,
    Details,
    Document,
    Emoji,
    Figcaption,
    Figure,
    Footer,
    H1,
    Hr,
    Img,
    Li,
    Link,
    Map,
    Math,
    MathBlock,
    Ol,
    P,
    Pre,
    Reference,
    render,
    renderHtml,
    RichValidationError,
    Slideshow,
    Summary,
    Table,
    Td,
    TelegramSecurityError,
    Th,
    Thinking,
    Time,
    Tr,
    Video,
    Voice,
} from '../lib';

describe('Telegram Bot API 10.5 Rich Messages Schema Contract', () => {
    it('covers all 24 InputRichBlock discriminators from Bot API 10.5', () => {
        const tree = (
            <>
                <P>Paragraph</P>
                <H1>Heading</H1>
                <Pre language="ts">const x = 1;</Pre>
                <Footer>Footer</Footer>
                <Hr />
                <MathBlock>x^2</MathBlock>
                <Anchor name="a1" />
                <Ol>
                    <Li>Item</Li>
                </Ol>
                <Blockquote>
                    <P>Quote</P>
                </Blockquote>
                <Blockquote expandable>
                    <P>Expandable quote</P>
                    <Cite>Source</Cite>
                </Blockquote>
                <Aside>
                    Pull quote
                    <Cite>Author</Cite>
                </Aside>
                <Collage>
                    <Img fileId="c_img" />
                </Collage>
                <Slideshow>
                    <Video fileId="s_vid" />
                </Slideshow>
                <Table compact>
                    <Tr>
                        <Th>Col</Th>
                    </Tr>
                    <Tr>
                        <Td>Val</Td>
                    </Tr>
                </Table>
                <Details>
                    <Summary>More</Summary>
                    <P>Body</P>
                </Details>
                <Map lat={55.75} long={37.61} zoom={0} width={400} height={300} caption="Map" />
                <ButtonRow align="center">
                    <Button type="callback_data" data="ok" style="link">
                        OK
                    </Button>
                </ButtonRow>
                <Animation fileId="anim_1" />
                <Audio fileId="aud_1" />
                <Document fileId="doc_1" />
                <Img fileId="pho_1" />
                <Video fileId="vid_1" />
                <Voice fileId="voi_1" />
                <Thinking>Thinking...</Thinking>
            </>
        );

        const msg = render(tree, { draft: true });
        const emittedTypes = new Set(msg.blocks?.map((b) => b.type));
        const expectedTypes = [
            'paragraph',
            'heading',
            'pre',
            'footer',
            'divider',
            'mathematical_expression',
            'anchor',
            'list',
            'blockquote',
            'expandable_blockquote',
            'pullquote',
            'collage',
            'slideshow',
            'table',
            'details',
            'map',
            'buttons',
            'animation',
            'audio',
            'document',
            'photo',
            'video',
            'voice_note',
            'thinking',
        ] as const;

        for (const t of expectedTypes) {
            expect(emittedTypes.has(t)).toBe(true);
        }

        // Bot API 10.5: InputRichBlockExpandableBlockQuotation uses `blocks`, not `text`
        const expQuote = msg.blocks?.find((b) => b.type === 'expandable_blockquote');
        expect(expQuote).toBeDefined();
        expect('blocks' in expQuote!).toBe(true);
        expect('text' in expQuote!).toBe(false);

        // Bot API 10.3: InputRichBlockTable.is_compact
        const table = msg.blocks?.find((b) => b.type === 'table');
        expect(table && 'is_compact' in table ? table.is_compact : undefined).toBe(true);

        // Bot API 10.3: tg://document?id= in renderHtml()
        const htmlRes = renderHtml(tree, { draft: true });
        expect(htmlRes.html).toContain('tg://document?id=');
    });

    it('enforces InputRichBlockMap Bot API 10.5 zoom (0..24), dimensions, and caption', () => {
        const minZoom = render(<Map lat={0} long={0} zoom={0} />);
        expect(minZoom.blocks?.[0]).toEqual({
            type: 'map',
            location: { latitude: 0, longitude: 0 },
            zoom: 0,
        });

        const maxZoom = render(
            <Map lat={55.75} long={37.61} zoom={24} width={600} height={400} caption="Center" />,
        );
        expect(maxZoom.blocks?.[0]).toEqual({
            type: 'map',
            location: { latitude: 55.75, longitude: 37.61 },
            zoom: 24,
            width: 600,
            height: 400,
            caption: { text: 'Center' },
        });

        const figMap = render(
            <Figure>
                <Map lat={10} long={20} zoom={12} width={500} height={500} />
                <Figcaption>
                    Venue<Cite>OSM</Cite>
                </Figcaption>
            </Figure>,
        );
        expect(figMap.blocks?.[0]).toEqual({
            type: 'map',
            location: { latitude: 10, longitude: 20 },
            zoom: 12,
            width: 500,
            height: 500,
            caption: { text: 'Venue', credit: 'OSM' },
        });

        // Invalid zoom bounds
        expect(() => render(<Map lat={0} long={0} zoom={-1} />)).toThrow(RichValidationError);
        expect(() => render(<Map lat={0} long={0} zoom={25} />)).toThrow(RichValidationError);
        expect(() => render(<Map lat={0} long={0} zoom={12.5} />)).toThrow(RichValidationError);

        // Invalid width/height bounds, sum > 10000, ratio > 20
        expect(() => render(<Map lat={0} long={0} width={-1} />)).toThrow(RichValidationError);
        expect(() => render(<Map lat={0} long={0} height={10001} />)).toThrow(RichValidationError);
        expect(() => render(<Map lat={0} long={0} width={6000} height={4001} />)).toThrow(
            RichValidationError,
        );
        expect(() => render(<Map lat={0} long={0} width={2100} height={100} />)).toThrow(
            RichValidationError,
        );
        expect(() =>
            render(
                <Figure>
                    <Map lat={0} long={0} caption="A" />
                    <Figcaption>B</Figcaption>
                </Figure>,
            ),
        ).toThrow(RichValidationError);
    });

    it('enforces RichMessageButton and InputRichBlockButtons pre-flight validation', () => {
        // Empty ButtonRow & >8 buttons
        expect(() => render(<ButtonRow>{[]}</ButtonRow>)).toThrow(RichValidationError);
        expect(() =>
            render(
                <ButtonRow>
                    {Array.from({ length: 9 }, (_, i) => (
                        <Button type="callback_data" data={`b${i}`}>
                            {`B${i}`}
                        </Button>
                    ))}
                </ButtonRow>,
            ),
        ).toThrow(RichValidationError);

        // 8 buttons succeeds
        const eightOk = render(
            <ButtonRow>
                {Array.from({ length: 8 }, (_, i) => (
                    <Button type="callback_data" data={`b${i}`}>
                        {`B${i}`}
                    </Button>
                ))}
            </ButtonRow>,
        );
        expect(eightOk.blocks?.[0]?.type).toBe('buttons');

        // Empty button text
        expect(() =>
            render(
                <ButtonRow>
                    <Button type="callback_data" data="x">
                        {''}
                    </Button>
                </ButtonRow>,
            ),
        ).toThrow(RichValidationError);

        // Button text allows Emoji and Time, rejects Bold/Code/Link
        const richLabelBtn = render(
            <ButtonRow>
                <Button type="callback_data" data="ping">
                    <Emoji id="5368324170671202286">🔥</Emoji> At{' '}
                    <Time unix={1700000000} format="t" />
                </Button>
            </ButtonRow>,
        );
        expect(richLabelBtn.blocks?.[0]?.type).toBe('buttons');

        expect(() =>
            render(
                <ButtonRow>
                    <Button type="callback_data" data="x">
                        <Bold>No bold</Bold>
                    </Button>
                </ButtonRow>,
            ),
        ).toThrow(RichValidationError);
        expect(() =>
            render(
                <ButtonRow>
                    <Button type="callback_data" data="x">
                        <Code>No code</Code>
                    </Button>
                </ButtonRow>,
            ),
        ).toThrow(RichValidationError);
        expect(() =>
            render(
                <ButtonRow>
                    <Button type="callback_data" data="x">
                        <Link url="https://example.com">No link</Link>
                    </Button>
                </ButtonRow>,
            ),
        ).toThrow(RichValidationError);

        // callback_data 1..64 UTF-8 bytes
        expect(() =>
            render(
                <ButtonRow>
                    <Button type="callback_data" data="">
                        Empty
                    </Button>
                </ButtonRow>,
            ),
        ).toThrow(RichValidationError);
        expect(() =>
            render(
                <ButtonRow>
                    <Button type="callback_data" data={'a'.repeat(65)}>
                        Too long ASCII
                    </Button>
                </ButtonRow>,
            ),
        ).toThrow(RichValidationError);
        expect(() =>
            render(
                <ButtonRow>
                    <Button type="callback_data" data={'😀'.repeat(17)}>
                        Too long UTF-8
                    </Button>
                </ButtonRow>,
            ),
        ).toThrow(RichValidationError);

        const max64 = render(
            <ButtonRow>
                <Button type="callback_data" data={'a'.repeat(64)}>
                    Max 64
                </Button>
            </ButtonRow>,
        );
        expect(max64.blocks?.[0]?.type).toBe('buttons');

        // URL, web_app, login_url scheme checks
        expect(() =>
            render(
                <ButtonRow>
                    <Button type="url" url="">
                        Empty URL
                    </Button>
                </ButtonRow>,
            ),
        ).toThrow(RichValidationError);
        expect(() =>
            render(
                <ButtonRow>
                    <Button type="url" url="javascript:alert(1)">
                        XSS
                    </Button>
                </ButtonRow>,
            ),
        ).toThrow(TelegramSecurityError);
        expect(() =>
            render(
                <ButtonRow>
                    <Button type="login_url" url="http://example.com/auth">
                        HTTP Login
                    </Button>
                </ButtonRow>,
            ),
        ).toThrow(RichValidationError);
        expect(() =>
            render(
                <ButtonRow>
                    <Button type="web_app" url="http://example.com/app">
                        HTTP WebApp
                    </Button>
                </ButtonRow>,
            ),
        ).toThrow(RichValidationError);

        // style="link" only allowed on callback_data
        expect(() =>
            render(
                <ButtonRow>
                    <Button type="url" url="https://example.com" style="link">
                        Link style on URL
                    </Button>
                </ButtonRow>,
            ),
        ).toThrow(RichValidationError);
        expect(() =>
            render(
                <ButtonRow>
                    <Button type="copy_text" text="">
                        Empty copy
                    </Button>
                </ButtonRow>,
            ),
        ).toThrow(RichValidationError);
    });

    it('preserves is_rtl and skip_entity_detection in renderHtml() and render()', () => {
        const plain = renderHtml(<P>Hello</P>);
        expect(plain).toEqual({ html: '<p>Hello</p>' });

        const withFlags = renderHtml(<P>שלום</P>, {
            isRtl: true,
            skipEntityDetection: true,
        });
        expect(withFlags).toEqual({
            html: '<p>שלום</p>',
            is_rtl: true,
            skip_entity_detection: true,
        });

        const blocksWithFlags = render(<P>שלום</P>, {
            isRtl: true,
            skipEntityDetection: true,
        });
        expect(blocksWithFlags.is_rtl).toBe(true);
        expect(blocksWithFlags.skip_entity_detection).toBe(true);
    });
});
