/**
 * @fileoverview High-precision benchmark runner and statistics engine
 * @module example/benchmark/runner
 */

import type { BenchmarkMode, BenchmarkReport, BenchmarkRound } from './types';

export const reports: BenchmarkReport[] = [];

/**
 * Volatile accumulator preventing the JIT from dead-code-eliminating benchmark calls.
 */
export let benchSink = 0;

const consumeResult = (value: unknown): void => {
    if (typeof value === 'string') {
        benchSink = (benchSink + value.length) | 0;
    } else if (typeof value === 'number') {
        benchSink = (benchSink + value) | 0;
    } else if (value && typeof value === 'object') {
        const record = value as {
            text?: string;
            html?: string;
            entities?: unknown[];
            blocks?: unknown[];
            media?: unknown[];
        };
        if (typeof record.text === 'string') {
            benchSink = (benchSink + record.text.length) | 0;
        }
        if (typeof record.html === 'string') {
            benchSink = (benchSink + record.html.length) | 0;
        }
        if (Array.isArray(record.entities)) {
            benchSink = (benchSink + record.entities.length) | 0;
        }
        if (Array.isArray(record.blocks)) {
            benchSink = (benchSink + record.blocks.length) | 0;
        }
        if (Array.isArray(record.media)) {
            benchSink = (benchSink + record.media.length) | 0;
        }
    }
};

export function measureScenario(
    category: string,
    name: string,
    mode: BenchmarkMode,
    iterations: number,
    roundsCount: number,
    fn: () => unknown,
): BenchmarkReport {
    // 1. Warmup round to allow JIT optimization
    const warmupCount = Math.min(Math.floor(iterations / 4), 1000);
    for (let i = 0; i < warmupCount; i++) {
        consumeResult(fn());
    }

    // 2. Execute multiple independent measurement rounds
    const rounds: BenchmarkRound[] = [];
    for (let r = 0; r < roundsCount; r++) {
        const start = performance.now();
        for (let i = 0; i < iterations; i++) {
            consumeResult(fn());
        }
        const end = performance.now();
        const durationMs = end - start;
        const opsPerSec = Math.round(iterations / (durationMs / 1000));
        const avgMicroseconds = Number(((durationMs * 1000) / iterations).toFixed(2));
        rounds.push({ opsPerSec, avgMicroseconds });
    }

    // 3. Calculate statistics (median, min, max)
    rounds.sort((a, b) => a.avgMicroseconds - b.avgMicroseconds);
    const medianRound = rounds[Math.floor(rounds.length / 2)]!;
    const minMicros = rounds[0]!.avgMicroseconds;
    const maxMicros = rounds[rounds.length - 1]!.avgMicroseconds;

    const report: BenchmarkReport = {
        category,
        name,
        mode,
        medianOps: medianRound.opsPerSec,
        medianMicros: medianRound.avgMicroseconds,
        minMicros,
        maxMicros,
    };
    reports.push(report);

    const modeStr = mode.padEnd(10);
    const opsStr = `${report.medianOps.toLocaleString()} ops/s`.padStart(15);
    const latencyStr =
        `${report.medianMicros.toFixed(2)} μs/op (min: ${minMicros.toFixed(2)}, max: ${maxMicros.toFixed(2)})`.padStart(
            32,
        );
    console.log(`  [${modeStr}] ${name.padEnd(46)} | ${opsStr} | ${latencyStr}`);

    return report;
}
