/**
 * @fileoverview Runs the Python 3.14 cross-ecosystem benchmark script and formats results
 * @module bench/run-python
 */

import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
    type PythonSuiteOutput,
    addSink,
    formatMicros,
    formatOps,
    printSectionHeader,
    printTable,
} from './harness.ts';

/**
 * Executes `bench/python/compare_python.py --json` using the cached venv Python (if present)
 * or system `python3`, prints a formatted table, and returns the parsed JSON output.
 */
export async function runPythonSuite(): Promise<PythonSuiteOutput | null> {
    const rootDir = resolve(fileURLToPath(new URL('../..', import.meta.url)));
    const venvPython = resolve(rootDir, 'bench', '.cache', 'py-venv', 'bin', 'python');
    const pythonBin = existsSync(venvPython) ? venvPython : 'python3';
    const scriptPath = resolve(rootDir, 'bench', 'python', 'compare_python.py');

    printSectionHeader(
        'CROSS-ECOSYSTEM PYTHON BENCHMARK SUITE (W1–W4)',
        `Runtime: ${pythonBin} • 7 rounds/median • aiogram / jinja2 / stdlib html.escape`,
    );

    let rawJson: string;
    try {
        rawJson = execFileSync(pythonBin, [scriptPath, '--json'], {
            encoding: 'utf8',
            maxBuffer: 16 * 1024 * 1024,
        });
    } catch (err) {
        console.warn(`⚠️  Python benchmark skipped: ${(err as Error).message}`);
        return null;
    }

    const parsed = JSON.parse(rawJson) as PythonSuiteOutput;
    addSink(parsed.sink);

    console.log(
        `Python ${parsed.python_version} | aiogram=${parsed.packages.aiogram ?? 'skipped'} | jinja2=${parsed.packages.jinja2 ?? 'skipped'}\n`,
    );

    printTable(
        [
            { header: 'Workload', align: 'left' },
            { header: 'Library', align: 'left' },
            { header: 'Mode', align: 'left' },
            { header: 'Median μs/op', align: 'right' },
            { header: 'Median ops/s', align: 'right' },
            { header: 'Min..Max μs', align: 'right' },
        ],
        parsed.results.map((r) => [
            r.workload,
            r.library,
            r.mode,
            formatMicros(r.medianMicros),
            formatOps(r.opsPerSec),
            `${formatMicros(r.minMicros)}..${formatMicros(r.maxMicros)}`,
        ]),
    );

    return parsed;
}

if (import.meta.main) {
    await runPythonSuite();
}
