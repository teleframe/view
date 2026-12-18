/** @jsxImportSource @teleframe/view/rich */
/**
 * @fileoverview Tests for Wave 1 Rich hardening rules, link/media validation, and helpers.
 */

import { describe, expect, test } from 'bun:test';
import {
    Audio,
    Bold,
    Button,
    ButtonRow,
    Collage,
    Figcaption,
    Figure,
    Img,
    Link,
    P,
    render,
    RichValidationError,
    Slideshow,
    TelegramSecurityError,
    Thinking,
} from '../lib';
import { createRichDraftStream, isSameRichMessage, toRichWebhookMessage } from '../lib/helpers';
import { jsx } from '../lib/jsx-runtime';

describe('Rich hardening: unknown and dangerous tags', () => {
    test('unknown tag <div> throws RichValidationError', () => {
        expect(() => render(jsx('div', { children: 'nope' }))).toThrow(RichValidationError);
    });

    test('dangerous tags <script> and <iframe> throw TelegramSecurityError', () => {
        expect(() => render(jsx('script', { children: 'alert(1)' }))).toThrow(
            TelegramSecurityError,
        );
        expect(() => render(jsx('iframe', { src: 'https://evil.com' }))).toThrow(
            TelegramSecurityError,
        );
        expect(() => render(jsx('object', { data: 'x' }))).toThrow(TelegramSecurityError);
        expect(() => render(jsx('embed', { src: 'x' }))).toThrow(TelegramSecurityError);
        expect(() => render(jsx('style', { children: 'body{}' }))).toThrow(TelegramSecurityError);
    });
});

describe('Rich hardening: links and URL schemes', () => {
    test('allows <Bold><Link> and rejects nested <Link><Bold><Link>', () => {
        const valid = render(
            <P>
                <Bold>
                    <Link href="https://example.com">x</Link>
                </Bold>
            </P>,
        );
        expect(valid.blocks?.[0]).toEqual({
            type: 'paragraph',
            text: [
                {
                    type: 'bold',
                    text: [{ type: 'url', text: 'x', url: 'https://example.com' }],
                },
            ],
        });

        expect(() =>
            render(
                <P>
                    <Link href="https://a.com">
                        <Bold>
                            <Link href="https://b.com">x</Link>
                        </Bold>
                    </Link>
                </P>,
            ),
        ).toThrow(RichValidationError);
    });

    test('mailto: and tel: emit email_address/phone_number only when visible text matches', () => {
        const matching = render(
            <P>
                <Link href="mailto:hi@example.com">hi@example.com</Link>{' '}
                <Link href="tel:+15551234567">+15551234567</Link>
            </P>,
        );
        expect(matching.blocks?.[0]).toEqual({
            type: 'paragraph',
            text: [
                { type: 'email_address', text: 'hi@example.com' },
                ' ',
                { type: 'phone_number', text: '+15551234567' },
            ],
        });

        const customText = render(
            <P>
                <Link href="mailto:hi@example.com">Email us</Link>{' '}
                <Link href="tel:+15551234567">Call now</Link>
            </P>,
        );
        expect(customText.blocks?.[0]).toEqual({
            type: 'paragraph',
            text: [
                { type: 'url', text: 'Email us', url: 'mailto:hi@example.com' },
                ' ',
                { type: 'url', text: 'Call now', url: 'tel:+15551234567' },
            ],
        });
    });

    test('rejects prohibited URL schemes on <Link>, <Img>, and <Button>', () => {
        expect(() =>
            render(
                <P>
                    <Link href="javascript:alert(1)">bad</Link>
                </P>,
            ),
        ).toThrow(TelegramSecurityError);
        expect(() => render(<Img url="data:image/png;base64,abc" />)).toThrow(
            TelegramSecurityError,
        );
        expect(() =>
            render(
                <ButtonRow>
                    <Button type="url" url="vbscript:msgbox(1)">
                        bad
                    </Button>
                </ButtonRow>,
            ),
        ).toThrow(TelegramSecurityError);
    });
});

