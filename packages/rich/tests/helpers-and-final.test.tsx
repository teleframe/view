/** @jsxImportSource @teleframe/view/rich */
/**
 * @fileoverview Tests for rich renderFinal/stripThinking, doc alias, and @teleframe/view/rich/helpers.
 */

import { describe, expect, test } from 'bun:test';
import {
    H1,
    P,
    Thinking,
    doc,
    helpers,
    render,
    renderFinal,
    renderFinalHtml,
    renderHtml,
} from '../lib';
import {
    Callout,
    KeyValue,
    asRichHtml,
    asRichMessage,
    buttonGrid,
    buttons,
    callout,
    kv,
} from '../lib/helpers';

describe('Rich renderFinal / stripThinking & doc alias', () => {
    test('streams Thinking in draft mode and strips Thinking in renderFinal / renderFinalHtml', () => {
        const template = (
            <>
                <Thinking>
                    <P>Reasoning...</P>
                </Thinking>
                <H1>Result</H1>
                <P>Done.</P>
            </>
        );

        const draftBlocks = render(template, { draft: true });
        expect(draftBlocks.blocks?.[0]?.type).toBe('thinking');

        const finalBlocks = renderFinal(template);
        expect((finalBlocks.blocks ?? []).map((b) => b.type)).toEqual(['heading', 'paragraph']);

        const finalHtml = renderFinalHtml(template);
        expect(finalHtml.html).toBe('<h1>Result</h1><p>Done.</p>');

        const viaOption = renderHtml(template, { stripThinking: true });
        expect(viaOption.html).toBe('<h1>Result</h1><p>Done.</p>');
    });

    test('doc() is an alias for Document', () => {
        const { html, media } = renderHtml(doc({ fileId: 'BQAC_123' }));
        expect(html).toBe('<tg-document src="tg://document?id=m_0">');
        expect(media).toEqual([{ id: 'm_0', media: { type: 'document', media: 'BQAC_123' } }]);
    });
});

describe('@teleframe/view/rich/helpers', () => {
    test('exposes identical helpers from subpath and root helpers object', () => {
        expect(helpers.buttons).toBe(buttons);
        expect(helpers.buttonGrid).toBe(buttonGrid);
        expect(helpers.kv).toBe(kv);
        expect(helpers.KeyValue).toBe(KeyValue);
        expect(helpers.callout).toBe(callout);
        expect(helpers.Callout).toBe(Callout);
        expect(helpers.asRichMessage).toBe(asRichMessage);
        expect(helpers.asRichHtml).toBe(asRichHtml);
    });

    test('buttons.* factories and buttonGrid() compile into valid ButtonRow blocks', () => {
        const rows = buttonGrid(
            [
                buttons.callback('Approve', 'ok', { style: 'primary' }),
                buttons.url('Docs', 'https://example.com'),
                buttons.copy('Copy ID', '1042'),
                buttons.webApp('App', 'https://app.example.com'),
                buttons.loginUrl('Login', 'https://auth.example.com'),
            ],
            { columns: 2, align: 'center' },
        );

        const blocks = render(rows).blocks ?? [];
        expect(blocks).toHaveLength(3);
        expect(blocks[0]).toMatchObject({ type: 'buttons', align: 'center' });
        if (blocks[0]?.type === 'buttons') {
            expect(blocks[0].buttons).toHaveLength(2);
        }
        if (blocks[2]?.type === 'buttons') {
            expect(blocks[2].buttons).toHaveLength(1);
        }
    });

    test('kv() / <KeyValue> and callout() / <Callout> compile cleanly', () => {
        const payload = render(
            <>
                <KeyValue
                    caption="Metrics"
                    headers={['Key', 'Value']}
                    items={{ Latency: '12 ms', Uptime: '99.9%' }}
                    alignRight
                />
                <Callout title="Notice" icon="⚠️" cite="SRE">
                    Maintenance window at 02:00 UTC.
                </Callout>
            </>,
        );

        expect((payload.blocks ?? []).map((b) => b.type)).toEqual(['table', 'pullquote']);
    });

    test('asRichMessage() and asRichHtml() return Bot API ready payloads', () => {
        const tree = <P>Hello</P>;
        expect(asRichMessage(tree)).toEqual({
            rich_message: { blocks: [{ type: 'paragraph', text: 'Hello' }] },
        });
        expect(asRichHtml(tree)).toEqual({
            text: '<p>Hello</p>',
            parse_mode: 'RichHTML',
        });
    });
});
