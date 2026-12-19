/**
 * @fileoverview A/B Regression & Speedup Benchmark Suite: v0.4.1 vs Current HEAD dist/
 * @module bench/suite-ab
 */

import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
    type AbResult,
    type AbSummary,
    assertOutput,
    formatMicros,
    formatOps,
    formatSpeedup,
    geoMean,
    measureBench,
    printSectionHeader,
    printTable,
} from './harness.ts';
import { ensureV041Dist } from './prepare-v041.ts';

interface NativeModule {
    Bold: (propsOrChildren: unknown) => unknown;
    Italic: (propsOrChildren: unknown) => unknown;
    Underline: (propsOrChildren: unknown) => unknown;
    Strike: (propsOrChildren: unknown) => unknown;
    Spoiler: (propsOrChildren: unknown) => unknown;
    Code: (propsOrChildren: unknown) => unknown;
    Pre: (propsOrChildren: unknown) => unknown;
    Link: (propsOrTarget: unknown, children?: unknown) => unknown;
    Blockquote: (propsOrChildren: unknown) => unknown;
    Br: (props?: unknown) => unknown;
    jsx: (type: unknown, props: Record<string, unknown>, key?: unknown) => unknown;
    render: (
        node: unknown,
        options?: { validate?: 'message' | 'caption' | false },
    ) => {
        text: string;
        entities: unknown[];
    };
    renderToString: (
        node: unknown,
        options?: { validate?: 'message' | 'caption' | false },
    ) => string;
    TELEGRAM_LIMITS: { MESSAGE_MAX_LENGTH: number; CAPTION_MAX_LENGTH: number };
}

interface RichModule {
    Bold: (propsOrChildren: unknown) => unknown;
    Italic: (propsOrChildren: unknown) => unknown;
    Code: (propsOrChildren: unknown) => unknown;
    H1: (propsOrChildren: unknown) => unknown;
    H3: (propsOrChildren: unknown) => unknown;
    P: (propsOrChildren: unknown) => unknown;
    Table: (propsOrChildren: unknown) => unknown;
    Caption: (propsOrChildren: unknown) => unknown;
    Tr: (propsOrChildren: unknown) => unknown;
    Th: (propsOrChildren: unknown) => unknown;
    Td: (propsOrChildren: unknown) => unknown;
    Checkbox: (propsOrChildren: unknown) => unknown;
    Details: (propsOrChildren: unknown) => unknown;
    Summary: (propsOrChildren: unknown) => unknown;
    ButtonRow: (propsOrChildren: unknown) => unknown;
    Button: (propsOrChildren: unknown) => unknown;
    Footer: (propsOrChildren: unknown) => unknown;
    MathBlock: (propsOrChildren: unknown) => unknown;
    Thinking: (propsOrChildren: unknown) => unknown;
    render: (
        node: unknown,
        options?: { draft?: boolean; stripThinking?: boolean },
    ) => {
        blocks?: unknown[];
    };
    renderHtml: (
        node: unknown,
        options?: { draft?: boolean; stripThinking?: boolean },
    ) => {
        html: string;
        media?: unknown[];
    };
    renderFinal?: (node: unknown) => { blocks?: unknown[] };
    renderFinalHtml?: (node: unknown) => { html: string; media?: unknown[] };
}

function buildNativeSimple(n: NativeModule, user: string, count: number): unknown {
    return [
        n.Bold(`Alert for ${user}`),
        ' — ',
        n.Italic(`processed ${count} items`),
        ' in ',
        n.Code('worker-01'),
    ];
}

function buildNativeMedium(n: NativeModule, tick: number): unknown {
    const out: unknown[] = [];
    for (let i = 0; i < 20; i++) {
        out.push(
            n.Bold(`Item #${i}`),
            ' ',
            n.Code(`key_${i}_${tick}`),
            ' ',
            n.Italic(i % 2 === 0 ? 'ok' : 'warn'),
            n.Br(),
        );
    }
    return out;
}

function buildNativeDense(n: NativeModule): unknown {
    const out: unknown[] = [];
    for (let i = 0; i < 40; i++) {
        out.push(n.Bold(`B${i}`), n.Italic(`I${i}`), n.Underline(`U${i}`), n.Code(`C${i}`), ' ');
    }
    return out;
}

function buildNativeDeep(n: NativeModule, depth: number): unknown {
    const wrappers = [n.Bold, n.Italic, n.Underline, n.Strike, n.Spoiler];
    let node: unknown = 'Deep leaf payload 🚀';
    for (let i = 0; i < depth; i++) {
        const wrap = wrappers[i % wrappers.length];
        node = wrap(node);
    }
    return node;
}

