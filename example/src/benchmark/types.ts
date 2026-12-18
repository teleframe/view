/**
 * @fileoverview Benchmark reporting and round types
 * @module example/benchmark/types
 */

export type BenchmarkMode =
    'BASELINE' | 'HTML' | 'ENTITIES' | 'RICH' | 'RICH_HTML' | 'RICH_DRAFT' | 'RICH_FINAL';

export interface BenchmarkRound {
    opsPerSec: number;
    avgMicroseconds: number;
}

export interface BenchmarkReport {
    category: string;
    name: string;
    mode: BenchmarkMode;
    medianOps: number;
    medianMicros: number;
    minMicros: number;
    maxMicros: number;
}
