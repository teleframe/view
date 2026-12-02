/**
 * @fileoverview TypeScript declaration (.d.ts) generation and normalization
 * @module scripts/build/declarations
 */

import { $, Glob } from 'bun';
import { existsSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import type { PackageTarget } from './types';

const rewriteAlias = (
    content: string,
    pattern: RegExp,
    fileDir: string,
    targetDir: string,
): string => {
    return content.replace(pattern, (_, quote: string, subpath?: string) => {
        const target = subpath ? join(targetDir, subpath) : join(targetDir, 'index.js');
        let rel = relative(fileDir, target);
        if (!rel.startsWith('.')) rel = './' + rel;
        return `${quote}${rel}${quote}`;
    });
};

/**
 * Normalizes all relative and alias imports in generated .d.ts files:
 * 1. Resolves internal workspace aliases (@core, @native, @view/native, @rich) to relative paths.
 * 2. Adds explicit .js extensions to relative imports for NodeNext/Node16 ESM compatibility.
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

        // 1. Rewrite @core, @native/@view/native, @rich aliases to relative paths
        content = rewriteAlias(content, /(['"])@core(?:\/([^'"]+))?\1/g, fileDir, coreDir);
        content = rewriteAlias(
            content,
            /(['"])@(?:native|view\/native)(?:\/([^'"]+))?\1/g,
            fileDir,
            nativeDir,
        );
        content = rewriteAlias(content, /(['"])@rich(?:\/([^'"]+))?\1/g, fileDir, richDir);

        // 2. Add .js extension to relative imports
        content = content.replace(
            /(from\s+['"])(\.[^'"]+)(['"])/g,
            (_, prefix, importPath, suffix) => {
                if (importPath.endsWith('.js')) return `${prefix}${importPath}${suffix}`;
                const resolvedPath = resolve(fileDir, importPath);
                if (existsSync(resolvedPath) && statSync(resolvedPath).isDirectory()) {
                    return `${prefix}${importPath}/index.js${suffix}`;
                }
                return `${prefix}${importPath}.js${suffix}`;
            },
        );

        // 3. Normalize import('...') in type annotations
        content = content.replace(
            /(import\(['"])(\.[^'"]+)(['"]\))/g,
            (_, prefix, importPath, suffix) => {
                if (importPath.endsWith('.js')) return `${prefix}${importPath}${suffix}`;
                const resolvedPath = resolve(fileDir, importPath);
                if (existsSync(resolvedPath) && statSync(resolvedPath).isDirectory()) {
                    return `${prefix}${importPath}/index.js${suffix}`;
                }
                return `${prefix}${importPath}.js${suffix}`;
            },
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
