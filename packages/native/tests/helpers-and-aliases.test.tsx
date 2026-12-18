/**
 * @fileoverview Tests for native unprefixed intrinsic aliases, core aliases, and @teleframe/view/native/helpers.
 */

import { describe, expect, test } from 'bun:test';
import { render as renderRich } from '../../rich/lib';
import { bold, helpers, mention, quote, raw, render, renderToString } from '../lib';
import {
    expandableQuote,
    isSameMessage,
    join,
    lines,
    renderChunks,
    renderHtmlChunks,
    splitRenderedMessage,
    toHtmlPayload,
    toMessagePayload,
    toWebhookHtml,
    toWebhookMessage,
} from '../lib/helpers';
import { TelegramLimitError, TelegramNestingError } from '../lib/validation';

describe('Native unprefixed intrinsic aliases', () => {
    test('normalizes <spoiler>, <quote>, <break>, <newline>, <link>', () => {
        const tree = (
            <>
                <spoiler>secret</spoiler>
                <break count={2} />
                <quote expandable>quoted</quote>
                <newline />
                <link href="https://example.com">Docs</link> <link userId={42}>Alice</link>
            </>
        );

        expect(renderToString(tree)).toBe(
            '<tg-spoiler>secret</tg-spoiler>\n\n<blockquote expandable>quoted</blockquote>\n<a href="https://example.com">Docs</a> <a href="tg://user?id=42">Alice</a>',
        );

        const { entities } = render(tree);
        expect(entities.map((e) => e.type)).toEqual([
            'spoiler',
            'expandable_blockquote',
            'text_link',
            'text_mention',
        ]);
    });

    test('normalizes <emoji id="..."> and <time date={...} format="...">', () => {
        const d = new Date('2025-01-01T00:00:00Z');
        const tree = (
            <>
                <emoji id="5368324170671202286">👍</emoji>{' '}
                <time date={d} format="relative">
                    soon
                </time>
            </>
        );

        expect(renderToString(tree)).toBe(
            `<tg-emoji emoji-id="5368324170671202286">👍</tg-emoji> <tg-time unix="${Math.floor(d.getTime() / 1000)}" format="r">soon</tg-time>`,
        );

        const { entities } = render(tree);
        expect(entities[0]).toMatchObject({
            type: 'custom_emoji',
            custom_emoji_id: '5368324170671202286',
        });
        expect(entities[1]).toMatchObject({
            type: 'date_time',
            unix_time: Math.floor(d.getTime() / 1000),
            date_time_format: 'r',
        });
    });

    test('supports core functional aliases raw, quote, mention', () => {
        expect(renderToString(raw('<b>trusted</b>'))).toBe('<b>trusted</b>');
        expect(renderToString(quote('hello', true))).toBe(
            '<blockquote expandable>hello</blockquote>',
        );
        expect(renderToString(mention(99, 'Bob'))).toBe('<a href="tg://user?id=99">Bob</a>');
    });
});

