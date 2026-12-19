/**
 * @fileoverview Internal @teleframe/view deep-dive benchmark suite:
 * chunking, message/rich diffing, Rich media fileId deduplication, and zero-alloc UTF-8 counting.
 * @module bench/suite-view
 */

import { utf8ByteLength } from '@core';
import {
    Bold,
    Br,
    Code,
    Italic,
    Link,
    render,
    renderChunks,
    renderHtmlChunks,
} from '@teleframe/view/native';
import { isSameMessage } from '@teleframe/view/native/helpers';
import {
    Collage,
    Figcaption,
    Figure,
    H3,
    Img,
    Slideshow,
    render as renderRich,
    renderHtml as renderRichHtml,
} from '@teleframe/view/rich';
import { isSameRichMessage } from '@teleframe/view/rich/helpers';
import {
    type BenchResult,
    assertOutput,
    formatMicros,
    formatOps,
    formatSpeedup,
    measureBench,
    printSectionHeader,
    printTable,
} from './harness.ts';

function buildOversizedLogTree(): Array<ReturnType<typeof Bold> | string> {
    const entries: Array<ReturnType<typeof Bold> | string> = [];
    for (let i = 0; i < 110; i++) {
        const line = `[2026-12-19T12:00:${String(i % 60).padStart(2, '0')}Z] worker-${i % 8} processed batch #${i} with status ok 🚀 `;
        entries.push(
            Bold(`ENTRY ${String(i).padStart(3, '0')}: `),
            Italic(line),
            Code(`sha_${i.toString(16).padStart(6, '0')}`),
            ' ',
            Link(`https://logs.example.com/e/${i}`, 'trace'),
            ' | tail-padding-data-for-chunk-splitting-across-5-plus-telegram-messages',
            Br(),
        );
    }
    return entries;
}

function buildMediaGalleryTree(): unknown {
    return [
        H3('Deduplicated fileId Gallery'),
        Collage([
            Img({ fileId: 'AgAC_FILE_ALPHA' }),
            Img({ fileId: 'AgAC_FILE_BETA' }),
            Img({ fileId: 'AgAC_FILE_ALPHA' }),
            Img({ fileId: 'AgAC_FILE_GAMMA' }),
        ]),
        Slideshow([
            Figure([Img({ fileId: 'AgAC_FILE_ALPHA' }), Figcaption('Reused Alpha')]),
            Figure([Img({ fileId: 'AgAC_FILE_BETA' }), Figcaption('Reused Beta')]),
            Figure([Img({ fileId: 'AgAC_FILE_DELTA' }), Figcaption('Unique Delta')]),
        ]),
    ];
}

