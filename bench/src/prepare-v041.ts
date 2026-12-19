/**
 * @fileoverview Ensures the cached v0.4.1 release dist/ build exists for A/B regression benchmarks
 * @module bench/prepare-v041
 */

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Returns the path to `bench/.cache/v0.4.1/dist`, extracting and building git tag `v0.4.1`
 * automatically if the cached artifacts are missing.
 */
export function ensureV041Dist(rootDir: string): string {
    const cacheDir = join(rootDir, 'bench', '.cache', 'v0.4.1');
    const distDir = join(cacheDir, 'dist');
    const nativeEntry = join(distDir, 'native', 'index.js');
    const richEntry = join(distDir, 'rich', 'index.js');

    if (existsSync(nativeEntry) && existsSync(richEntry)) {
        return distDir;
    }

    mkdirSync(cacheDir, { recursive: true });

    const archiveCheck = join(cacheDir, 'build.ts');
    if (!existsSync(archiveCheck)) {
        const tarBuffer = execFileSync('git', ['archive', '--format=tar', 'v0.4.1'], {
            cwd: rootDir,
            maxBuffer: 64 * 1024 * 1024,
        });
        execFileSync('tar', ['-xf', '-', '-C', cacheDir], {
            input: tarBuffer,
        });
    }

    execFileSync('bun', ['build.ts', '--prod', '--no-types'], {
        cwd: cacheDir,
        stdio: 'inherit',
    });

    if (!existsSync(nativeEntry) || !existsSync(richEntry)) {
        throw new Error(
            `Failed to build v0.4.1 baseline dist at ${distDir} (missing native/index.js or rich/index.js)`,
        );
    }

    return distDir;
}
