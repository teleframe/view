/** @jsxImportSource @teleframe/view/native */
/**
 * @fileoverview Cross-ecosystem JS/TS benchmark suite comparing @teleframe/view against
 * @grammyjs/parse-mode, @gramio/format, telegraf/format, react-dom/server, and raw escapeHtml.
 * @module bench/suite-competitors
 */

import {
    bold as gramioBold,
    code as gramioCode,
    format as gramioFormat,
    italic as gramioItalic,
    join as gramioJoin,
    link as gramioLink,
    pre as gramioPre,
} from '@gramio/format';
import {
    FormattedString,
    b,
    code as grammyCode,
    fmt,
    i,
    link as grammyLink,
    pre as grammyPre,
} from '@grammyjs/parse-mode';
import {
    Blockquote,
    Bold,
    Br,
    Code,
    Italic,
    Link,
    Pre,
    escapeHtml,
    render,
    renderToString,
} from '@teleframe/view/native';
import { createElement, Fragment } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
    bold as tgBold,
    code as tgCode,
    fmt as tgFmt,
    italic as tgItalic,
    join as tgJoin,
    link as tgLink,
    pre as tgPre,
} from 'telegraf/format';
import {
    type CompareGroup,
    assertOutput,
    formatMicros,
    formatOps,
    measureBench,
    printSectionHeader,
    printTable,
} from './harness.ts';

const UNSAFE_NAME = 'John & Co <Dev> "VIP"';
const EMOJI = '🚀';
const UNSAFE_URL = 'https://ops.example.com/deploys/42?env=prod&mode=canary';
const UNSAFE_CODE = 'x < y && y > 0 ? "ok" : \'err\'';

const LIST_ITEMS = Array.from({ length: 50 }, (_, idx) => ({
    id: idx + 1,
    key: `svc_${idx}_<prod>&${idx}`,
    status: idx % 3 === 0 ? 'healthy' : idx % 3 === 1 ? 'canary <1>' : 'idle & warm',
}));

const XSS_STRESS =
    `${EMOJI} ${UNSAFE_NAME} <script>alert("xss&1")</script> & 'quoted' > raw `.repeat(18);

const verifyEntities =
    (expectedSub: string) =>
    (out: unknown): boolean | string => {
        const rec = out as {
            text?: string;
            rawText?: string;
            entities?: unknown[];
            rawEntities?: unknown[];
        };
        const text = rec.text ?? rec.rawText ?? '';
        const entities = rec.entities ?? rec.rawEntities ?? [];
        if (!text.includes(expectedSub)) {
            return `expected text to contain ${JSON.stringify(expectedSub)}`;
        }
        if (entities.length === 0) {
            return 'expected non-empty entities array';
        }
        for (const rawEntity of entities) {
            const entity = rawEntity as { offset: number; length: number };
            if (
                entity.offset < 0 ||
                entity.length <= 0 ||
                entity.offset + entity.length > text.length
            ) {
                return `invalid entity range (${entity.offset}, ${entity.length}) for length ${text.length}`;
            }
        }
        return true;
    };

const verifyHtml =
    (expectedEscaped: string) =>
    (out: unknown): boolean | string => {
        if (typeof out !== 'string') return 'expected string HTML output';
        if (!out.includes(expectedEscaped)) {
            return `expected HTML to contain ${JSON.stringify(expectedEscaped)}, got ${JSON.stringify(out.slice(0, 120))}`;
        }
        if (out.includes('<script>')) return 'unescaped <script> detected!';
        if (out.includes('<Dev>')) return 'unescaped <Dev> detected!';
        return true;
    };

