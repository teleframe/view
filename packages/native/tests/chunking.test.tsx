/** @jsxImportSource @teleframe/view/native */
/**
 * @fileoverview Tests for UTF-16-safe message chunking and HTML chunk serialization.
 */

import { describe, expect, test } from 'bun:test';
import {
    Bold,
    CodeBlock,
    Emoji,
    Italic,
    Link,
    renderChunks,
    renderHtmlChunks,
    splitRenderedMessage,
    TelegramValidationError,
    Time,
} from '../lib';

describe('Native message chunking', () => {
    test('returns empty array for empty message and single chunk for empty caption', () => {
        expect(splitRenderedMessage({ text: '', entities: [] })).toEqual([]);
        expect(splitRenderedMessage({ text: '', entities: [] }, { target: 'caption' })).toEqual([
            { text: '', entities: [] },
        ]);
    });

    test('throws TelegramValidationError for invalid maxLength values', () => {
        const rendered = { text: 'hello', entities: [] };
        expect(() => splitRenderedMessage(rendered, { maxLength: 0 })).toThrow(
            TelegramValidationError,
        );
        expect(() => splitRenderedMessage(rendered, { maxLength: -10 })).toThrow(
            TelegramValidationError,
        );
        expect(() => splitRenderedMessage(rendered, { maxLength: 1.5 })).toThrow(
            TelegramValidationError,
        );
        expect(() => splitRenderedMessage(rendered, { maxLength: Number.NaN })).toThrow(
            TelegramValidationError,
        );
        expect(() =>
            splitRenderedMessage(rendered, { maxLength: Number.POSITIVE_INFINITY }),
        ).toThrow(TelegramValidationError);
    });

    test('prefers paragraph (\\n\\n), line (\\n), and space boundaries', () => {
        const paragraphs = `${'a'.repeat(12)}\n\n${'b'.repeat(12)}\n\n${'c'.repeat(12)}`;
        const paraChunks = splitRenderedMessage(
            { text: paragraphs, entities: [] },
            { maxLength: 20 },
        );
        expect(paraChunks.map((c) => c.text)).toEqual([
            `${'a'.repeat(12)}\n\n`,
            `${'b'.repeat(12)}\n\n`,
            'c'.repeat(12),
        ]);

        const linesText = `${'x'.repeat(12)}\n${'y'.repeat(12)}`;
        const lineChunks = splitRenderedMessage(
            { text: linesText, entities: [] },
            { maxLength: 18 },
        );
        expect(lineChunks.map((c) => c.text)).toEqual([`${'x'.repeat(12)}\n`, 'y'.repeat(12)]);

        const wordsText = 'alpha beta gamma delta epsilon';
        const wordChunks = splitRenderedMessage(
            { text: wordsText, entities: [] },
            { maxLength: 15 },
        );
        expect(wordChunks.map((c) => c.text)).toEqual(['alpha beta ', 'gamma delta ', 'epsilon']);
        expect(wordChunks.map((c) => c.text).join('')).toBe(wordsText);
    });

    test('hard-splits long contiguous strings without separators', () => {
        const long = 'z'.repeat(25);
        const chunks = splitRenderedMessage({ text: long, entities: [] }, { maxLength: 10 });
        expect(chunks.map((c) => c.text)).toEqual(['z'.repeat(10), 'z'.repeat(10), 'z'.repeat(5)]);
    });

    test('never splits an astral emoji surrogate pair across the 4096 boundary', () => {
        // 'a' * 4095 + '🚀' (2 UTF-16 code units at 4095..4097) + 'tail'
        const text = `${'a'.repeat(4095)}🚀tail`;
        const chunks = splitRenderedMessage({ text, entities: [] });
        expect(chunks.length).toBe(2);
        expect(chunks[0]!.text.length).toBe(4095);
        expect(chunks[0]!.text).toBe('a'.repeat(4095));
        expect(chunks[1]!.text).toBe('🚀tail');
        expect(chunks[0]!.text + chunks[1]!.text).toBe(text);

        // Verify no lone surrogate at chunk boundaries
        const lastCode = chunks[0]!.text.charCodeAt(chunks[0]!.text.length - 1);
        const firstCode = chunks[1]!.text.charCodeAt(0);
        expect(lastCode >= 0xd800 && lastCode <= 0xdbff).toBe(false);
        expect(firstCode >= 0xdc00 && firstCode <= 0xdfff).toBe(false);
    });

    test('slices spanning bold, italic, pre, and text_link entities across 3+ chunks', () => {
        const boldChunks = renderChunks(<Bold>{'word '.repeat(12)}</Bold>, { maxLength: 18 });
        expect(boldChunks.length).toBeGreaterThanOrEqual(3);
        expect(boldChunks.map((c) => c.text).join('')).toBe('word '.repeat(12));
        for (const chunk of boldChunks) {
            expect(chunk.entities).toEqual([
                { type: 'bold', offset: 0, length: chunk.text.length },
            ]);
        }

        const italicHtmlChunks = renderHtmlChunks(<Italic>{'a'.repeat(30)}</Italic>, {
            maxLength: 10,
            preferBoundaries: false,
        });
        expect(italicHtmlChunks).toEqual([
            `<i>${'a'.repeat(10)}</i>`,
            `<i>${'a'.repeat(10)}</i>`,
            `<i>${'a'.repeat(10)}</i>`,
        ]);

        const preHtmlChunks = renderHtmlChunks(
            <CodeBlock language="ts">{'x'.repeat(25)}</CodeBlock>,
            { maxLength: 10, preferBoundaries: false },
        );
        expect(preHtmlChunks).toEqual([
            `<pre><code class="language-ts">${'x'.repeat(10)}</code></pre>`,
            `<pre><code class="language-ts">${'x'.repeat(10)}</code></pre>`,
            `<pre><code class="language-ts">${'x'.repeat(5)}</code></pre>`,
        ]);

        const linkChunks = renderChunks(<Link href="https://example.com">{'k'.repeat(25)}</Link>, {
            maxLength: 10,
            preferBoundaries: false,
        });
        expect(linkChunks.length).toBe(3);
        for (const chunk of linkChunks) {
            expect(chunk.entities).toEqual([
                {
                    type: 'text_link',
                    offset: 0,
                    length: chunk.text.length,
                    url: 'https://example.com',
                },
            ]);
        }
        expect(
            renderHtmlChunks(<Link href="https://example.com">{'k'.repeat(25)}</Link>, {
                maxLength: 10,
                preferBoundaries: false,
            }),
        ).toEqual([
            `<a href="https://example.com">${'k'.repeat(10)}</a>`,
            `<a href="https://example.com">${'k'.repeat(10)}</a>`,
            `<a href="https://example.com">${'k'.repeat(5)}</a>`,
        ]);
    });

    test('protects atomic custom_emoji and date_time entities from being split', () => {
        // custom_emoji at offset 8..10 with maxLength 9 -> should move cutEnd before emoji
        const emojiChunks = renderChunks(
            <>
                {'12345678'}
                <Emoji id="5368324170671202286">🔥</Emoji>
                {'end'}
            </>,
            { maxLength: 9, preferBoundaries: false },
        );
        expect(emojiChunks.length).toBe(2);
        expect(emojiChunks[0]!.text).toBe('12345678');
        expect(emojiChunks[0]!.entities).toEqual([]);
        expect(emojiChunks[1]!.text).toBe('🔥end');
        expect(emojiChunks[1]!.entities).toEqual([
            {
                type: 'custom_emoji',
                offset: 0,
                length: 2,
                custom_emoji_id: '5368324170671202286',
            },
        ]);

        // date_time at offset 6..16 ("tomorrow!!") with maxLength 10 -> move cutEnd to 6
        const timeChunks = renderChunks(
            <>
                {'Meet: '}
                <Time unix={1718000000} format="r">
                    tomorrow!!
                </Time>
                {' ok'}
            </>,
            { maxLength: 10, preferBoundaries: false },
        );
        expect(timeChunks.length).toBe(3);
        expect(timeChunks[0]!.text).toBe('Meet: ');
        expect(timeChunks[1]!.text).toBe('tomorrow!!');
        expect(timeChunks[1]!.entities).toEqual([
            {
                type: 'date_time',
                offset: 0,
                length: 10,
                unix_time: 1718000000,
                date_time_format: 'r',
            },
        ]);
        expect(timeChunks[2]!.text).toBe(' ok');
        expect(timeChunks[2]!.entities).toEqual([]);
    });

    test('uses 1024 default maxLength when target is caption', () => {
        const text = 'c'.repeat(2500);
        const chunks = splitRenderedMessage({ text, entities: [] }, { target: 'caption' });
        expect(chunks.map((c) => c.text.length)).toEqual([1024, 1024, 452]);
    });
});
