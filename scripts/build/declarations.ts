/**
 * @fileoverview TypeScript declaration (.d.ts) generation and normalization
 * @module scripts/build/declarations
 */

import { $, Glob } from 'bun';
import { existsSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import type { PackageTarget } from './types.ts';

const toPosix = (p: string): string => p.replaceAll('\\', '/');

const toRelativeImport = (fileDir: string, target: string): string => {
    let rel = toPosix(relative(fileDir, target));
    if (!rel.startsWith('.')) rel = './' + rel;
    return rel;
};

const rewriteAlias = (
    content: string,
    pattern: RegExp,
    fileDir: string,
    targetDir: string,
): string => {
    return content.replace(pattern, (_, quote: string, subpath?: string) => {
        const target = subpath ? join(targetDir, subpath) : join(targetDir, 'index.js');
        return `${quote}${toRelativeImport(fileDir, target)}${quote}`;
    });
};

const normalizeRelativeSpecifier = (fileDir: string, rawPath: string): string => {
    const importPath = toPosix(rawPath);
    if (/\.(?:m|c)?js$/.test(importPath) || importPath.endsWith('.d.ts')) {
        return importPath;
    }
    if (/\.tsx?$/.test(importPath)) {
        return importPath.replace(/\.tsx?$/, '.js');
    }
    const resolvedPath = resolve(fileDir, importPath);
    if (existsSync(resolvedPath) && statSync(resolvedPath).isDirectory()) {
        return `${importPath}/index.js`;
    }
    return `${importPath}.js`;
};

/**
 * Normalizes all relative and alias imports in generated .d.ts files:
 * 1. Resolves internal workspace aliases and ../packages/.../lib paths to relative paths inside dist/.
 * 2. Normalizes path separators to POSIX `/` and converts extensionless/.ts/.tsx imports to .js.
 */
async function normalizeDeclarations(
    distDir: string,
    coreDir: string,
    nativeDir: string,
    richDir: string,
): Promise<void> {
    const glob = new Glob('**/*.d.ts');
    for await (const relPath of glob.scan(distDir)) {
        const filePath = join(distDir, relPath);
        const fileDir = dirname(filePath);
        let content = await Bun.file(filePath).text();

        // 1. Rewrite workspace aliases to relative paths inside dist/
        content = rewriteAlias(content, /(['"])@core(?:\/([^'"]+))?\1/g, fileDir, coreDir);
        content = rewriteAlias(
            content,
            /(['"])@(?:native|view\/native)(?:\/([^'"]+))?\1/g,
            fileDir,
            nativeDir,
        );
        content = rewriteAlias(content, /(['"])@rich(?:\/([^'"]+))?\1/g, fileDir, richDir);
        content = rewriteAlias(
            content,
            /(['"])@tags(?:\/([^'"]+))?\1/g,
            fileDir,
            join(nativeDir, 'tags'),
        );
        content = rewriteAlias(
            content,
            /(['"])@components(?:\/([^'"]+))?\1/g,
            fileDir,
            join(nativeDir, 'components'),
        );
        content = rewriteAlias(
            content,
            /(['"])@sanitizer(?:\/([^'"]+))?\1/g,
            fileDir,
            join(nativeDir, 'sanitizer'),
        );
        content = rewriteAlias(
            content,
            /(['"])@entities(?:\/([^'"]+))?\1/g,
            fileDir,
            join(nativeDir, 'entities'),
        );
        content = rewriteAlias(
            content,
            /(['"])@validation(?:\/([^'"]+))?\1/g,
            fileDir,
            join(nativeDir, 'validation'),
        );

        // 2. Rewrite escaped ../packages/{core,native,rich}/lib paths to dist/ targets
        content = rewriteAlias(
            content,
            /(['"])(?:\.\.\/)+packages\/core\/lib(?:\/([^'"]+))?\1/g,
            fileDir,
            coreDir,
        );
        content = rewriteAlias(
            content,
            /(['"])(?:\.\.\/)+packages\/native\/lib(?:\/([^'"]+))?\1/g,
            fileDir,
            nativeDir,
        );
        content = rewriteAlias(
            content,
            /(['"])(?:\.\.\/)+packages\/rich\/lib(?:\/([^'"]+))?\1/g,
            fileDir,
            richDir,
        );

        // 3. Normalize relative `from '...'` imports and `import('...')` type annotations
        content = content.replace(
            /(from\s+['"])(\.[^'"]+)(['"])/g,
            (_, prefix: string, importPath: string, suffix: string) =>
                `${prefix}${normalizeRelativeSpecifier(fileDir, importPath)}${suffix}`,
        );
        content = content.replace(
            /(import\(['"])(\.[^'"]+)(['"]\))/g,
            (_, prefix: string, importPath: string, suffix: string) =>
                `${prefix}${normalizeRelativeSpecifier(fileDir, importPath)}${suffix}`,
        );

        await Bun.write(filePath, content);
    }
}

/**
 * Runs tsc to generate .d.ts files and organizes them into the dist directory structure
 */
export const generateDeclarations = async (
    rootDir: string,
    distDir: string,
    packages: PackageTarget[],
): Promise<void> => {
    console.log('📘 Generating TypeScript declaration files (.d.ts)...');
    await $`bun x tsc -p tsconfig.build.json`.cwd(rootDir);

    // Copy internal core declarations to dist/_core before removing dist/packages
    const coreDistDir = `${distDir}/_core`;
    await $`mkdir -p ${coreDistDir}`.quiet();
    await $`cp -r ${distDir}/packages/core/lib/. ${coreDistDir}/`.quiet().nothrow();

    // Structure declarations for each public package target
    for (const pkg of packages) {
        await $`mkdir -p ${distDir}/${pkg.name}`.quiet();
        await $`cp -r ${distDir}/packages/${pkg.name}/lib/. ${distDir}/${pkg.name}/`
            .quiet()
            .nothrow();
        await $`cp -r ${distDir}/packages/${pkg.name}/components ${distDir}/${pkg.name}/`
            .quiet()
            .nothrow();

        const indexDts = `${distDir}/${pkg.name}/index.d.ts`;
        if (await Bun.file(indexDts).exists()) {
            const content = await Bun.file(indexDts).text();
            await Bun.write(
                indexDts,
                content
                    .replace(/'\.\.\/components'/g, "'./components'")
                    .replace(/"\.\.\/components"/g, '"./components"'),
            );
        }

        // Ensure flat subpath declarations exist (e.g., dist/native/helpers.d.ts, dist/rich/helpers.d.ts)
        for (const entry of pkg.entries) {
            if (entry.subpath === 'index') continue;
            const flatDts = `${distDir}/${pkg.name}/${entry.subpath}.d.ts`;
            const dirIndexDts = `${distDir}/${pkg.name}/${entry.subpath}/index.d.ts`;
            if (!(await Bun.file(flatDts).exists()) && (await Bun.file(dirIndexDts).exists())) {
                await Bun.write(flatDts, `export * from './${entry.subpath}/index.js';\n`);
            }
        }
    }

    await $`cp -r ${distDir}/src/. ${distDir}/`.quiet().nothrow();
    await $`rm -rf ${distDir}/packages ${distDir}/src`.quiet();

    // Generate root index.d.ts without TS2308 collisions (flat native + Native/Rich namespaces)
    const hasNative = packages.some((p) => p.name === 'native');
    const hasRich = packages.some((p) => p.name === 'rich');
    const lines: string[] = [];
    if (hasNative) {
        lines.push("import * as native from './native/index.js';");
    }
    if (hasRich) {
        lines.push("import * as rich from './rich/index.js';");
    }
    if (hasNative) {
        lines.push('export { native, native as Native };');
    }
    if (hasRich) {
        lines.push('export { rich, rich as Rich };');
    }
    if (hasNative) {
        lines.push("export * from './native/index.js';");
    }
    await Bun.write(`${distDir}/index.d.ts`, `${lines.join('\n')}\n`);

    await normalizeDeclarations(distDir, coreDistDir, `${distDir}/native`, `${distDir}/rich`);
};