function runWorkload(
    workload: string,
    description: string,
    iterations: number,
    entries: Array<{
        label: string;
        mode: 'ENTITIES' | 'HTML';
        fn: () => unknown;
        validate: (out: unknown) => boolean | string;
    }>,
): CompareGroup {
    console.log(`\n▶ ${workload}: ${description}`);
    const results = entries.map((entry) => {
        assertOutput(`${workload} / ${entry.label}`, entry.fn, entry.validate);
        return measureBench(workload, entry.label, entry.mode, entry.fn, {
            iterations,
            rounds: 7,
        });
    });

    const bestEntities = Math.min(
        ...results.filter((r) => r.mode === 'ENTITIES').map((r) => r.medianMicros),
    );
    const bestHtml = Math.min(
        ...results.filter((r) => r.mode === 'HTML').map((r) => r.medianMicros),
    );

    const rows = results.map((r) => {
        const best = r.mode === 'ENTITIES' ? bestEntities : bestHtml;
        const ratio = r.medianMicros / best;
        const rel = ratio <= 1.02 ? 'fastest in mode' : `${ratio.toFixed(2)}x slower`;
        return [r.label, r.mode, formatMicros(r.medianMicros), formatOps(r.opsPerSec), rel];
    });

    printTable(
        [
            { header: 'Library / Engine', align: 'left' },
            { header: 'Mode', align: 'left' },
            { header: 'Median μs/op', align: 'right' },
            { header: 'Median ops/s', align: 'right' },
            { header: 'vs Fastest (same mode)', align: 'left' },
        ],
        rows,
    );

    return { workload, description, results };
}

