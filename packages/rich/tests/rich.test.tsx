/** @jsxImportSource @teleframe/view/rich */
import { describe, expect, it } from 'bun:test';
import {
    Animation,
    Aside,
    Audio,
    Blockquote,
    Bold,
    Button,
    ButtonRow,
    Cite,
    Document,
    Figcaption,
    Figure,
    Footer,
    H1,
    H3,
    Hr,
    Img,
    Li,
    Link,
    Mark,
    Ol,
    P,
    RawHtml,
    RichValidationError,
    Sub,
    Sup,
    TelegramSecurityError,
    Thinking,
    Ul,
    Video,
    Voice,
    render,
    renderHtml,
    renderToString,
} from '../lib';

describe('@teleframe/view/rich — Core Blocks, Media, Buttons & Drafts', () => {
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

    it('rejects attach prop, attach:// URL scheme, and RawHtml in blocks mode', () => {
        expect(() => render(<Img attach="./local.png" />)).toThrow(RichValidationError);
        expect(() => render(<Img url="attach://file1" />)).toThrow(RichValidationError);
        expect(() => render(<Img url="javascript:alert(1)" />)).toThrow(TelegramSecurityError);

        const raw = <RawHtml html="<p>Trusted <b>HTML</b></p>" />;
        expect(renderToString(raw)).toBe('<p>Trusted <b>HTML</b></p>');
        expect(() => render(raw)).toThrow(RichValidationError);
    });

    it('compiles buttons and enforces draft mode for Thinking', () => {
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
        expect(msg.blocks?.[0]?.type).toBe('buttons');

        const draftTree = (
            <>
                {Thinking({ children: <P>Step 1</P> })}
                <P>Final</P>
            </>
        );
        expect(() => render(draftTree)).toThrow(RichValidationError);
        expect(() => renderHtml(draftTree)).toThrow(RichValidationError);
        expect(render(draftTree, { draft: true }).blocks?.[0]).toEqual({
            type: 'thinking',
            text: 'Step 1',
        });
        expect(() =>
            render(Thinking({ children: Thinking({ children: <P>Nested</P> }) }), { draft: true }),
        ).toThrow(RichValidationError);
    });
});
