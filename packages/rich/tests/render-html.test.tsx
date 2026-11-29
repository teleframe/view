/** @jsxImportSource @teleframe/view/rich */
import { describe, expect, it } from 'bun:test';
import {
    Aside,
    Blockquote,
    Button,
    ButtonRow,
    Img,
    P,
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
});
