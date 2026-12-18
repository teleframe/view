/**
 * @fileoverview Pure Local High-Precision Benchmark Suite for @teleframe/view
 * Runs reproducible multi-round performance measurements across:
 * 1. Flat Messages (raw baseline, static cached & dynamic per-request JSX)
 * 2. Nested Messages (cascading hierarchies, dynamic compound dashboard & identical boundaries)
 * 3. Boundary Messages (exact 4096 message, 1024 caption, surrogate pairs, RawHtml)
 * 4. Validation Overhead Analysis (validate: 'message')
 * 5. Rich Messages (Bot API 10.5 release report, 20-col table, media dedup, <Thinking> draft vs final)
 */

import { benchSink } from './benchmark/runner';
import { runEdgeScenarios, runValidationScenarios } from './benchmark/scenarios-edge';
import { runFlatScenarios } from './benchmark/scenarios-flat';
import { runNestedScenarios } from './benchmark/scenarios-nested';
import { runRichScenarios } from './benchmark/scenarios-rich';

function runBenchmarkSuite() {
    console.log(
        '\n====================================================================================================',
    );
    console.log('⚡ TELEFRAME VIEW — REPRODUCIBLE MULTI-ROUND BENCHMARK SUITE (5 ROUNDS / MEDIAN)');
    console.log(
        '====================================================================================================',
    );

    runFlatScenarios();
    runNestedScenarios();
    runEdgeScenarios();
    runValidationScenarios();
    runRichScenarios();

    console.log(
        '\n====================================================================================================',
    );
    console.log(`✨ BENCHMARK SUITE COMPLETED SUCCESSFULLY (volatile sink checksum: ${benchSink})`);
    console.log(
        '====================================================================================================\n',
    );
}

runBenchmarkSuite();