describe('Rich hardening: media groups and <tg-emoji>', () => {
    test('<Collage> and <Slideshow> support <Figcaption> and enforce item rules', () => {
        const collage = render(
            <Collage>
                <Img fileId="img_1" />
                <Img fileId="img_2" />
                <Figcaption>Gallery caption</Figcaption>
            </Collage>,
        );
        expect(collage.blocks?.[0]).toMatchObject({
            type: 'collage',
            caption: { text: 'Gallery caption' },
        });

        const slideshow = render(
            <Slideshow>
                <Img fileId="s_1" />
                <Figcaption>Slide caption</Figcaption>
            </Slideshow>,
        );
        expect(slideshow.blocks?.[0]).toMatchObject({
            type: 'slideshow',
            caption: { text: 'Slide caption' },
        });

        expect(() => render(<Collage />)).toThrow(RichValidationError);
        expect(() => render(<Slideshow />)).toThrow(RichValidationError);

        expect(() =>
            render(
                <Collage>
                    <Figure>
                        <Audio fileId="aud_1" />
                    </Figure>
                </Collage>,
            ),
        ).toThrow(RichValidationError);

        expect(() =>
            render(
                <Figure>
                    <Img fileId="a" />
                    <Img fileId="b" />
                </Figure>,
            ),
        ).toThrow(RichValidationError);
    });

    test('<tg-emoji> validates digits-only emoji-id', () => {
        expect(() =>
            render(
                <P>
                    <tg-emoji emoji-id="bad">🔥</tg-emoji>
                </P>,
            ),
        ).toThrow(TelegramSecurityError);

        expect(() =>
            render(
                <P>
                    <tg-emoji emoji-id="">🔥</tg-emoji>
                </P>,
            ),
        ).toThrow(RichValidationError);
    });
});

describe('Rich helpers: isSameRichMessage, toRichWebhookMessage, createRichDraftStream', () => {
    test('isSameRichMessage compares structurally ignoring key order and undefined', () => {
        const a = render(<P>Hello</P>);
        const b = render(<P>Hello</P>);
        const c = render(<P>World</P>);

        expect(isSameRichMessage(null, a)).toBe(false);
        expect(isSameRichMessage(undefined, a)).toBe(false);
        expect(isSameRichMessage(a, b)).toBe(true);
        expect(isSameRichMessage(a, c)).toBe(false);
        expect(
            isSameRichMessage(
                { blocks: [{ type: 'paragraph', text: 'hi' }], is_rtl: undefined },
                { blocks: [{ type: 'paragraph', text: 'hi' }] },
            ),
        ).toBe(true);
    });

    test('toRichWebhookMessage produces sendRichMessage webhook payload shape', () => {
        const payload = toRichWebhookMessage(42, <P>Done</P>, undefined, { message_thread_id: 9 });
        expect(payload).toEqual({
            method: 'sendRichMessage',
            chat_id: 42,
            message_thread_id: 9,
            rich_message: {
                blocks: [{ type: 'paragraph', text: 'Done' }],
            },
        });
    });

    test('createRichDraftStream throttles, skips duplicates, and strips <Thinking> on complete()', async () => {
        const drafts: Array<{ draftId: number; text: unknown }> = [];
        let finalPayload: unknown;

        const stream = createRichDraftStream({
            draftId: 777,
            minIntervalMs: 5000,
            async sendDraft(draftId, payload) {
                drafts.push({ draftId, text: payload.blocks });
            },
            async sendFinal(payload) {
                finalPayload = payload;
                return { ok: true };
            },
        });

        expect(stream.draftId).toBe(777);

        // First update sends
        const sent1 = await stream.update(
            <>
                <Thinking>Planning...</Thinking>
                <P>Step 1</P>
            </>,
        );
        expect(sent1).toBe(true);
        expect(drafts.length).toBe(1);
        expect(drafts[0]!.draftId).toBe(777);

        // Duplicate skipped
        const sentDup = await stream.update(
            <>
                <Thinking>Planning...</Thinking>
                <P>Step 1</P>
            </>,
        );
        expect(sentDup).toBe(false);
        expect(drafts.length).toBe(1);

        // Different payload within minIntervalMs throttled
        const sentThrottled = await stream.update(<P>Step 2</P>);
        expect(sentThrottled).toBe(false);
        expect(drafts.length).toBe(1);

        // Complete strips <Thinking>
        const res = await stream.complete(
            <>
                <Thinking>Internal reasoning</Thinking>
                <P>Final answer</P>
            </>,
        );
        expect(res).toEqual({ ok: true });
        expect(finalPayload).toEqual({
            blocks: [{ type: 'paragraph', text: 'Final answer' }],
        });
    });
});