function buildNativeCompound(n: NativeModule, reqId: number): unknown {
    return [
        n.Bold('🚀 Cluster Telemetry Dashboard'),
        n.Br(),
        'Operator: ',
        n.Link('https://ops.example.com/u/42', 'John & Co <Dev>'),
        ' | Run: ',
        n.Code(`req-${reqId}`),
        n.Br(),
        n.Blockquote({
            expandable: true,
            children: [
                n.Bold('EU-West: '),
                n.Italic('p95 14ms • 99.98% uptime'),
                n.Br(),
                n.Bold('US-East: '),
                n.Italic('p95 19ms • 99.95% uptime'),
                n.Br(),
                n.Underline('Deploy commit: '),
                n.Strike('v2.3.9'),
                ' -> ',
                n.Spoiler('v2.4.0-rc1'),
            ],
        }),
        n.Br(),
        n.Pre({ language: 'json', children: `{"ok":true,"id":${reqId},"region":"eu-west"}` }),
    ];
}

function buildNativeExact4096(n: NativeModule): unknown {
    const header = '📏 Exact 4096 UTF-16 Code Units Limit Message\n\n';
    const footer = '\n\n[End of message: exactly 4096 characters]';
    const fillerLength = n.TELEGRAM_LIMITS.MESSAGE_MAX_LENGTH - (header.length + footer.length);
    return [
        n.Bold(header),
        n.Blockquote({ expandable: true, children: n.Italic('•'.repeat(fillerLength)) }),
        n.Bold(footer),
    ];
}

function buildRichReleaseReport(r: RichModule): unknown {
    return [
        r.H1('Release Report v2.4.0'),
        r.P(['Build ', r.Code('9f4c2e1'), ' verified across EU, US, and APAC clusters.']),
        r.Table({
            bordered: true,
            striped: true,
            compact: true,
            children: [
                r.Caption('Telemetry Comparison'),
                r.Tr([
                    r.Th({ align: 'left', children: 'Metric' }),
                    r.Th({ align: 'right', children: 'Baseline' }),
                    r.Th({ align: 'right', children: 'Canary' }),
                    r.Th({ align: 'center', children: 'Delta' }),
                ]),
                r.Tr([
                    r.Td({ align: 'left', children: 'p95 Latency' }),
                    r.Td({ align: 'right', children: '42 ms' }),
                    r.Td({ align: 'right', children: '36 ms' }),
                    r.Td({ align: 'center', children: '-14%' }),
                ]),
                r.Tr([
                    r.Td({ align: 'left', children: 'Error Rate' }),
                    r.Td({ align: 'right', children: '0.05%' }),
                    r.Td({ align: 'right', children: '0.02%' }),
                    r.Td({ align: 'center', children: '-60%' }),
                ]),
            ],
        }),
        r.Checkbox({ checked: true, children: 'Unit & integration tests passed' }),
        r.Checkbox({ checked: true, children: 'Migrations validated' }),
        r.Checkbox('Promote canary to 100%'),
        r.MathBlock('B_{\\text{rem}} = 1 - \\frac{E_{\\text{obs}}}{1 - \\text{SLO}}'),
        r.Details([
            r.Summary(r.Bold('Rollback Instructions')),
            r.P(['Execute ', r.Code('deploy rollback'), ' if error rate exceeds 0.5%.']),
        ]),
        r.ButtonRow({
            align: 'center',
            children: [
                r.Button({
                    type: 'callback_data',
                    style: 'success',
                    data: 'promote',
                    children: 'Promote',
                }),
                r.Button({
                    type: 'callback_data',
                    style: 'danger',
                    data: 'rollback',
                    children: 'Rollback',
                }),
            ],
        }),
        r.Footer(r.Italic('Rich Release Report Benchmark')),
    ];
}

function buildRichWideTable(r: RichModule): unknown {
    const colIndices = Array.from({ length: 20 }, (_, i) => i);
    const rows = [
        r.Caption('20-Column Matrix (Max Bot API Width)'),
        r.Tr(colIndices.map((c) => r.Th({ align: 'center', children: `C${c + 1}` }))),
        ...Array.from({ length: 4 }, (_, row) =>
            r.Tr(colIndices.map((c) => r.Td({ align: 'right', children: `${row}:${c}` }))),
        ),
    ];
    return r.Table({ bordered: true, compact: true, children: rows });
}

