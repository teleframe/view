/** @jsxImportSource @teleframe/view/rich */
import { describe, expect, it } from 'bun:test';
import {
    Anchor,
    Animation,
    Aside,
    Audio,
    Blockquote,
    Bold,
    Button,
    ButtonRow,
    Caption,
    Cite,
    Code,
    CodeBlock,
    Collage,
    Details,
    Document,
    Emoji,
    Figcaption,
    Figure,
    Footer,
    H1,
    H2,
    H3,
    H4,
    H5,
    H6,
    Hr,
    Img,
    Italic,
    Li,
    Link,
    Map,
    Mark,
    Math,
    MathBlock,
    Ol,
    P,
    Pre,
    RawHtml,
    Reference,
    RichLimitError,
    RichValidationError,
    Slideshow,
    Spoiler,
    Strike,
    Sub,
    Summary,
    Sup,
    Table,
    Td,
    TeleframeError,
    TelegramSecurityError,
    Th,
    Thinking,
    Time,
    Tr,
    Ul,
    Underline,
    User,
    Video,
    Voice,
    buildRichIR,
    render,
    renderHtml,
    renderToString,
} from '../lib';

describe('@teleframe/view/rich — Rich Messages (Stage 1 & Stage 2)', () => {
    it('renders empty and whitespace-only trees cleanly', () => {
        expect(render(null)).toEqual({ blocks: [] });
        expect(render('   \n\t  ')).toEqual({ blocks: [] });
        expect(renderHtml(null)).toEqual({ html: '' });
        expect(renderToString(undefined)).toBe('');
    });

    it('compiles headings, paragraphs, dividers, footers, quotes, and lists to blocks and HTML', () => {
        const tree = (
            <>
                <H1>Main Title</H1>
                <H3>Subtitle</H3>
                <P>
                    Hello <Bold>world</Bold>, <Mark>marked</Mark>, H<Sub>2</Sub>O, x<Sup>2</Sup>,{' '}
                    <Link href="#sec-1">jump</Link>.
                </P>
                <Hr />
                <Blockquote expandable>
                    Quoted paragraph
                    <Cite>Author Name</Cite>
                </Blockquote>
                <Aside>Pull quote text</Aside>
                <Ul>
                    <Li checked>First task</Li>
                    <Li>
                        Second item
                        <Ol start={3} type="a" reversed>
                            <Li value={3}>Nested item</Li>
                        </Ol>
                    </Li>
                </Ul>
                <Footer>
                    Source: <Cite>Telegram Bot API</Cite>
                </Footer>
            </>
        );

        const msg = render(tree, { isRtl: true, skipEntityDetection: true });
        expect(msg.is_rtl).toBe(true);
        expect(msg.skip_entity_detection).toBe(true);
        expect((msg.blocks ?? []).map((b) => b.type)).toEqual([
            'heading',
            'heading',
            'paragraph',
            'divider',
            'expandable_blockquote',
            'pullquote',
            'list',
            'footer',
        ]);

        const htmlRes = renderHtml(tree);
        expect(htmlRes.media).toBeUndefined();
        expect(htmlRes.html).toContain('<h1>Main Title</h1>');
        expect(htmlRes.html).toContain('<mark>marked</mark>');
        expect(htmlRes.html).toContain('<sub>2</sub>');
        expect(htmlRes.html).toContain('<sup>2</sup>');
        expect(htmlRes.html).toContain('<a href="#sec-1">jump</a>');
        expect(htmlRes.html).toContain('<blockquote expandable>');
        expect(htmlRes.html).toContain('<ol start="3" type="a" reversed>');
    });

    it('deduplicates media fileId by (mediaType, fileId) pair and rejects fileId in renderToString', () => {
        const tree = (
            <>
                <Figure>
                    <Img fileId="AgAC_PHOTO_1" spoiler />
                    <Figcaption>First photo</Figcaption>
                </Figure>
                <Img fileId="AgAC_PHOTO_1" />
                <Document fileId="AgAC_PHOTO_1" />
                <Video url="https://example.com/clip.mp4" />
                <Audio fileId="CQAC_AUDIO_1" />
                <Voice fileId="AwAC_VOICE_1" />
                <Animation fileId="CgAC_ANIM_1" />
            </>
        );

        const htmlRes = renderHtml(tree);
        expect(htmlRes.media).toEqual([
            { id: 'm_0', media: { type: 'photo', media: 'AgAC_PHOTO_1' } },
            { id: 'm_1', media: { type: 'document', media: 'AgAC_PHOTO_1' } },
            { id: 'm_2', media: { type: 'audio', media: 'CQAC_AUDIO_1' } },
            { id: 'm_3', media: { type: 'voice_note', media: 'AwAC_VOICE_1' } },
            { id: 'm_4', media: { type: 'animation', media: 'CgAC_ANIM_1' } },
        ]);
        expect(htmlRes.html).toContain('<img src="tg://photo?id=m_0" tg-spoiler>');
        expect(htmlRes.html).toContain('<tg-document src="tg://document?id=m_1">');
        expect(htmlRes.html).toContain('<video src="https://example.com/clip.mp4">');

        expect(() => renderToString(tree)).toThrow(RichValidationError);
        expect(renderToString(<Img url="https://example.com/pic.jpg" />)).toBe(
            '<img src="https://example.com/pic.jpg">',
        );
    });

    it('rejects attach prop and attach:// URL scheme in Stage 1', () => {
        expect(() => render(<Img attach="./local.png" />)).toThrow(RichValidationError);
        expect(() => render(<Img url="attach://file1" />)).toThrow(RichValidationError);
        expect(() => render(<Img url="javascript:alert(1)" />)).toThrow(TelegramSecurityError);
    });

    it('handles RawHtml in renderHtml/renderToString and rejects it in render()', () => {
        const tree = <RawHtml html="<p>Trusted <b>HTML</b></p>" />;
        expect(renderToString(tree)).toBe('<p>Trusted <b>HTML</b></p>');
        expect(() => render(tree)).toThrow(RichValidationError);
    });

    it('compiles buttons with all attributes in blocks and HTML', () => {
        const tree = (
            <ButtonRow align="center">
                <Button type="url" style="primary" url="https://t.me">
                    Open
                </Button>
                <Button type="callback_data" style="success" data="act:1">
                    Confirm
                </Button>
                <Button
                    type="switch_inline_query_chosen_chat"
                    query="hello"
                    allowUserChats
                    allowGroupChats
                >
                    Share
                </Button>
                <Button type="disabled" style="danger">
                    Locked
                </Button>
            </ButtonRow>
        );

        const msg = render(tree);
        expect(msg.blocks).toEqual([
            {
                type: 'buttons',
                align: 'center',
                buttons: [
                    { text: 'Open', style: 'primary', url: 'https://t.me' },
                    { text: 'Confirm', style: 'success', callback_data: 'act:1' },
                    {
                        text: 'Share',
                        switch_inline_query_chosen_chat: {
                            query: 'hello',
                            allow_user_chats: true,
                            allow_group_chats: true,
                        },
                    },
                    { text: 'Locked', style: 'danger', disabled: {} },
                ],
            },
        ]);
    });

    it('enforces draft mode for Thinking', () => {
        const draftTree = (
            <>
                {Thinking({ children: <P>Analyzing step 1...</P> })}
                <P>Final answer</P>
            </>
        );

        expect(() => render(draftTree)).toThrow(RichValidationError);
        expect(() => renderHtml(draftTree)).toThrow(RichValidationError);

        const renderedDraft = render(draftTree, { draft: true });
        expect(renderedDraft.blocks?.[0]).toEqual({
            type: 'thinking',
            text: 'Analyzing step 1...',
        });

        // Nested Thinking is always invalid
        expect(() =>
            render(
                Thinking({
                    children: Thinking({ children: <P>Nested</P> }),
                }),
                { draft: true },
            ),
        ).toThrow(RichValidationError);
    });

    it('enforces UTF-8 32768 byte limit, 500 blocks, 50 media, and 16 nesting levels', () => {
        // Exact 32,768 UTF-8 bytes with multi-byte Cyrillic characters (2 bytes each) passes
        const exactText = 'а'.repeat(16_384);
        expect(() => render(<P>{exactText}</P>)).not.toThrow();

        // 32,769 bytes throws RichLimitError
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

        // 500 blocks passes, 501 fails
        const fiveHundred = Array.from({ length: 500 }, (_, i) => <P key={i}>Item {i}</P>);
        expect(() => render(fiveHundred)).not.toThrow();
        expect(() => render([...fiveHundred, <P>Overflow</P>])).toThrow(RichLimitError);

        // 50 media limit (deduplicated fileIds share 1 slot)
        const fiftyMedia = Array.from({ length: 50 }, (_, i) => (
            <Img key={i} fileId={`file_${i}`} />
        ));
        expect(() => render([...fiftyMedia, <Img fileId="file_0" />])).not.toThrow();
        expect(() => render([...fiftyMedia, <Img fileId="file_50" />])).toThrow(RichLimitError);

        // Nesting depth > 16 fails
        let deep: unknown = 'leaf';
        for (let i = 0; i < 17; i++) {
            deep = <Bold>{deep}</Bold>;
        }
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
        // <caption> and <summary> are always emitted first inside <table> and <details>
        expect(html).toContain(
            '<table bordered striped compact><caption>Pricing Table</caption><tr>',
        );
        expect(html).toContain('<details open><summary>Click to expand</summary><p>');
        expect(html).toContain('<tg-reference name="fn-1">[1]</tg-reference>');
        expect(html).toContain('<tg-map lat="59.3293" long="18.0686" zoom="12"></tg-map>');
    });

    it('validates table column limits (20 max with colspan/rowspan), caption/summary conflicts, and map bounds', () => {
        // 20 columns with rowspan + colspan passes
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

        // 21 columns fails with RichLimitError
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

        // Rowspan exceeding table rows fails
        expect(() =>
            render(
                <Table>
                    <Tr>
                        <Td rowspan={2}>Overflow</Td>
                    </Tr>
                </Table>,
            ),
        ).toThrow(RichValidationError);

        // Conflicting caption prop and <Caption> child fails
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

        // Conflicting summary prop and <Summary> child fails
        expect(() =>
            render(
                <Details summary="A">
                    <Summary>B</Summary>
                    <P>Body</P>
                </Details>,
            ),
        ).toThrow(RichValidationError);

        // Out-of-bounds map coordinates
        expect(() => render(Map({ lat: 91, long: 0 }))).toThrow(RichValidationError);
        expect(() => render(Map({ lat: 0, long: 181 }))).toThrow(RichValidationError);
        expect(() => render(Map({ lat: 0, long: 0, zoom: 25 }))).toThrow(RichValidationError);

        // Formatting inside Code or Math fails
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
