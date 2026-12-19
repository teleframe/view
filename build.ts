#!/usr/bin/env bun
/**
 * @fileoverview Monorepo build orchestrator (ES6 / Bun)
 * Handles bundling, target outputs, declarations, and package mirroring.
 */

import { $, Glob } from 'bun';
import { dirname, join, relative } from 'node:path';
import { generateDeclarations } from './scripts/build/declarations.ts';
import { parseOptions } from './scripts/build/options.ts';
import { discoverPackages } from './scripts/build/packages.ts';

const ROOT_DIR = import.meta.dir;
const DIST_DIR = `${ROOT_DIR}/dist`;
const SRC_DIR = `${ROOT_DIR}/src`;
const EXTERNAL: string[] = [];

const toPosix = (p: string): string => p.replaceAll('\\', '/');

const annotatePureCalls = (code: string): string => {
    return code
        .replace(/(?<!__PURE__\*\/)(?<![.\w$])Symbol\.for\(/g, '/*@__PURE__*/Symbol.for(')
        .replace(/(?<!__PURE__\*\/)(?<![.\w$])new Set\(\[/g, '/*@__PURE__*/new Set([');
};

async function build() {
    const options = parseOptions();
    const start = performance.now();
    const modeLabel = options.isProd ? '\x1b[32mproduction\x1b[0m' : '\x1b[33mdevelopment\x1b[0m';
    const minifyLabel = options.minify ? 'enabled' : 'disabled';
    const typesLabel = options.emitTypes ? 'enabled' : 'disabled';

    console.log(
        `⚡ Starting build [mode: ${modeLabel}, minify: ${minifyLabel}, types: ${typesLabel}]...`,
    );

    // 1. Clean dist/
    await $`rm -rf ${DIST_DIR}`.quiet();
    await $`mkdir -p ${DIST_DIR}`.quiet();

    const packages = await discoverPackages(ROOT_DIR);
    const define: Record<string, string> = {
        'process.env.NODE_ENV': options.isProd ? '"production"' : '"development"',
    };

    // 2. Stage thin ESM wrappers so a single Bun.build can code-split across all entrypoints
    const entryDir = `${DIST_DIR}/.entries`;
    const stagedEntryFiles: string[] = [];
    await $`mkdir -p ${entryDir}`.quiet();

    const stageEntry = async (outRelPath: string, sourceFile: string): Promise<void> => {
        const wrapperPath = join(entryDir, outRelPath);
        await $`mkdir -p ${dirname(wrapperPath)}`.quiet();
        let relSource = toPosix(relative(dirname(wrapperPath), sourceFile));
        if (!relSource.startsWith('.')) relSource = `./${relSource}`;
        await Bun.write(wrapperPath, `export * from '${relSource}';\n`);
        stagedEntryFiles.push(wrapperPath);
    };

    // Root JSX runtimes (root index.js is emitted as a pure declarative ESM barrel below)
    for (const file of ['jsx-runtime', 'jsx-dev-runtime']) {
        const entry = `${SRC_DIR}/${file}.ts`;
        if (await Bun.file(entry).exists()) {
            await stageEntry(`${file}.ts`, entry);
        }
    }

    // Discovered module entrypoints (native/{index,jsx-runtime,jsx-dev-runtime,helpers}, rich/...)
    for (const pkg of packages) {
        for (const entry of pkg.entries) {
            await stageEntry(`${pkg.name}/${entry.subpath}.ts`, entry.sourceFile);
        }
    }

    // 3. Single code-split pure-ESM build across all staged entrypoints
    const result = await Bun.build({
        entrypoints: stagedEntryFiles,
        root: entryDir,
        outdir: DIST_DIR,
        splitting: true,
        naming: {
            entry: '[dir]/[name].js',
            chunk: '_chunks/chunk-[hash].js',
        },
        plugins: [
            {
                name: 'externalize-helpers-barrel',
                setup(b) {
                    b.onResolve({ filter: /^\.\/helpers\/index\.ts$/ }, (args) => {
                        if (toPosix(args.importer).endsWith('/lib/index.ts')) {
                            return { path: './helpers.js', external: true };
                        }
                        return undefined;
                    });
                },
            },
        ],
        target: 'node',
        format: 'esm',
        external: EXTERNAL,
        define,
        minify: options.minify,
    });

    await $`rm -rf ${entryDir}`.quiet();

    if (!result.success) {
        const logs = result.logs.map((l) => l.message).join('\n');
        throw new Error(`Bun.build failed:\n${logs}`);
    }

    // Emit pure declarative root ESM barrel (no __export runtime helpers; preserves tree-shaking)
    const hasNative = packages.some((p) => p.name === 'native');
    const hasRich = packages.some((p) => p.name === 'rich');
    const rootBarrelLines: string[] = [];
    if (hasNative) {
        rootBarrelLines.push("export * as native from './native/index.js';");
        rootBarrelLines.push("export * as Native from './native/index.js';");
    }
    if (hasRich) {
        rootBarrelLines.push("export * as rich from './rich/index.js';");
        rootBarrelLines.push("export * as Rich from './rich/index.js';");
    }
    if (hasNative) {
        rootBarrelLines.push("export * from './native/index.js';");
    }
    await Bun.write(`${DIST_DIR}/index.js`, `${rootBarrelLines.join('\n')}\n`);

    // Annotate top-level pure initializers so downstream bundlers can tree-shake unused symbols/sets
    if (options.isProd) {
        const jsGlob = new Glob('**/*.js');
        for await (const relPath of jsGlob.scan(DIST_DIR)) {
            const filePath = join(DIST_DIR, relPath);
            const content = await Bun.file(filePath).text();
            const annotated = annotatePureCalls(content);
            if (annotated !== content) {
                await Bun.write(filePath, annotated);
            }
        }
    }

    // Prune any 0-byte unreferenced chunks emitted by code splitting
    const preChunksDir = `${DIST_DIR}/_chunks`;
    if ((await $`test -d ${preChunksDir}`.quiet().nothrow()).exitCode === 0) {
        const allJsContents: string[] = [];
        const allJsGlob = new Glob('**/*.js');
        for await (const relPath of allJsGlob.scan(DIST_DIR)) {
            allJsContents.push(await Bun.file(join(DIST_DIR, relPath)).text());
        }
        const chunkGlob = new Glob('*.js');
        for await (const chunkName of chunkGlob.scan(preChunksDir)) {
            const chunkPath = join(preChunksDir, chunkName);
            if ((await Bun.file(chunkPath).size) === 0) {
                const isReferenced = allJsContents.some((content) => content.includes(chunkName));
                if (!isReferenced) {
                    await $`rm -f ${chunkPath}`.quiet();
                }
            }
        }
    }

    // 4. Generate TypeScript declarations
    if (options.emitTypes) {
        await generateDeclarations(ROOT_DIR, DIST_DIR, packages);
    }

    // 5. Mirror build artifacts into each module's dist directory
    const chunksDir = `${DIST_DIR}/_chunks`;
    const hasChunks = (await $`test -d ${chunksDir}`.quiet().nothrow()).exitCode === 0;
    for (const pkg of packages) {
        const pkgDist = `${ROOT_DIR}/packages/${pkg.name}/dist`;
        await $`rm -rf ${pkgDist}`.quiet();
        await $`mkdir -p ${pkgDist}`.quiet();
        await $`cp -r ${DIST_DIR}/${pkg.name}/. ${pkgDist}/`.quiet();

        if (hasChunks) {
            const pkgChunksDist = `${pkgDist}/_chunks`;
            await $`mkdir -p ${pkgChunksDist}`.quiet();
            await $`cp -r ${chunksDir}/. ${pkgChunksDist}/`.quiet();

            const pkgJsGlob = new Glob('**/*.js');
            for await (const relPath of pkgJsGlob.scan(pkgDist)) {
                if (toPosix(relPath).startsWith('_chunks/')) continue;
                const filePath = join(pkgDist, relPath);
                const fileDir = dirname(filePath);
                const content = await Bun.file(filePath).text();
                const updated = content.replace(
                    /(['"])(?:\.\.\/)+_chunks([^'"]*)\1/g,
                    (_, quote: string, subpath: string) => {
                        let rel = toPosix(relative(fileDir, `${pkgChunksDist}${subpath}`));
                        if (!rel.startsWith('.')) rel = `./${rel}`;
                        return `${quote}${rel}${quote}`;
                    },
                );
                if (updated !== content) {
                    await Bun.write(filePath, updated);
                }
            }
        }

        if (options.emitTypes) {
            const pkgCoreDist = `${pkgDist}/_core`;
            await $`mkdir -p ${pkgCoreDist}`.quiet();
            await $`cp -r ${DIST_DIR}/_core/. ${pkgCoreDist}/`.quiet().nothrow();

            const glob = new Glob('**/*.d.ts');
            for await (const relPath of glob.scan(pkgDist)) {
                if (toPosix(relPath).startsWith('_core/')) continue;
                const filePath = join(pkgDist, relPath);
                const fileDir = dirname(filePath);
                const content = await Bun.file(filePath).text();
                const updated = content.replace(
                    /(['"])(?:\.\.\/)+_core([^'"]*)\1/g,
                    (_, quote: string, subpath: string) => {
                        let rel = toPosix(relative(fileDir, `${pkgCoreDist}${subpath}`));
                        if (!rel.startsWith('.')) rel = `./${rel}`;
                        return `${quote}${rel}${quote}`;
                    },
                );
                if (updated !== content) {
                    await Bun.write(filePath, updated);
                }
            }
        }
    }

    const elapsed = (performance.now() - start).toFixed(0);
    console.log(`✨ Build completed successfully in \x1b[32m${elapsed}ms\x1b[0m\n`);
}

build().catch((err) => {
    console.error('❌ Build failed:', err);
    process.exit(1);
});
