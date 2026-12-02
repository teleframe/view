/** @jsxImportSource @teleframe/view/rich */
import { describe, expect, it } from 'bun:test';
import {
    Aside,
    Blockquote,
    Button,
    ButtonRow,
    Cite,
    Img,
    P,
    render,
    renderHtml,
    renderToString,
    RichValidationError,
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

    it('renders task list <checkbox> intrinsic into <input type="checkbox"> and preserves <cite> formatting', () => {
        const tree = (
            <>
                <ul>
                    <li>
                        <checkbox checked />
                        Done
                    </li>
                    <li>
                        <checkbox />
                        Todo
                    </li>
                </ul>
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
        expect(html).toContain('<li><input type="checkbox" checked>Done</li>');
        expect(html).toContain('<li><input type="checkbox">Todo</li>');
        expect(html).toContain('<cite><b>Author</b></cite>');
    });
});
