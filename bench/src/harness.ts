/**
 * @fileoverview High-precision benchmark harness, statistics, assertions, and table formatters
 * @module bench/harness
 */

/**
 * Volatile accumulator preventing JIT dead-code elimination of benchmark results.
 */
export let benchSink = 0;

/**
 * Resets or adds a numeric checksum directly into the volatile sink.
 */
export function addSink(value: number): void {
    benchSink += value;
}

/**
 * Accumulates structural size metrics from any benchmark return value into `benchSink`.
 */
export function consumeOutput(value: unknown): void {
    if (value === null || value === undefined) {
        return;
    }
    if (typeof value === 'string') {
        benchSink += value.length;
        return;
    }
    if (typeof value === 'number') {
        benchSink += value;
        return;
    }
    if (typeof value === 'boolean') {
        benchSink += value ? 1 : 0;
        return;
    }
    if (Array.isArray(value)) {
        benchSink += value.length;
        for (let i = 0; i < value.length; i++) {
            const item = value[i];
            if (typeof item === 'string') {
                benchSink += item.length;
            } else if (item && typeof item === 'object') {
                const rec = item as Record<string, unknown>;
                if (typeof rec.text === 'string') benchSink += rec.text.length;
                if (typeof rec.html === 'string') benchSink += rec.html.length;
                if (Array.isArray(rec.entities)) benchSink += rec.entities.length;
            }
        }
        return;
    }
    if (typeof value === 'object') {
        const rec = value as Record<string, unknown>;
        if (typeof rec.text === 'string') benchSink += rec.text.length;
        if (typeof rec.rawText === 'string') benchSink += rec.rawText.length;
        if (typeof rec.html === 'string') benchSink += rec.html.length;
        if (Array.isArray(rec.entities)) benchSink += rec.entities.length;
        if (Array.isArray(rec.rawEntities)) benchSink += rec.rawEntities.length;
        if (Array.isArray(rec.blocks)) benchSink += rec.blocks.length;
        if (Array.isArray(rec.media)) benchSink += rec.media.length;
    }
}

export interface MeasureOptions {
    /** Number of timed calls per round. */
    iterations?: number;
    /** Number of measured rounds (default: 7). */
    rounds?: number;
    /** Explicit warmup iterations (default: min(floor(iterations / 4), 1500)). */
    warmup?: number;
    /** Trigger Bun.gc(true) before timing if available (default: true). */
    gc?: boolean;
}

export interface BenchResult {
    group: string;
    label: string;
    mode: string;
    iterations: number;
    rounds: number;
    opsPerSec: number;
    medianMicros: number;
    minMicros: number;
    maxMicros: number;
}

export interface CompareGroup {
    workload: string;
    description: string;
    results: BenchResult[];
}

export interface AbResult {
    category: string;
    scenario: string;
    mode: 'ENTITIES' | 'HTML' | 'BLOCKS' | 'RICH_HTML';
    baseline: BenchResult;
    current: BenchResult;
    /** baseline.medianMicros / current.medianMicros (> 1.0 means current is faster). */
    ratio: number;
}

export interface AbSummary {
    results: AbResult[];
    geoMeanByMode: Record<string, number>;
    overallGeoMean: number;
}

export interface PythonBenchResult {
    workload: string;
    library: string;
    mode: string;
    iterations: number;
    rounds: number;
    opsPerSec: number;
    medianMicros: number;
    minMicros: number;
    maxMicros: number;
}

export interface PythonSuiteOutput {
    python_version: string;
    packages: Record<string, string | null>;
    results: PythonBenchResult[];
    sink: number;
}

const getNowNs = (): number => {
    if (typeof Bun !== 'undefined' && typeof Bun.nanoseconds === 'function') {
        return Bun.nanoseconds();
    }
    return performance.now() * 1_000_000;
};

const maybeGc = (enabled: boolean): void => {
    if (!enabled) return;
    if (typeof Bun !== 'undefined' && typeof Bun.gc === 'function') {
        Bun.gc(true);
    }
};

const computeMedian = (values: number[]): number => {
    const sorted = [...values].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
};

/**
 * Verifies a benchmark function produces valid, expected output before timing begins.
 */
export function assertOutput<T>(
    label: string,
    fn: () => T,
    validator?: (output: T) => void | boolean | string,
): T {
    const output = fn();
    if (output === null || output === undefined) {
        throw new Error(`[CORRECTNESS] ${label}: returned null/undefined`);
    }
    if (typeof output === 'string' && output.length === 0) {
        throw new Error(`[CORRECTNESS] ${label}: returned empty string`);
    }
    if (validator) {
        const res = validator(output);
        if (res === false) {
            throw new Error(`[CORRECTNESS] ${label}: validation failed`);
        }
        if (typeof res === 'string') {
            throw new Error(`[CORRECTNESS] ${label}: ${res}`);
        }
    }
    consumeOutput(output);
    return output;
}

