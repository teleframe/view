/**
 * @fileoverview Orchestrator for all @teleframe/view benchmark suites
 * Supports `--suite=ab|compare|view|python` (default: run all 4).
 * @module bench/index
 */

import {
    type AbSummary,
    type BenchResult,
    type CompareGroup,
    type PythonSuiteOutput,
    benchSink,
    formatMicros,
    formatOps,
    printSectionHeader,
    rule,
} from './harness.ts';
import { runPythonSuite } from './run-python.ts';
import { runAbSuite } from './suite-ab.tsx';
import { runCompetitorsSuite } from './suite-competitors.tsx';
import { runViewSuite } from './suite-view.tsx';

type SuiteKey = 'ab' | 'compare' | 'view' | 'python';

function parseSelectedSuites(argv: string[]): SuiteKey[] {
    const suiteArg = argv.find((arg) => arg.startsWith('--suite='));
    if (!suiteArg) {
        return ['ab', 'compare', 'view', 'python'];
    }
    const value = suiteArg.slice('--suite='.length).trim().toLowerCase();
    if (value === 'all' || value === '') {
        return ['ab', 'compare', 'view', 'python'];
    }
    const parts = value.split(',').map((s) => s.trim()) as SuiteKey[];
    const valid = new Set<SuiteKey>(['ab', 'compare', 'view', 'python']);
    for (const part of parts) {
        if (!valid.has(part)) {
            throw new Error(
                `Unknown suite "${part}". Expected one of: ab, compare, view, python, all.`,
            );
        }
    }
    return parts;
}

async function main(): Promise<void> {
    const selected = parseSelectedSuites(process.argv.slice(2));
    console.log(`\n${rule(116, '=')}`);
    console.log(`⚡ @teleframe/view BENCHMARK SUITE — Running: ${selected.join(', ')}`);
    console.log(rule(116, '='));

    let abSummary: AbSummary | null = null;
    let compareGroups: CompareGroup[] | null = null;
    let viewResults: BenchResult[] | null = null;
    let pythonOutput: PythonSuiteOutput | null = null;

    if (selected.includes('ab')) {
        abSummary = await runAbSuite();
    }
    if (selected.includes('compare')) {
        compareGroups = await runCompetitorsSuite();
    }
    if (selected.includes('view')) {
        viewResults = await runViewSuite();
    }
    if (selected.includes('python')) {
        pythonOutput = await runPythonSuite();
    }

    printSectionHeader('EXECUTIVE SUMMARY');
    if (abSummary) {
        const parts = Object.entries(abSummary.geoMeanByMode).map(
            ([mode, gm]) => `${mode} ${gm.toFixed(2)}x`,
        );
        console.log(
            `• A/B vs v0.4.1       : overall ${abSummary.overallGeoMean.toFixed(2)}x geometric mean (${parts.join(', ')})`,
        );
    }
    if (compareGroups) {
        for (const group of compareGroups) {
            const viewEnt = group.results.find(
                (r) => r.label === '@teleframe/view Functional' && r.mode === 'ENTITIES',
            );
            const viewHtml = group.results.find(
                (r) => r.label === '@teleframe/view JSX' && r.mode === 'HTML',
            );
            const pyEnt = pythonOutput?.results.find(
                (r) => r.workload === group.workload && r.mode === 'ENTITIES',
            );
            const chunks: string[] = [];
            if (viewEnt) {
                chunks.push(
                    `View Func ENTITIES ${formatMicros(viewEnt.medianMicros)} (${formatOps(viewEnt.opsPerSec)})`,
                );
            }
            if (viewHtml) {
                chunks.push(
                    `View JSX HTML ${formatMicros(viewHtml.medianMicros)} (${formatOps(viewHtml.opsPerSec)})`,
                );
            }
            if (pyEnt) {
                chunks.push(
                    `aiogram ENTITIES ${formatMicros(pyEnt.medianMicros)} (${formatOps(pyEnt.opsPerSec)})`,
                );
            }
            console.log(`• ${group.workload.padEnd(28)}: ${chunks.join(' | ')}`);
        }
    }
    if (viewResults) {
        console.log(`• Internal Deep-Dive  : ${viewResults.length} microbenchmarks completed`);
    }
    if (pythonOutput) {
        console.log(
            `• Python Cross-Check  : Python ${pythonOutput.python_version} (${pythonOutput.results.length} measurements)`,
        );
    }
    console.log(`• Volatile Sink Check : ${benchSink}`);
    console.log(rule(116, '='));
}

await main();