export async function runViewSuite(): Promise<BenchResult[]> {
    printSectionHeader(
        'INTERNAL ENGINE DEEP-DIVE SUITE (@teleframe/view)',
        'Chunking (20k chars), structural diffing, Rich media fileId dedup & zero-alloc UTF-8 byte counting',
    );

    const results: BenchResult[] = [];
    const oversizedLog = buildOversizedLogTree();
    const galleryTree = buildMediaGalleryTree();

    // 1. Chunking (20,000+ chars across 5+ chunks)
    const chunksEntities = assertOutput(
        'renderChunks (20k+ log)',
        () => renderChunks(oversizedLog),
        (out) => (out.length >= 5 ? true : `expected >= 5 chunks, got ${out.length}`),
    );
    const chunksHtml = assertOutput(
        'renderHtmlChunks (20k+ log)',
        () => renderHtmlChunks(oversizedLog),
        (out) => (out.length >= 5 ? true : `expected >= 5 chunks, got ${out.length}`),
    );

    results.push(
        measureBench(
            'Chunking',
            `renderChunks (${chunksEntities.length} chunks)`,
            'ENTITIES',
            () => renderChunks(oversizedLog),
            { iterations: 400, rounds: 7 },
        ),
    );
    results.push(
        measureBench(
            'Chunking',
            `renderHtmlChunks (${chunksHtml.length} chunks)`,
            'HTML',
            () => renderHtmlChunks(oversizedLog),
            { iterations: 400, rounds: 7 },
        ),
    );

    // 2. isSameMessage (equal vs modified tail)
    const msgA = render(
        Array.from({ length: 40 }, (_, i) => [Bold(`Row ${i}: `), Code(`val_${i}`), Br()]),
    );
    const msgEqual = { text: msgA.text, entities: [...msgA.entities] };
    const msgModifiedTail = {
        text: `${msgA.text.slice(0, -1)}X`,
        entities: [...msgA.entities],
    };

    assertOutput(
        'isSameMessage (equal)',
        () => isSameMessage(msgA, msgEqual),
        (v) => v === true,
    );
    assertOutput(
        'isSameMessage (modified tail)',
        () => isSameMessage(msgA, msgModifiedTail),
        (v) => v === false,
    );

    results.push(
        measureBench(
            'Diffing',
            'isSameMessage (equal, 80 entities)',
            'DIFF',
            () => isSameMessage(msgA, msgEqual),
            { iterations: 25_000, rounds: 7 },
        ),
    );
    results.push(
        measureBench(
            'Diffing',
            'isSameMessage (modified tail)',
            'DIFF',
            () => isSameMessage(msgA, msgModifiedTail),
            { iterations: 25_000, rounds: 7 },
        ),
    );

    // 3. isSameRichMessage (equal vs modified)
    const richA = renderRich(galleryTree);
    const richEqual = structuredClone(richA);
    const richModified = structuredClone(richA);
    if (richModified.blocks && richModified.blocks.length > 0) {
        richModified.blocks[richModified.blocks.length - 1] = {
            type: 'paragraph',
            text: ['Updated tail block'],
        };
    }

    assertOutput(
        'isSameRichMessage (equal)',
        () => isSameRichMessage(richA, richEqual),
        (v) => v === true,
    );
    assertOutput(
        'isSameRichMessage (modified)',
        () => isSameRichMessage(richA, richModified),
        (v) => v === false,
    );

    results.push(
        measureBench(
            'Diffing',
            'isSameRichMessage (equal)',
            'DIFF',
            () => isSameRichMessage(richA, richEqual),
            { iterations: 15_000, rounds: 7 },
        ),
    );
    results.push(
        measureBench(
            'Diffing',
            'isSameRichMessage (modified)',
            'DIFF',
            () => isSameRichMessage(richA, richModified),
            { iterations: 15_000, rounds: 7 },
        ),
    );

    // 4. Rich media gallery with fileId deduplication
    assertOutput(
        'Rich media gallery dedup',
        () => renderRichHtml(galleryTree),
        (out) =>
            (out.media?.length ?? 0) === 4
                ? true
                : `expected 4 deduped media, got ${out.media?.length}`,
    );
    results.push(
        measureBench(
            'Rich Media',
            'Media Gallery + fileId dedup (7 refs -> 4 unique)',
            'RICH_HTML',
            () => renderRichHtml(galleryTree),
            { iterations: 4000, rounds: 7 },
        ),
    );

    // 5. utf8ByteLength (@core zero-alloc) vs TextEncoder
    const mixedUnicode =
        'Hello ASCII | Привет мир! (Кириллица) | 東京 | مرحبا | 🚀🌍🔥👨‍👩‍👧‍👦 🇺🇳 '.repeat(24);
    const textEncoder = new TextEncoder();

    const expectedBytes = textEncoder.encode(mixedUnicode).length;
    assertOutput(
        'utf8ByteLength parity',
        () => utf8ByteLength(mixedUnicode),
        (v) => (v === expectedBytes ? true : `expected ${expectedBytes}, got ${v}`),
    );

    const utf8Core = measureBench(
        'UTF-8',
        'utf8ByteLength (@core zero-alloc)',
        'UTF8',
        () => utf8ByteLength(mixedUnicode),
        { iterations: 10_000, rounds: 7 },
    );
    const utf8EncoderFresh = measureBench(
        'UTF-8',
        'new TextEncoder().encode(str).length',
        'UTF8',
        () => new TextEncoder().encode(mixedUnicode).length,
        { iterations: 10_000, rounds: 7 },
    );
    const utf8EncoderCached = measureBench(
        'UTF-8',
        'cached TextEncoder.encode(str).length',
        'UTF8',
        () => textEncoder.encode(mixedUnicode).length,
        { iterations: 10_000, rounds: 7 },
    );
    results.push(utf8Core, utf8EncoderCached, utf8EncoderFresh);

    printTable(
        [
            { header: 'Category', align: 'left' },
            { header: 'Operation', align: 'left' },
            { header: 'Mode', align: 'left' },
            { header: 'Median μs/op', align: 'right' },
            { header: 'Median ops/s', align: 'right' },
            { header: 'Min..Max μs', align: 'right' },
        ],
        results.map((r) => [
            r.group,
            r.label,
            r.mode,
            formatMicros(r.medianMicros),
            formatOps(r.opsPerSec),
            `${formatMicros(r.minMicros)}..${formatMicros(r.maxMicros)}`,
        ]),
    );

    console.log(
        `\nUTF-8 Byte Length vs cached TextEncoder: ${formatSpeedup(utf8Core.medianMicros, utf8EncoderCached.medianMicros)}`,
    );
    console.log(
        `UTF-8 Byte Length vs fresh  TextEncoder: ${formatSpeedup(utf8Core.medianMicros, utf8EncoderFresh.medianMicros)}`,
    );

    return results;
}

if (import.meta.main) {
    await runViewSuite();
}
