/**
 * @fileoverview Flat benchmark scenario trees (static cached, dynamic per-request JSX, and raw baseline)
 * @module example/benchmark/scenarios-flat
 */

import { Bold, Br, Code, Italic, escapeHtml, render, renderToString } from '@teleframe/view/native';
import { measureScenario } from './runner';

const buildMediumRows = (tick: number) =>
    Array.from({ length: 20 }, (_, idx) => ({
        idx,
        latency: `${idx * 2 + 5 + (tick % 3)}ms`,
        state: 'nominal',
    }));

const renderMediumBaselineHtml = (rows: ReturnType<typeof buildMediumRows>): string => {
    let out = '';
    for (let i = 0; i < rows.length; i++) {
        const row = rows[i]!;
        out += `• Node <b>#${row.idx}</b>: latency <code>${escapeHtml(row.latency)}</code> (<i>${escapeHtml(row.state)}</i>)\n`;
    }
    return out;
};

export function runFlatScenarios(): void {
    console.log('\n📂 1. FLAT MESSAGES (Disjoint Entities, Dynamic JSX & Raw Baseline):');
    console.log(
        '----------------------------------------------------------------------------------------------------',
    );

    // 1.1 Simple Flat (3 disjoint entities) — baseline, static, dynamic
    let simpleTick = 0;
    const simpleFlatTree = (
        <>
            <Bold>Status:</Bold> Server is <Italic>healthy</Italic> and responding{' '}
            <Code>200 OK</Code>.
        </>
    );
    measureScenario(
        'Flat Messages',
        '1.1 Simple Flat (raw template + escapeHtml)',
        'BASELINE',
        10000,
        5,
        () => {
            simpleTick += 1;
            const status = simpleTick % 2 === 0 ? 'healthy' : 'warm';
            return `<b>Status:</b> Server is <i>${escapeHtml(status)}</i> and responding <code>${escapeHtml('200 OK')}</code>.`;
        },
    );
    measureScenario(
        'Flat Messages',
        '1.1 Simple Flat (3 entities, static cached)',
        'HTML',
        10000,
        5,
        () => renderToString(simpleFlatTree),
    );
    measureScenario(
        'Flat Messages',
        '1.1 Simple Flat (3 entities, static cached)',
        'ENTITIES',
        10000,
        5,
        () => render(simpleFlatTree),
    );
    measureScenario(
        'Flat Messages',
        '1.1 Simple Flat (3 entities, dynamic JSX)',
        'HTML',
        10000,
        5,
        () => {
            simpleTick += 1;
            const status = simpleTick % 2 === 0 ? 'healthy' : 'warm';
            return renderToString(
                <>
                    <Bold>Status:</Bold> Server is <Italic>{status}</Italic> and responding{' '}
                    <Code>200 OK</Code>.
                </>,
            );
        },
    );
    measureScenario(
        'Flat Messages',
        '1.1 Simple Flat (3 entities, dynamic JSX)',
        'ENTITIES',
        10000,
        5,
        () => {
            simpleTick += 1;
            const status = simpleTick % 2 === 0 ? 'healthy' : 'warm';
            return render(
                <>
                    <Bold>Status:</Bold> Server is <Italic>{status}</Italic> and responding{' '}
                    <Code>200 OK</Code>.
                </>,
            );
        },
    );

    // 1.2 Medium Flat List (20 × 3 = 60 disjoint entities) — baseline, static, dynamic
    let mediumTick = 0;
    const mediumFlatItems = Array.from({ length: 20 }, (_, idx) => (
        <>
            • Node <Bold>#{idx}</Bold>: latency <Code>{`${idx * 2 + 5}ms`}</Code> (
            <Italic>nominal</Italic>)
            <Br />
        </>
    ));
    const mediumFlatTree = <>{mediumFlatItems}</>;
    measureScenario(
        'Flat Messages',
        '1.2 Medium Flat (raw template + escapeHtml)',
        'BASELINE',
        5000,
        5,
        () => {
            mediumTick += 1;
            return renderMediumBaselineHtml(buildMediumRows(mediumTick));
        },
    );
    measureScenario(
        'Flat Messages',
        '1.2 Medium Flat (60 entities, static cached)',
        'HTML',
        5000,
        5,
        () => renderToString(mediumFlatTree),
    );
    measureScenario(
        'Flat Messages',
        '1.2 Medium Flat (60 entities, static cached)',
        'ENTITIES',
        5000,
        5,
        () => render(mediumFlatTree),
    );
    measureScenario(
        'Flat Messages',
        '1.2 Medium Flat (60 entities, dynamic JSX)',
        'HTML',
        2000,
        5,
        () => {
            mediumTick += 1;
            const rows = buildMediumRows(mediumTick);
            return renderToString(
                <>
                    {rows.map((row) => (
                        <>
                            • Node <Bold>#{row.idx}</Bold>: latency <Code>{row.latency}</Code> (
                            <Italic>{row.state}</Italic>)
                            <Br />
                        </>
                    ))}
                </>,
            );
        },
    );
    measureScenario(
        'Flat Messages',
        '1.2 Medium Flat (60 entities, dynamic JSX)',
        'ENTITIES',
        2000,
        5,
        () => {
            mediumTick += 1;
            const rows = buildMediumRows(mediumTick);
            return render(
                <>
                    {rows.map((row) => (
                        <>
                            • Node <Bold>#{row.idx}</Bold>: latency <Code>{row.latency}</Code> (
                            <Italic>{row.state}</Italic>)
                            <Br />
                        </>
                    ))}
                </>,
            );
        },
    );

    // 1.3 Dense Bulk Flat List (80 × 2 = 160 entities)
    const denseFlatItems = Array.from({ length: 80 }, (_, idx) => (
        <>
            • Task <Bold>#{idx}</Bold>: key <Code>{`k_${idx}`}</Code>
            <Br />
        </>
    ));
    const denseFlatTree = <>{denseFlatItems}</>;
    measureScenario(
        'Flat Messages',
        '1.3 Dense Bulk Flat (160 entities, static)',
        'HTML',
        2000,
        5,
        () => renderToString(denseFlatTree),
    );
    measureScenario(
        'Flat Messages',
        '1.3 Dense Bulk Flat (160 entities, static)',
        'ENTITIES',
        2000,
        5,
        () => render(denseFlatTree),
    );
}
