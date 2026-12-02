/** @jsxImportSource @teleframe/view/rich */
import { describe, expect, it } from 'bun:test';
import { Bold, Document, Img, P, render, renderHtml, RichLimitError } from '../lib';

describe('packages/rich limits enforcement', () => {
    it('enforces 32 768 UTF-8 byte boundary on multi-byte characters', () => {
        // '🔥' is 4 bytes in UTF-8
        const okText = '🔥'.repeat(8192); // 32768 bytes
        expect(() => render(<P>{okText}</P>)).not.toThrow();

        const overText = '🔥'.repeat(8192) + 'a'; // 32769 bytes
        try {
            render(<P>{overText}</P>);
            throw new Error('Expected RichLimitError');
        } catch (err) {
            expect(err instanceof RichLimitError).toBe(true);
            expect((err as RichLimitError).limitType).toBe('utf8_bytes');
        }
    });

    it('enforces 500 block limit', () => {
        const blocks500 = Array.from({ length: 500 }, (_, i) => <P key={i}>x</P>);
        expect(() => render(<>{blocks500}</>)).not.toThrow();

        const blocks501 = Array.from({ length: 501 }, (_, i) => <P key={i}>x</P>);
        try {
            render(<>{blocks501}</>);
            throw new Error('Expected RichLimitError');
        } catch (err) {
            expect(err instanceof RichLimitError).toBe(true);
            expect((err as RichLimitError).limitType).toBe('blocks');
        }
    });

    it('enforces 16 nesting levels (root = 0)', () => {
        let okNode: any = 'leaf';
        for (let i = 0; i < 15; i++) {
            okNode = <Bold>{okNode}</Bold>;
        }
        expect(() => render(<P>{okNode}</P>)).not.toThrow(); // P is depth 1, 15 Bolds -> 16

        let deepNode: any = 'leaf';
        for (let i = 0; i < 16; i++) {
            deepNode = <Bold>{deepNode}</Bold>;
        }
        try {
            render(<P>{deepNode}</P>); // depth 17 > 16
            throw new Error('Expected RichLimitError');
        } catch (err) {
            expect(err instanceof RichLimitError).toBe(true);
            expect((err as RichLimitError).limitType).toBe('nesting');
        }
    });

    it('enforces 50 media limit counting both url media and deduped (mediaType, fileId)', () => {
        // 25 url images + 25 unique fileId images = 50 (plus 1 duplicate fileId that doesn't add to limit)
        const okMedia = [
            ...Array.from({ length: 25 }, (_, i) => (
                <Img key={`u${i}`} url={`https://example.com/${i}.png`} />
            )),
            ...Array.from({ length: 25 }, (_, i) => <Img key={`f${i}`} fileId={`id_${i}`} />),
            <Img key="dup" fileId="id_0" />,
        ];
        expect(() => renderHtml(<>{okMedia}</>)).not.toThrow();

        // Same fileId as Document counts as another (mediaType, fileId) -> 51st slot -> throws
        const overMedia = [...okMedia, <Document key="doc" fileId="id_0" />];
        try {
            renderHtml(<>{overMedia}</>);
            throw new Error('Expected RichLimitError');
        } catch (err) {
            expect(err instanceof RichLimitError).toBe(true);
            expect((err as RichLimitError).limitType).toBe('media');
        }
    });
});