function buildRichThinkingTree(r: RichModule, includeThinking: boolean): unknown {
    const nodes: unknown[] = [r.H3('AI Deployment Advisor')];
    if (includeThinking) {
        nodes.push(
            r.Thinking(
                r.P([
                    r.Bold('Reasoning step 1: '),
                    'Inspecting canary error budget and p95 latency...',
                ]),
            ),
        );
    }
    nodes.push(
        r.Checkbox({ checked: true, children: 'Read diff' }),
        r.Checkbox('Evaluate canary'),
        r.P('Canary looks healthy across all three regions. Safe to promote.'),
    );
    return nodes;
}

export async function runAbSuite(): Promise<AbSummary> {
    const rootDir = resolve(fileURLToPath(new URL('../..', import.meta.url)));
    const v041DistDir = ensureV041Dist(rootDir);
    const currDistDir = resolve(rootDir, 'dist');

    const v041Native = (await import(
        pathToFileURL(resolve(v041DistDir, 'native', 'index.js')).href
    )) as NativeModule;
    const v041Rich = (await import(
        pathToFileURL(resolve(v041DistDir, 'rich', 'index.js')).href
    )) as RichModule;
    const currNative = (await import(
        pathToFileURL(resolve(currDistDir, 'native', 'index.js')).href
    )) as NativeModule;
    const currRich = (await import(
        pathToFileURL(resolve(currDistDir, 'rich', 'index.js')).href
    )) as RichModule;

    printSectionHeader(
        'A/B REGRESSION & SPEEDUP BENCHMARK: v0.4.1 vs CURRENT HEAD',
        "7 rounds/median • apples-to-apples functional trees built with each engine's own exports",
    );

    const results: AbResult[] = [];

    const compare = (
        category: string,
        scenario: string,
        mode: AbResult['mode'],
        iterations: number,
        runBaseline: () => unknown,
        runCurrent: () => unknown,
        validate?: (out: unknown) => boolean | string,
    ): void => {
        assertOutput(`v0.4.1 ${scenario} [${mode}]`, runBaseline, validate);
        assertOutput(`HEAD ${scenario} [${mode}]`, runCurrent, validate);

        const baseline = measureBench(category, `${scenario} (v0.4.1)`, mode, runBaseline, {
            iterations,
            rounds: 7,
        });
        const current = measureBench(category, `${scenario} (HEAD)`, mode, runCurrent, {
            iterations,
            rounds: 7,
        });
        const ratio = baseline.medianMicros / current.medianMicros;
        results.push({ category, scenario, mode, baseline, current, ratio });
    };

    const user = 'John & Co <Dev> "VIP" 🚀';

    // Native Simple Flat (3 entities, dynamic per-request)
    let tick = 0;
    compare(
        'Native',
        'Simple Flat (3 entities, dynamic)',
        'ENTITIES',
        8000,
        () => v041Native.render(buildNativeSimple(v041Native, user, tick++)),
        () => currNative.render(buildNativeSimple(currNative, user, tick++)),
        (o) => (o as { entities: unknown[] }).entities.length === 3,
    );
    compare(
        'Native',
        'Simple Flat (3 entities, dynamic)',
        'HTML',
        8000,
        () => v041Native.renderToString(buildNativeSimple(v041Native, user, tick++)),
        () => currNative.renderToString(buildNativeSimple(currNative, user, tick++)),
        (o) => (o as string).includes('&amp;') && (o as string).includes('&lt;Dev&gt;'),
    );

    // Native Simple Flat via jsx() factory (dynamic)
    const buildJsxSimple = (n: NativeModule) => [
        n.jsx('b', { children: `Alert for ${user}` }),
        ' — ',
        n.jsx('i', { children: `tick ${tick++}` }),
        ' in ',
        n.jsx('code', { children: 'worker-01' }),
    ];
    compare(
        'Native',
        'Simple Flat (3 entities, jsx factory)',
        'ENTITIES',
        8000,
        () => v041Native.render(buildJsxSimple(v041Native)),
        () => currNative.render(buildJsxSimple(currNative)),
        (o) => (o as { entities: unknown[] }).entities.length === 3,
    );
    compare(
        'Native',
        'Simple Flat (3 entities, jsx factory)',
        'HTML',
        8000,
        () => v041Native.renderToString(buildJsxSimple(v041Native)),
        () => currNative.renderToString(buildJsxSimple(currNative)),
        (o) => (o as string).includes('<b>'),
    );

    // Native Medium Flat (60 entities, dynamic per-request)
    compare(
        'Native',
        'Medium Flat (60 entities, dynamic)',
        'ENTITIES',
        2500,
        () => v041Native.render(buildNativeMedium(v041Native, tick++)),
        () => currNative.render(buildNativeMedium(currNative, tick++)),
        (o) => (o as { entities: unknown[] }).entities.length === 60,
    );
    compare(
        'Native',
        'Medium Flat (60 entities, dynamic)',
        'HTML',
        2500,
        () => v041Native.renderToString(buildNativeMedium(v041Native, tick++)),
        () => currNative.renderToString(buildNativeMedium(currNative, tick++)),
        (o) => (o as string).length > 400,
    );

    // Native Dense Flat (160 entities, static cached)
    const v041DenseTree = buildNativeDense(v041Native);
    const currDenseTree = buildNativeDense(currNative);
    compare(
        'Native',
        'Dense Flat (160 entities, static)',
        'ENTITIES',
        1500,
        () => v041Native.render(v041DenseTree),
        () => currNative.render(currDenseTree),
        (o) => (o as { entities: unknown[] }).entities.length === 160,
    );
    compare(
        'Native',
        'Dense Flat (160 entities, static)',
        'HTML',
        1500,
        () => v041Native.renderToString(v041DenseTree),
        () => currNative.renderToString(currDenseTree),
        (o) => (o as string).length > 800,
    );

    // Native Deep Nesting (16 & 32 levels)
    const v041Deep16 = buildNativeDeep(v041Native, 16);
    const currDeep16 = buildNativeDeep(currNative, 16);
    compare(
        'Native',
        'Deep Nesting (16 levels)',
        'ENTITIES',
        6000,
        () => v041Native.render(v041Deep16),
        () => currNative.render(currDeep16),
        (o) => (o as { entities: unknown[] }).entities.length === 16,
    );
    compare(
        'Native',
        'Deep Nesting (16 levels)',
        'HTML',
        6000,
        () => v041Native.renderToString(v041Deep16),
        () => currNative.renderToString(currDeep16),
        (o) => (o as string).includes('Deep leaf payload'),
    );

    const v041Deep32 = buildNativeDeep(v041Native, 32);
    const currDeep32 = buildNativeDeep(currNative, 32);
    compare(
        'Native',
        'Deep Nesting (32 levels)',
        'ENTITIES',
        4000,
        () => v041Native.render(v041Deep32),
        () => currNative.render(currDeep32),
        (o) => (o as { entities: unknown[] }).entities.length === 32,
    );
    compare(
        'Native',
        'Deep Nesting (32 levels)',
        'HTML',
        4000,
        () => v041Native.renderToString(v041Deep32),
        () => currNative.renderToString(currDeep32),
        (o) => (o as string).includes('Deep leaf payload'),
    );

    // Native Compound Dashboard ({ validate: 'message' })
    compare(
        'Native',
        'Compound Dashboard (validate: message)',
        'ENTITIES',
        3000,
        () => v041Native.render(buildNativeCompound(v041Native, tick++), { validate: 'message' }),
        () => currNative.render(buildNativeCompound(currNative, tick++), { validate: 'message' }),
        (o) => (o as { entities: unknown[] }).entities.length >= 8,
    );
    compare(
        'Native',
        'Compound Dashboard (validate: message)',
        'HTML',
        3000,
        () =>
            v041Native.renderToString(buildNativeCompound(v041Native, tick++), {
                validate: 'message',
            }),
        () =>
            currNative.renderToString(buildNativeCompound(currNative, tick++), {
                validate: 'message',
            }),
        (o) => (o as string).includes('<blockquote expandable>'),
    );

    // Native Exact 4,096 UTF-16 Limit Message ({ validate: 'message' })
    const v041Exact4096 = buildNativeExact4096(v041Native);
    const currExact4096 = buildNativeExact4096(currNative);
    compare(
        'Native',
        'Exact 4,096 UTF-16 Limit (validate)',
        'ENTITIES',
        1500,
        () => v041Native.render(v041Exact4096, { validate: 'message' }),
        () => currNative.render(currExact4096, { validate: 'message' }),
        (o) => (o as { text: string }).text.length === 4096,
    );
    compare(
        'Native',
        'Exact 4,096 UTF-16 Limit (validate)',
        'HTML',
        1500,
        () => v041Native.renderToString(v041Exact4096, { validate: 'message' }),
        () => currNative.renderToString(currExact4096, { validate: 'message' }),
        (o) => (o as string).length > 4096,
    );

    // Rich Release Report
    const v041Release = buildRichReleaseReport(v041Rich);
    const currRelease = buildRichReleaseReport(currRich);
    compare(
        'Rich',
        'Release Report (table+details+btns)',
        'BLOCKS',
        2500,
        () => v041Rich.render(v041Release),
        () => currRich.render(currRelease),
        (o) => ((o as { blocks?: unknown[] }).blocks?.length ?? 0) >= 6,
    );
    compare(
        'Rich',
        'Release Report (table+details+btns)',
        'RICH_HTML',
        2500,
        () => v041Rich.renderHtml(v041Release),
        () => currRich.renderHtml(currRelease),
        (o) => (o as { html: string }).html.includes('<table'),
    );

    // Rich 20-Column Wide Table
    const v041Wide = buildRichWideTable(v041Rich);
    const currWide = buildRichWideTable(currRich);
    compare(
        'Rich',
        '20-Column Wide Table (5x20)',
        'BLOCKS',
        1500,
        () => v041Rich.render(v041Wide),
        () => currRich.render(currWide),
        (o) => ((o as { blocks?: unknown[] }).blocks?.length ?? 0) === 1,
    );
    compare(
        'Rich',
        '20-Column Wide Table (5x20)',
        'RICH_HTML',
        1500,
        () => v041Rich.renderHtml(v041Wide),
        () => currRich.renderHtml(currWide),
        (o) => (o as { html: string }).html.includes('C20'),
    );

    // Rich <Thinking> Draft ({ draft: true })
    const v041Draft = buildRichThinkingTree(v041Rich, true);
    const currDraft = buildRichThinkingTree(currRich, true);
    compare(
        'Rich',
        '<Thinking> Draft (draft: true)',
        'BLOCKS',
        4000,
        () => v041Rich.render(v041Draft, { draft: true }),
        () => currRich.render(currDraft, { draft: true }),
        (o) => ((o as { blocks?: unknown[] }).blocks?.length ?? 0) >= 4,
    );
    compare(
        'Rich',
        '<Thinking> Draft (draft: true)',
        'RICH_HTML',
        4000,
        () => v041Rich.renderHtml(v041Draft, { draft: true }),
        () => currRich.renderHtml(currDraft, { draft: true }),
        (o) => (o as { html: string }).html.includes('<tg-thinking>'),
    );

    // Rich <Thinking> Final (v0.4.1 lacks stripThinking/renderFinal, so v0.4.1 renders pre-stripped tree)
    const v041PreStripped = buildRichThinkingTree(v041Rich, false);
    compare(
        'Rich',
        '<Thinking> Final (pre-stripped vs renderFinal)',
        'BLOCKS',
        4000,
        () => v041Rich.render(v041PreStripped),
        () =>
            currRich.renderFinal
                ? currRich.renderFinal(currDraft)
                : currRich.render(currDraft, { draft: false, stripThinking: true }),
        (o) => ((o as { blocks?: unknown[] }).blocks?.length ?? 0) >= 3,
    );
    compare(
        'Rich',
        '<Thinking> Final (pre-stripped vs renderFinalHtml)',
        'RICH_HTML',
        4000,
        () => v041Rich.renderHtml(v041PreStripped),
        () =>
            currRich.renderFinalHtml
                ? currRich.renderFinalHtml(currDraft)
                : currRich.renderHtml(currDraft, { draft: false, stripThinking: true }),
        (o) => !(o as { html: string }).html.includes('<tg-thinking>'),
    );

    const rows = results.map((r) => [
        `${r.scenario} [${r.mode}]`,
        formatMicros(r.baseline.medianMicros),
        formatMicros(r.current.medianMicros),
        formatOps(r.baseline.opsPerSec),
        formatOps(r.current.opsPerSec),
        formatSpeedup(r.current.medianMicros, r.baseline.medianMicros),
    ]);

    printTable(
        [
            { header: 'Scenario', align: 'left' },
            { header: 'v0.4.1 μs/op', align: 'right' },
            { header: 'HEAD μs/op', align: 'right' },
            { header: 'v0.4.1 ops/s', align: 'right' },
            { header: 'HEAD ops/s', align: 'right' },
            { header: 'Speedup', align: 'left' },
        ],
        rows,
    );

    const modes: AbResult['mode'][] = ['ENTITIES', 'HTML', 'BLOCKS', 'RICH_HTML'];
    const geoMeanByMode: Record<string, number> = {};
    console.log('\nGeometric Mean Speedup vs v0.4.1:');
    for (const mode of modes) {
        const subset = results.filter((r) => r.mode === mode).map((r) => r.ratio);
        if (subset.length > 0) {
            const gm = geoMean(subset);
            geoMeanByMode[mode] = gm;
            console.log(`  - ${mode.padEnd(10)}: ${gm.toFixed(2)}x`);
        }
    }
    const overallGeoMean = geoMean(results.map((r) => r.ratio));
    console.log(`  - ${'OVERALL'.padEnd(10)}: ${overallGeoMean.toFixed(2)}x`);

    return { results, geoMeanByMode, overallGeoMean };
}

if (import.meta.main) {
    await runAbSuite();
}