describe('@teleframe/view/native/helpers', () => {
    test('exposes identical helpers from subpath and root helpers object', () => {
        expect(helpers.lines).toBe(lines);
        expect(helpers.join).toBe(join);
        expect(helpers.expandableQuote).toBe(expandableQuote);
        expect(helpers.mention).toBe(mention);
        expect(helpers.toMessagePayload).toBe(toMessagePayload);
        expect(helpers.toHtmlPayload).toBe(toHtmlPayload);
        expect(helpers.isSameMessage).toBe(isSameMessage);
        expect(helpers.splitRenderedMessage).toBe(splitRenderedMessage);
        expect(helpers.renderChunks).toBe(renderChunks);
        expect(helpers.renderHtmlChunks).toBe(renderHtmlChunks);
        expect(helpers.toWebhookMessage).toBe(toWebhookMessage);
        expect(helpers.toWebhookHtml).toBe(toWebhookHtml);
    });

    test('lines() and join() filter empty values and insert separators', () => {
        const tree = lines(bold('Header'), null, false, 'Line 1', undefined, 'Line 2');
        expect(renderToString(tree)).toBe('<b>Header</b>\nLine 1\nLine 2');

        const joined = join(['a', null, 'b', 'c'], ' • ');
        expect(renderToString(joined)).toBe('a • b • c');
    });

    test('expandableQuote() creates expandable blockquote', () => {
        expect(renderToString(expandableQuote('Details'))).toBe(
            '<blockquote expandable>Details</blockquote>',
        );
    });

    test('toMessagePayload() and toHtmlPayload() enforce message limits by default', () => {
        const msg = toMessagePayload(bold('OK'));
        expect(msg.text).toBe('OK');
        expect(msg.entities).toEqual([{ type: 'bold', offset: 0, length: 2 }]);

        const html = toHtmlPayload(bold('OK'));
        expect(html).toEqual({ text: '<b>OK</b>', parse_mode: 'HTML' });

        expect(() => toMessagePayload('')).toThrow(TelegramLimitError);
        expect(() => toHtmlPayload('')).toThrow(TelegramLimitError);
    });

    test('isSameMessage() detects identical messages and entity/text differences', () => {
        const base = render(bold('Hello'));
        expect(isSameMessage(null, base)).toBe(false);
        expect(isSameMessage(undefined, base)).toBe(false);
        expect(isSameMessage('<b>Hi</b>', '<b>Hi</b>')).toBe(true);
        expect(isSameMessage('<b>Hi</b>', '<i>Hi</i>')).toBe(false);
        expect(isSameMessage('Hello', base)).toBe(false);
        expect(
            isSameMessage(base, {
                text: 'Hello',
                entities: [{ type: 'bold', offset: 0, length: 5 }],
            }),
        ).toBe(true);
        expect(
            isSameMessage(base, {
                text: 'World',
                entities: [{ type: 'bold', offset: 0, length: 5 }],
            }),
        ).toBe(false);
        expect(
            isSameMessage(base, {
                text: 'Hello',
                entities: [{ type: 'bold', offset: 1, length: 4 }],
            }),
        ).toBe(false);
        expect(
            isSameMessage(
                {
                    text: 'a',
                    entities: [{ type: 'text_link', offset: 0, length: 1, url: 'https://a.com' }],
                },
                {
                    text: 'a',
                    entities: [{ type: 'text_link', offset: 0, length: 1, url: 'https://b.com' }],
                },
            ),
        ).toBe(false);
        expect(
            isSameMessage(
                { text: 'code', entities: [{ type: 'pre', offset: 0, length: 4, language: 'ts' }] },
                { text: 'code', entities: [{ type: 'pre', offset: 0, length: 4, language: 'js' }] },
            ),
        ).toBe(false);
        expect(
            isSameMessage(
                {
                    text: 'Alice',
                    entities: [{ type: 'text_mention', offset: 0, length: 5, user: { id: 1 } }],
                },
                {
                    text: 'Alice',
                    entities: [{ type: 'text_mention', offset: 0, length: 5, user: { id: 2 } }],
                },
            ),
        ).toBe(false);
    });

    test('toWebhookMessage() and toWebhookHtml() produce sendMessage webhook payloads', () => {
        const msg = toWebhookMessage(12345, bold('Hi'), { disable_notification: true });
        expect(msg).toEqual({
            method: 'sendMessage',
            chat_id: 12345,
            text: 'Hi',
            entities: [{ type: 'bold', offset: 0, length: 2 }],
            disable_notification: true,
        });

        const html = toWebhookHtml('@mychannel', bold('Hi'), { message_thread_id: 7 });
        expect(html).toEqual({
            method: 'sendMessage',
            chat_id: '@mychannel',
            text: '<b>Hi</b>',
            parse_mode: 'HTML',
            message_thread_id: 7,
        });
    });
});

describe('Native runtime guards and universal JSX runtime', () => {
    test('throws TelegramNestingError when rendering Rich-only tags with Native', () => {
        expect(() => render(<h1>Hi</h1>)).toThrow(TelegramNestingError);
        expect(() => render(<h1>Hi</h1>)).toThrow(
            /Cannot render Rich Message element <h1> with @teleframe\/view\/native/,
        );
        expect(() =>
            renderToString(
                <table>
                    <tr>
                        <td>x</td>
                    </tr>
                </table>,
            ),
        ).toThrow(TelegramNestingError);
    });

    test('renders bigint children cleanly', () => {
        const big = 900719925474099312345n;
        expect(renderToString(<b>ID: {big}</b>)).toBe('<b>ID: 900719925474099312345</b>');
        expect(render(<b>ID: {big}</b>)).toEqual({
            text: 'ID: 900719925474099312345',
            entities: [{ type: 'bold', offset: 0, length: 25 }],
        });
    });

    test('universal JSX runtime compiles both Native and Rich trees in the same file', () => {
        const nativeOut = renderToString(
            <>
                <spoiler>secret</spoiler> <user id={42}>Bob</user>
            </>,
        );
        expect(nativeOut).toBe('<tg-spoiler>secret</tg-spoiler> <a href="tg://user?id=42">Bob</a>');

        const richOut = renderRich(
            <>
                <h1>Title</h1>
                <p>Body</p>
            </>,
        );
        expect(richOut.blocks?.[0]).toMatchObject({ type: 'heading', size: 1, text: 'Title' });
        expect(richOut.blocks?.[1]).toMatchObject({ type: 'paragraph', text: 'Body' });
    });
});