export async function runCompetitorsSuite(): Promise<CompareGroup[]> {
    printSectionHeader(
        'CROSS-ECOSYSTEM JS/TS BENCHMARK SUITE (DYNAMIC PER-REQUEST WORKLOADS)',
        `Unsafe input: ${UNSAFE_NAME} | Astral emoji: ${EMOJI} | 7 rounds/median • correctness-verified before timing`,
    );

    let seq = 0;

    // W1: Simple Notification
    const w1 = runWorkload(
        'W1: Simple Notification',
        '3 entities (<b>, <i>, <code>) with unsafe user name and astral emoji',
        8000,
        [
            {
                label: '@teleframe/view JSX',
                mode: 'ENTITIES',
                fn: () => {
                    const n = seq++;
                    return render(
                        <>
                            {EMOJI} <Bold>{`Hello ${UNSAFE_NAME}`}</Bold> —{' '}
                            <Italic>{`order #${n}`}</Italic> ( <Code>{`tok_${n}`}</Code>)
                        </>,
                    );
                },
                validate: verifyEntities(UNSAFE_NAME),
            },
            {
                label: '@teleframe/view Functional',
                mode: 'ENTITIES',
                fn: () => {
                    const n = seq++;
                    return render([
                        `${EMOJI} `,
                        Bold(`Hello ${UNSAFE_NAME}`),
                        ' — ',
                        Italic(`order #${n}`),
                        ' ( ',
                        Code(`tok_${n}`),
                        ')',
                    ]);
                },
                validate: verifyEntities(UNSAFE_NAME),
            },
            {
                label: '@grammyjs/parse-mode',
                mode: 'ENTITIES',
                fn: () => {
                    const n = seq++;
                    return fmt`${EMOJI} ${b}Hello ${UNSAFE_NAME}${b} — ${i}order #${n}${i} ( ${grammyCode}tok_${n}${grammyCode})`;
                },
                validate: verifyEntities(UNSAFE_NAME),
            },
            {
                label: '@gramio/format',
                mode: 'ENTITIES',
                fn: () => {
                    const n = seq++;
                    return gramioFormat`${EMOJI} ${gramioBold(`Hello ${UNSAFE_NAME}`)} — ${gramioItalic(`order #${n}`)} ( ${gramioCode(`tok_${n}`)})`;
                },
                validate: verifyEntities(UNSAFE_NAME),
            },
            {
                label: 'telegraf/format',
                mode: 'ENTITIES',
                fn: () => {
                    const n = seq++;
                    return tgFmt([
                        `${EMOJI} `,
                        tgBold(`Hello ${UNSAFE_NAME}`),
                        ' — ',
                        tgItalic(`order #${n}`),
                        ' ( ',
                        tgCode(`tok_${n}`),
                        ')',
                    ]);
                },
                validate: verifyEntities(UNSAFE_NAME),
            },
            {
                label: '@teleframe/view JSX',
                mode: 'HTML',
                fn: () => {
                    const n = seq++;
                    return renderToString(
                        <>
                            {EMOJI} <Bold>{`Hello ${UNSAFE_NAME}`}</Bold> —{' '}
                            <Italic>{`order #${n}`}</Italic> ( <Code>{`tok_${n}`}</Code>)
                        </>,
                    );
                },
                validate: verifyHtml('John &amp; Co &lt;Dev&gt;'),
            },
            {
                label: 'react-dom/server',
                mode: 'HTML',
                fn: () => {
                    const n = seq++;
                    return renderToStaticMarkup(
                        createElement(
                            Fragment,
                            null,
                            `${EMOJI} `,
                            createElement('b', null, `Hello ${UNSAFE_NAME}`),
                            ' — ',
                            createElement('i', null, `order #${n}`),
                            ' ( ',
                            createElement('code', null, `tok_${n}`),
                            ')',
                        ),
                    );
                },
                validate: verifyHtml('John &amp; Co &lt;Dev&gt;'),
            },
            {
                label: 'Raw Template + escapeHtml',
                mode: 'HTML',
                fn: () => {
                    const n = seq++;
                    return `${EMOJI} <b>${escapeHtml(`Hello ${UNSAFE_NAME}`)}</b> — <i>order #${n}</i> ( <code>tok_${n}</code>)`;
                },
                validate: verifyHtml('John &amp; Co &lt;Dev&gt;'),
            },
        ],
    );

    // W2: Production Deploy / Order Card
    const w2 = runWorkload(
        'W2: Production Deploy Card',
        '~12 entities: bold title, links, code tokens, italic status, quote/pre, unsafe fields',
        4000,
        [
            {
                label: '@teleframe/view JSX',
                mode: 'ENTITIES',
                fn: () => {
                    const n = seq++;
                    return render(
                        <>
                            <Bold>{`${EMOJI} Deploy #${n} — ${UNSAFE_NAME}`}</Bold>
                            <Br />
                            Service: <Code>{`api-gw-${n}`}</Code> | Env: <Bold>prod</Bold>
                            <Br />
                            Status: <Italic>canary healthy (p95 14ms)</Italic>
                            <Br />
                            Links: <Link href={UNSAFE_URL}>Dashboard</Link> ·{' '}
                            <Link href="https://status.example.com">Status</Link>
                            <Br />
                            <Blockquote>
                                Owner: <Bold>{UNSAFE_NAME}</Bold> | Sha: <Code>9f4c2e1</Code>
                            </Blockquote>
                            <Br />
                            <Pre language="ts">{UNSAFE_CODE}</Pre>
                        </>,
                    );
                },
                validate: verifyEntities(UNSAFE_NAME),
            },
            {
                label: '@teleframe/view Functional',
                mode: 'ENTITIES',
                fn: () => {
                    const n = seq++;
                    return render([
                        Bold(`${EMOJI} Deploy #${n} — ${UNSAFE_NAME}`),
                        Br(),
                        'Service: ',
                        Code(`api-gw-${n}`),
                        ' | Env: ',
                        Bold('prod'),
                        Br(),
                        'Status: ',
                        Italic('canary healthy (p95 14ms)'),
                        Br(),
                        'Links: ',
                        Link(UNSAFE_URL, 'Dashboard'),
                        ' · ',
                        Link('https://status.example.com', 'Status'),
                        Br(),
                        Blockquote(['Owner: ', Bold(UNSAFE_NAME), ' | Sha: ', Code('9f4c2e1')]),
                        Br(),
                        Pre({ language: 'ts', children: UNSAFE_CODE }),
                    ]);
                },
                validate: verifyEntities(UNSAFE_NAME),
            },
            {
                label: '@grammyjs/parse-mode',
                mode: 'ENTITIES',
                fn: () => {
                    const n = seq++;
                    return fmt`${b}${EMOJI} Deploy #${n} — ${UNSAFE_NAME}${b}\nService: ${grammyCode}api-gw-${n}${grammyCode} | Env: ${b}prod${b}\nStatus: ${i}canary healthy (p95 14ms)${i}\nLinks: ${grammyLink(UNSAFE_URL)}Dashboard${grammyLink(UNSAFE_URL)} · ${grammyLink('https://status.example.com')}Status${grammyLink('https://status.example.com')}\n${FormattedString.blockquote(fmt`Owner: ${b}${UNSAFE_NAME}${b} | Sha: ${grammyCode}9f4c2e1${grammyCode}`)}\n${grammyPre('ts')}${UNSAFE_CODE}${grammyPre('ts')}`;
                },
                validate: verifyEntities(UNSAFE_NAME),
            },
            {
                label: '@gramio/format',
                mode: 'ENTITIES',
                fn: () => {
                    const n = seq++;
                    return gramioFormat`${gramioBold(`${EMOJI} Deploy #${n} — ${UNSAFE_NAME}`)}\nService: ${gramioCode(`api-gw-${n}`)} | Env: ${gramioBold('prod')}\nStatus: ${gramioItalic('canary healthy (p95 14ms)')}\nLinks: ${gramioLink('Dashboard', UNSAFE_URL)} · ${gramioLink('Status', 'https://status.example.com')}\nOwner: ${gramioBold(UNSAFE_NAME)} | Sha: ${gramioCode('9f4c2e1')}\n${gramioPre(UNSAFE_CODE, 'ts')}`;
                },
                validate: verifyEntities(UNSAFE_NAME),
            },
            {
                label: 'telegraf/format',
                mode: 'ENTITIES',
                fn: () => {
                    const n = seq++;
                    return tgFmt([
                        tgBold(`${EMOJI} Deploy #${n} — ${UNSAFE_NAME}`),
                        `\nService: `,
                        tgCode(`api-gw-${n}`),
                        ' | Env: ',
                        tgBold('prod'),
                        '\nStatus: ',
                        tgItalic('canary healthy (p95 14ms)'),
                        '\nLinks: ',
                        tgLink('Dashboard', UNSAFE_URL),
                        ' · ',
                        tgLink('Status', 'https://status.example.com'),
                        '\nOwner: ',
                        tgBold(UNSAFE_NAME),
                        ' | Sha: ',
                        tgCode('9f4c2e1'),
                        '\n',
                        tgPre('ts')(UNSAFE_CODE),
                    ]);
                },
                validate: verifyEntities(UNSAFE_NAME),
            },
            {
                label: '@teleframe/view JSX',
                mode: 'HTML',
                fn: () => {
                    const n = seq++;
                    return renderToString(
                        <>
                            <Bold>{`${EMOJI} Deploy #${n} — ${UNSAFE_NAME}`}</Bold>
                            <Br />
                            Service: <Code>{`api-gw-${n}`}</Code> | Env: <Bold>prod</Bold>
                            <Br />
                            Status: <Italic>canary healthy (p95 14ms)</Italic>
                            <Br />
                            Links: <Link href={UNSAFE_URL}>Dashboard</Link> ·{' '}
                            <Link href="https://status.example.com">Status</Link>
                            <Br />
                            <Blockquote>
                                Owner: <Bold>{UNSAFE_NAME}</Bold> | Sha: <Code>9f4c2e1</Code>
                            </Blockquote>
                            <Br />
                            <Pre language="ts">{UNSAFE_CODE}</Pre>
                        </>,
                    );
                },
                validate: verifyHtml('John &amp; Co &lt;Dev&gt;'),
            },
            {
                label: 'react-dom/server',
                mode: 'HTML',
                fn: () => {
                    const n = seq++;
                    return renderToStaticMarkup(
                        createElement(
                            Fragment,
                            null,
                            createElement('b', null, `${EMOJI} Deploy #${n} — ${UNSAFE_NAME}`),
                            '\nService: ',
                            createElement('code', null, `api-gw-${n}`),
                            ' | Env: ',
                            createElement('b', null, 'prod'),
                            '\nStatus: ',
                            createElement('i', null, 'canary healthy (p95 14ms)'),
                            '\nLinks: ',
                            createElement('a', { href: UNSAFE_URL }, 'Dashboard'),
                            ' · ',
                            createElement('a', { href: 'https://status.example.com' }, 'Status'),
                            '\n',
                            createElement(
                                'blockquote',
                                null,
                                'Owner: ',
                                createElement('b', null, UNSAFE_NAME),
                                ' | Sha: ',
                                createElement('code', null, '9f4c2e1'),
                            ),
                            '\n',
                            createElement(
                                'pre',
                                null,
                                createElement('code', { className: 'language-ts' }, UNSAFE_CODE),
                            ),
                        ),
                    );
                },
                validate: verifyHtml('John &amp; Co &lt;Dev&gt;'),
            },
            {
                label: 'Raw Template + escapeHtml',
                mode: 'HTML',
                fn: () => {
                    const n = seq++;
                    const escName = escapeHtml(UNSAFE_NAME);
                    const escUrl = escapeHtml(UNSAFE_URL);
                    const escCode = escapeHtml(UNSAFE_CODE);
                    return `<b>${EMOJI} Deploy #${n} — ${escName}</b>\nService: <code>api-gw-${n}</code> | Env: <b>prod</b>\nStatus: <i>canary healthy (p95 14ms)</i>\nLinks: <a href="${escUrl}">Dashboard</a> · <a href="https://status.example.com">Status</a>\n<blockquote>Owner: <b>${escName}</b> | Sha: <code>9f4c2e1</code></blockquote>\n<pre><code class="language-ts">${escCode}</code></pre>`;
                },
                validate: verifyHtml('John &amp; Co &lt;Dev&gt;'),
            },
        ],
    );

    // W3: 50-Item Dynamic List (150 entities)
    const w3 = runWorkload(
        'W3: 50-Item Dynamic List',
        '150 entities (bullet + bold index + code key + italic status per row)',
        1500,
        [
            {
                label: '@teleframe/view JSX',
                mode: 'ENTITIES',
                fn: () =>
                    render(
                        <>
                            {LIST_ITEMS.map((item) => (
                                <>
                                    • <Bold>{`#${item.id}`}</Bold> <Code>{item.key}</Code>{' '}
                                    <Italic>{item.status}</Italic>
                                    <Br />
                                </>
                            ))}
                        </>,
                    ),
                validate: verifyEntities('svc_49_<prod>&49'),
            },
            {
                label: '@teleframe/view Functional',
                mode: 'ENTITIES',
                fn: () =>
                    render(
                        LIST_ITEMS.map((item) => [
                            '• ',
                            Bold(`#${item.id}`),
                            ' ',
                            Code(item.key),
                            ' ',
                            Italic(item.status),
                            Br(),
                        ]),
                    ),
                validate: verifyEntities('svc_49_<prod>&49'),
            },
            {
                label: '@grammyjs/parse-mode',
                mode: 'ENTITIES',
                fn: () =>
                    FormattedString.join(
                        LIST_ITEMS.map(
                            (item) =>
                                fmt`• ${b}#${item.id}${b} ${grammyCode}${item.key}${grammyCode} ${i}${item.status}${i}`,
                        ),
                        '\n',
                    ),
                validate: verifyEntities('svc_49_<prod>&49'),
            },
            {
                label: '@gramio/format',
                mode: 'ENTITIES',
                fn: () =>
                    gramioJoin(
                        LIST_ITEMS,
                        (item) =>
                            gramioFormat`• ${gramioBold(`#${item.id}`)} ${gramioCode(item.key)} ${gramioItalic(item.status)}`,
                        '\n',
                    ),
                validate: verifyEntities('svc_49_<prod>&49'),
            },
            {
                label: 'telegraf/format',
                mode: 'ENTITIES',
                fn: () =>
                    tgJoin(
                        LIST_ITEMS.map((item) =>
                            tgFmt([
                                '• ',
                                tgBold(`#${item.id}`),
                                ' ',
                                tgCode(item.key),
                                ' ',
                                tgItalic(item.status),
                            ]),
                        ),
                        '\n',
                    ),
                validate: verifyEntities('svc_49_<prod>&49'),
            },
            {
                label: '@teleframe/view JSX',
                mode: 'HTML',
                fn: () =>
                    renderToString(
                        <>
                            {LIST_ITEMS.map((item) => (
                                <>
                                    • <Bold>{`#${item.id}`}</Bold> <Code>{item.key}</Code>{' '}
                                    <Italic>{item.status}</Italic>
                                    <Br />
                                </>
                            ))}
                        </>,
                    ),
                validate: verifyHtml('svc_49_&lt;prod&gt;&amp;49'),
            },
            {
                label: 'react-dom/server',
                mode: 'HTML',
                fn: () =>
                    renderToStaticMarkup(
                        createElement(
                            Fragment,
                            null,
                            LIST_ITEMS.map((item) =>
                                createElement(
                                    Fragment,
                                    { key: item.id },
                                    '• ',
                                    createElement('b', null, `#${item.id}`),
                                    ' ',
                                    createElement('code', null, item.key),
                                    ' ',
                                    createElement('i', null, item.status),
                                    '\n',
                                ),
                            ),
                        ),
                    ),
                validate: verifyHtml('svc_49_&lt;prod&gt;&amp;49'),
            },
            {
                label: 'Raw Template + escapeHtml',
                mode: 'HTML',
                fn: () => {
                    let out = '';
                    for (let idx = 0; idx < LIST_ITEMS.length; idx++) {
                        const item = LIST_ITEMS[idx];
                        out += `• <b>#${item.id}</b> <code>${escapeHtml(item.key)}</code> <i>${escapeHtml(item.status)}</i>\n`;
                    }
                    return out;
                },
                validate: verifyHtml('svc_49_&lt;prod&gt;&amp;49'),
            },
        ],
    );

    // W4: Heavy XSS / Escaping Stress
    const w4 = runWorkload(
        'W4: Heavy XSS / Escaping Stress',
        `${XSS_STRESS.length} chars dense with &, <, >, ", ', and astral emojis`,
        4000,
        [
            {
                label: '@teleframe/view JSX',
                mode: 'ENTITIES',
                fn: () =>
                    render(
                        <>
                            <Bold>{XSS_STRESS}</Bold> <Italic>{EMOJI}</Italic>
                        </>,
                    ),
                validate: verifyEntities('<script>alert("xss&1")</script>'),
            },
            {
                label: '@teleframe/view Functional',
                mode: 'ENTITIES',
                fn: () => render([Bold(XSS_STRESS), ' ', Italic(EMOJI)]),
                validate: verifyEntities('<script>alert("xss&1")</script>'),
            },
            {
                label: '@grammyjs/parse-mode',
                mode: 'ENTITIES',
                fn: () => fmt`${b}${XSS_STRESS}${b} ${i}${EMOJI}${i}`,
                validate: verifyEntities('<script>alert("xss&1")</script>'),
            },
            {
                label: '@gramio/format',
                mode: 'ENTITIES',
                fn: () => gramioFormat`${gramioBold(XSS_STRESS)} ${gramioItalic(EMOJI)}`,
                validate: verifyEntities('<script>alert("xss&1")</script>'),
            },
            {
                label: 'telegraf/format',
                mode: 'ENTITIES',
                fn: () => tgFmt([tgBold(XSS_STRESS), ' ', tgItalic(EMOJI)]),
                validate: verifyEntities('<script>alert("xss&1")</script>'),
            },
            {
                label: '@teleframe/view JSX',
                mode: 'HTML',
                fn: () =>
                    renderToString(
                        <>
                            <Bold>{XSS_STRESS}</Bold> <Italic>{EMOJI}</Italic>
                        </>,
                    ),
                validate: verifyHtml('&lt;script&gt;'),
            },
            {
                label: 'react-dom/server',
                mode: 'HTML',
                fn: () =>
                    renderToStaticMarkup(
                        createElement(
                            Fragment,
                            null,
                            createElement('b', null, XSS_STRESS),
                            ' ',
                            createElement('i', null, EMOJI),
                        ),
                    ),
                validate: verifyHtml('&lt;script&gt;'),
            },
            {
                label: 'Raw Template + escapeHtml',
                mode: 'HTML',
                fn: () => `<b>${escapeHtml(XSS_STRESS)}</b> <i>${escapeHtml(EMOJI)}</i>`,
                validate: verifyHtml('&lt;script&gt;'),
            },
        ],
    );

    return [w1, w2, w3, w4];
}

if (import.meta.main) {
    await runCompetitorsSuite();
}
