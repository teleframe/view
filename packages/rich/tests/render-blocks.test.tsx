/** @jsxImportSource @teleframe/view/rich */
import { describe, expect, it } from 'bun:test';
import {
    Aside,
    Blockquote,
    Bold,
    Button,
    ButtonRow,
    Cite,
    CodeBlock,
    Figcaption,
    Figure,
    Footer,
    H1,
    Hr,
    Img,
    Li,
    Mark,
    Ol,
    P,
    render,
    Sub,
    Sup,
    Ul,
} from '../lib';

describe('packages/rich Stage 1 blocks renderer', () => {
    it('compiles headings, paragraphs, dividers, footers, lists, and code blocks', () => {
        const msg = render(
            <>
                <H1>Title</H1>
                <P>
                    Text with <Mark>mark</Mark>, <Sub>sub</Sub>, and <Sup>sup</Sup>.
                </P>
                <Hr />
                <CodeBlock language="ts">const x = 1;</CodeBlock>
                <Ul>
                    <Li>Item A</Li>
                </Ul>
                <Ol start={2}>
                    <Li>Item B</Li>
                </Ol>
                <Footer>Footer note</Footer>
            </>,
            { isRtl: true, skipEntityDetection: true },
        );

        expect(msg.is_rtl).toBe(true);
        expect(msg.skip_entity_detection).toBe(true);
        expect(msg.blocks?.[0]).toEqual({
            type: 'heading',
            size: 1,
            text: 'Title',
        });
        expect(msg.blocks?.[1]).toEqual({
            type: 'paragraph',
            text: [
                'Text with ',
                { type: 'marked', text: 'mark' },
                ', ',
                { type: 'subscript', text: 'sub' },
                ', and ',
                { type: 'superscript', text: 'sup' },
                '.',
            ],
        });
        expect(msg.blocks?.[2]).toEqual({ type: 'divider' });
        expect(msg.blocks?.[3]).toEqual({
            type: 'pre',
            text: 'const x = 1;',
            language: 'ts',
        });
        expect(msg.blocks?.[4]).toEqual({
            type: 'list',
            items: [{ blocks: [{ type: 'paragraph', text: 'Item A' }] }],
        });
        expect(msg.blocks?.[5]).toEqual({
            type: 'list',
            items: [{ blocks: [{ type: 'paragraph', text: 'Item B' }], value: 2, type: '1' }],
        });
        expect(msg.blocks?.[6]).toEqual({ type: 'footer', text: 'Footer note' });
    });

    it('compiles Blockquote, Aside with Cite, Figure with Figcaption, and ButtonRow', () => {
        const msg = render(
            <>
                <Blockquote expandable>
                    <P>Quote body</P>
                    <Cite>Author</Cite>
                </Blockquote>
                <Aside>
                    <P>Pull quote</P>
                </Aside>
                <Figure>
                    <Img url="https://example.com/a.jpg" spoiler />
                    <Figcaption>
                        <Bold>Photo</Bold> caption
                    </Figcaption>
                </Figure>
                <ButtonRow align="center">
                    <Button type="url" style="primary" url="https://t.me">
                        Open
                    </Button>
                </ButtonRow>
            </>,
        );

        expect(msg.blocks?.[0]).toEqual({
            type: 'expandable_blockquote',
            blocks: [{ type: 'paragraph', text: 'Quote body' }],
            credit: 'Author',
        });
        expect(msg.blocks?.[1]).toEqual({
            type: 'pullquote',
            text: 'Pull quote',
        });
        expect(msg.blocks?.[2]).toEqual({
            type: 'photo',
            photo: {
                type: 'photo',
                media: 'https://example.com/a.jpg',
                has_spoiler: true,
            },
            caption: {
                text: [{ type: 'bold', text: 'Photo' }, ' caption'],
            },
        });
        expect(msg.blocks?.[3]).toEqual({
            type: 'buttons',
            align: 'center',
            buttons: [{ text: 'Open', style: 'primary', url: 'https://t.me' }],
        });
    });
});