/**
 * Executes a multi-round microbenchmark with warmup, optional GC, and median aggregation.
 */
export function measureBench(
    group: string,
    label: string,
    mode: string,
    fn: () => unknown,
    options: MeasureOptions = {},
): BenchResult {
    const iterations = options.iterations ?? 3000;
    const rounds = options.rounds ?? 7;
    const warmup = options.warmup ?? Math.min(Math.floor(iterations / 4), 1500);
    const doGc = options.gc ?? true;

    for (let i = 0; i < warmup; i++) {
        consumeOutput(fn());
    }

    maybeGc(doGc);

    const roundMicros: number[] = [];
    for (let r = 0; r < rounds; r++) {
        const startNs = getNowNs();
        for (let i = 0; i < iterations; i++) {
            consumeOutput(fn());
        }
        const elapsedNs = getNowNs() - startNs;
        const microsPerOp = elapsedNs / 1000 / iterations;
        roundMicros.push(microsPerOp);
    }

    const medianMicros = computeMedian(roundMicros);
    const minMicros = Math.min(...roundMicros);
    const maxMicros = Math.max(...roundMicros);
    const opsPerSec = medianMicros > 0 ? Math.round(1_000_000 / medianMicros) : 0;

    return {
        group,
        label,
        mode,
        iterations,
        rounds,
        opsPerSec,
        medianMicros,
        minMicros,
        maxMicros,
    };
}

/**
 * Computes the geometric mean of positive numbers. Returns 1 for empty arrays.
 */
export function geoMean(values: number[]): number {
    const positive = values.filter((v) => Number.isFinite(v) && v > 0);
    if (positive.length === 0) return 1;
    let logSum = 0;
    for (const v of positive) {
        logSum += Math.log(v);
    }
    return Math.exp(logSum / positive.length);
}

/**
 * Formats a speedup ratio comparing current latency against baseline latency.
 * Examples: `"2.45x faster (+59%)"`, `"1.12x slower (+12%)"`, `"1.00x (parity)"`.
 */
export function formatSpeedup(currentMicros: number, baselineMicros: number): string {
    if (currentMicros <= 0 || baselineMicros <= 0) return 'n/a';
    const ratio = baselineMicros / currentMicros;
    if (Math.abs(ratio - 1) < 0.015) {
        return `${ratio.toFixed(2)}x (parity)`;
    }
    if (ratio > 1) {
        const pct = Math.round((1 - currentMicros / baselineMicros) * 100);
        return `${ratio.toFixed(2)}x faster (-${pct}% time)`;
    }
    const slower = currentMicros / baselineMicros;
    const pct = Math.round((slower - 1) * 100);
    return `${slower.toFixed(2)}x slower (+${pct}% time)`;
}

export function formatMicros(micros: number): string {
    if (micros >= 1000) return `${micros.toFixed(1)} μs`;
    if (micros >= 10) return `${micros.toFixed(2)} μs`;
    return `${micros.toFixed(3)} μs`;
}

export function formatOps(ops: number): string {
    return `${ops.toLocaleString('en-US')} ops/s`;
}

export function padRight(text: string, width: number): string {
    return text.length >= width ? text : text + ' '.repeat(width - text.length);
}

export function padLeft(text: string, width: number): string {
    return text.length >= width ? text : ' '.repeat(width - text.length) + text;
}

export function rule(width = 116, char = '-'): string {
    return char.repeat(width);
}

export interface TableColumn {
    header: string;
    align?: 'left' | 'right';
}

export function printTable(columns: TableColumn[], rows: string[][]): void {
    const widths = columns.map((col, idx) => {
        let max = col.header.length;
        for (const row of rows) {
            const cell = row[idx] ?? '';
            if (cell.length > max) max = cell.length;
        }
        return max;
    });

    const formatRow = (cells: string[]): string =>
        cells
            .map((cell, idx) =>
                columns[idx]?.align === 'right'
                    ? padLeft(cell, widths[idx])
                    : padRight(cell, widths[idx]),
            )
            .join(' | ');

    const headerLine = formatRow(columns.map((c) => c.header));
    const sepLine = widths.map((w) => '-'.repeat(w)).join('-+-');

    console.log(headerLine);
    console.log(sepLine);
    for (const row of rows) {
        console.log(formatRow(row));
    }
}

export function printSectionHeader(title: string, subtitle?: string): void {
    console.log(`\n${rule(116, '=')}`);
    console.log(title);
    if (subtitle) console.log(subtitle);
    console.log(rule(116, '='));
}
