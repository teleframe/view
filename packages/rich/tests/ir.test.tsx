/** @jsxImportSource @teleframe/view/rich */
import { describe, expect, it } from 'bun:test';
import {
    Animation,
    Audio,
    Document,
    Img,
    P,
    RawHtml,
    render,
    renderHtml,
    renderToString,
    RichValidationError,
    Video,
    Voice,
} from '../lib';

describe('packages/rich IR & media deduplication', () => {
    it('evaluates functional components once across blocks and html targets', () => {
        let count = 0;
        const Counter = () => {
            count++;
            return <P>Call #{count}</P>;
        };
        const res = render(<Counter />);
        expect(count).toBe(1);
        expect(res.blocks).toEqual([{ type: 'paragraph', text: 'Call #1' }]);
    });

    it('returns empty blocks and empty html for empty or whitespace-only trees', () => {
        expect(render(null)).toEqual({ blocks: [] });
        expect(render('   \n\t  ')).toEqual({ blocks: [] });
        expect(renderHtml(null)).toEqual({ html: '' });
        expect(renderToString('   ')).toBe('');
    });

    it('deduplicates fileId by (mediaType, fileId) composite key', () => {
        const tree = (
            <>
                <Img fileId="shared_id" />
                <Img fileId="shared_id" />
                <Document fileId="shared_id" />
                <Video url="https://example.com/v.mp4" />
                <Audio fileId="aud_1" />
                <Voice fileId="voi_1" />
                <Animation fileId="ani_1" />
            </>
        );

        const res = renderHtml(tree);
        expect(res.media).toEqual([
            { id: 'm_0', media: { type: 'photo', media: 'shared_id' } },
            { id: 'm_1', media: { type: 'document', media: 'shared_id' } },
            { id: 'm_2', media: { type: 'audio', media: 'aud_1' } },
            { id: 'm_3', media: { type: 'voice_note', media: 'voi_1' } },
            { id: 'm_4', media: { type: 'animation', media: 'ani_1' } },
        ]);
        expect(res.html).toContain('src="tg://photo?id=m_0"');
        expect(res.html).toContain('src="tg://document?id=m_1"');
        expect(res.html).toContain('src="https://example.com/v.mp4"');
    });

    it('rejects attach prop and attach:// scheme on Stage 1 with RichValidationError', () => {
        expect(() => render(<Img attach={new Uint8Array([1, 2])} />)).toThrow(RichValidationError);
        expect(() => render(<Img url="attach://local.png" />)).toThrow(RichValidationError);
        expect(() => renderHtml(<Img url="ftp://example.com/a.png" />)).toThrow(
            RichValidationError,
        );
    });

    it('allows RawHtml in renderHtml/renderToString and rejects it in render() blocks mode', () => {
        expect(renderToString(<RawHtml html="<b>Trusted</b>" />)).toBe('<b>Trusted</b>');
        expect(() => render(<RawHtml html="<b>Trusted</b>" />)).toThrow(RichValidationError);
    });
});
