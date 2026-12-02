/** @jsxImportSource @teleframe/view/rich */
import { describe, expect, it } from 'bun:test';
import {
    Aside,
    Blockquote,
    Button,
    ButtonRow,
    Cite,
    Img,
    Li,
    Ol,
    P,
    render,
    renderHtml,
    renderToString,
    RichValidationError,
    Ul,
} from '../lib';

describe('packages/rich HTML renderer', () => {
    it('omits media when only HTTP/HTTPS URLs are used and allows renderToString', () => {
        const tree = (
            <>
                <P>Hello</P>
                <Img url="https://example.com/pic.png" spoiler />
                <Aside>
                    <P>Note</P>
                </Aside>
                <Blockquote expandable>
                    <P>Details</P>
                </Blockquote>
                <ButtonRow align="right">
                    <Button type="callback_data" data="ok" forwardText="Fwd" requestWriteAccess>
                        Confirm
                    </Button>
                </ButtonRow>
            </>
        );

        const res = renderHtml(tree);
        expect(res.media).toBeUndefined();
        expect(res.html).toContain('<img src="https://example.com/pic.png" tg-spoiler>');
        expect(res.html).toContain('<aside><p>Note</p></aside>');
        expect(res.html).toContain('<blockquote expandable><p>Details</p></blockquote>');
        expect(res.html).toContain('forward-text="Fwd" request-write-access');
        expect(renderToString(tree)).toBe(res.html);
    });

    it('throws RichValidationError in renderToString when fileId media is present', () => {
        expect(() => renderToString(<Img fileId="abc_123" />)).toThrow(RichValidationError);
    });

    it('renders task list <checkbox> elements into <ul><li><input type="checkbox">...</li></ul> and preserves <cite> formatting', () => {
        const tree = (
            <>
                <checkbox checked>Done</checkbox>
                <checkbox>Todo</checkbox>
                <Blockquote>
                    <P>Quote</P>
                    <Cite>
                        <b>Author</b>
                    </Cite>
                </Blockquote>
            </>
        );

        const ast = render(tree);
        expect(ast.blocks?.[0]).toEqual({
            type: 'list',
            items: [
                {
                    blocks: [{ type: 'paragraph', text: 'Done' }],
                    has_checkbox: true,
                    is_checked: true,
                },
                {
                    blocks: [{ type: 'paragraph', text: 'Todo' }],
                    has_checkbox: true,
                },
            ],
        });

        const html = renderToString(tree);
        expect(html).toContain(
            '<ul><li><input type="checkbox" checked>Done</li><li><input type="checkbox">Todo</li></ul>',
        );
        expect(html).toContain('<cite><b>Author</b></cite>');
    });

    it('populates item.value and item.type for ordered lists across default, start, reversed, and explicit value', () => {
        const defaultOl = render(
            <Ol>
                <Li>One</Li>
                <Li>Two</Li>
            </Ol>,
        );
        expect(defaultOl.blocks?.[0]).toEqual({
            type: 'list',
            items: [
                { blocks: [{ type: 'paragraph', text: 'One' }], value: 1, type: '1' },
                { blocks: [{ type: 'paragraph', text: 'Two' }], value: 2, type: '1' },
            ],
        });

        const customOl = render(
            <Ol start={5} type="a" reversed>
                <Li>Fifth</Li>
                <Li value={3}>Third</Li>
                <Li>Second</Li>
            </Ol>,
        );
        expect(customOl.blocks?.[0]).toEqual({
            type: 'list',
            items: [
                { blocks: [{ type: 'paragraph', text: 'Fifth' }], value: 5, type: 'a' },
                { blocks: [{ type: 'paragraph', text: 'Third' }], value: 3, type: 'a' },
                { blocks: [{ type: 'paragraph', text: 'Second' }], value: 2, type: 'a' },
            ],
        });
    });

    it('groups consecutive <checkbox> items, splits on interruptions, and compiles <p> children', () => {
        const tree = (
            <>
                <checkbox checked>First</checkbox>
                <checkbox>Second</checkbox>
                <P>Separator</P>
                <checkbox checked>
                    <P>Third A</P>
                    <P>Third B</P>
                </checkbox>
                <Ul>
                    <Li>
                        <P>Li A</P>
                        <P>Li B</P>
                    </Li>
                </Ul>
                <Blockquote>
                    <checkbox checked>Quoted task</checkbox>
                </Blockquote>
            </>
        );

        const ast = render(tree);
        expect(ast.blocks).toEqual([
            {
                type: 'list',
                items: [
                    {
                        blocks: [{ type: 'paragraph', text: 'First' }],
                        has_checkbox: true,
                        is_checked: true,
                    },
                    {
                        blocks: [{ type: 'paragraph', text: 'Second' }],
                        has_checkbox: true,
                    },
                ],
            },
            { type: 'paragraph', text: 'Separator' },
            {
                type: 'list',
                items: [
                    {
                        blocks: [
                            { type: 'paragraph', text: 'Third A' },
                            { type: 'paragraph', text: 'Third B' },
                        ],
                        has_checkbox: true,
                        is_checked: true,
                    },
                ],
            },
            {
                type: 'list',
                items: [
                    {
                        blocks: [
                            { type: 'paragraph', text: 'Li A' },
                            { type: 'paragraph', text: 'Li B' },
                        ],
                    },
                ],
            },
            {
                type: 'blockquote',
                blocks: [
                    {
                        type: 'list',
                        items: [
                            {
                                blocks: [{ type: 'paragraph', text: 'Quoted task' }],
                                has_checkbox: true,
                                is_checked: true,
                            },
                        ],
                    },
                ],
            },
        ]);

        const html = renderToString(tree);
        expect(html).toBe(
            '<ul><li><input type="checkbox" checked>First</li><li><input type="checkbox">Second</li></ul>' +
                '<p>Separator</p>' +
                '<ul><li><input type="checkbox" checked><p>Third A</p><p>Third B</p></li></ul>' +
                '<ul><li><p>Li A</p><p>Li B</p></li></ul>' +
                '<blockquote><ul><li><input type="checkbox" checked>Quoted task</li></ul></blockquote>',
        );
    });
});
