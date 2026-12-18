import { describe, expect, it } from 'bun:test';
import { utf8ByteLength } from '../lib/utf8';

const encoder = new TextEncoder();

describe('packages/core utf8ByteLength', () => {
    it('matches TextEncoder byte length across ASCII, BMP, astral, ZWJ, and lone surrogates', () => {
        const samples = [
            '',
            'a',
            'Hello, Telegram Bot API!',
            '\u0000\u007f',
            '\u0080\u07ff',
            'Привет мир',
            'héllo wörld',
            '日本語テスト',
            '中文消息',
            '한국어',
            '😀',
            '🚀🔥🎉',
            '👨‍👩‍👧‍👦',
            '🏳️‍🌈',
            '\u0800\uffff',
            // Lone high surrogate
            '\ud83d',
            // Lone low surrogate
            '\ude80',
            // Lone high surrogate followed by ASCII
            '\ud83dX',
            // Lone low surrogate followed by valid surrogate pair
            '\ude80🚀',
            // Mixed sequence with lone surrogates and ZWJ emoji
            'aПривет中\ud83dX\ude80👨‍👩‍👧‍👦z',
        ];

        for (const sample of samples) {
            expect(utf8ByteLength(sample)).toBe(encoder.encode(sample).length);
        }
    });
});
