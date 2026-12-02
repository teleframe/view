#!/usr/bin/env bun
/**
 * @fileoverview Automated Release Verification Pipeline
 * Runs type checks, test suite, production build, and verifies npm tarball
 * packaging, clean installation, and ESM runtime imports for @teleframe/view.
 */

import { $ } from 'bun';

const ROOT_DIR = process.cwd();

async function runStep(name: string, fn: () => Promise<void>) {
    const start = performance.now();
    process.stdout.write(`⏳ ${name}... `);
    try {
        await fn();
        const duration = (performance.now() - start).toFixed(0);
        console.log(`\x1b[32m✓ PASSED\x1b[0m (${duration}ms)`);
    } catch (err: any) {
        console.log(`\x1b[31m✗ FAILED\x1b[0m`);
        console.error(err);
        process.exit(1);
    }
}

async function verifyRelease() {
    console.log('\n🚀 Starting Release Verification Pipeline');
    console.log('===========================================\n');

    // 0. Version Consistency & Tag Verification
    await runStep('Verifying manifest version consistency', async () => {
        const pkg = await Bun.file(`${ROOT_DIR}/package.json`).json();
        const deno = await Bun.file(`${ROOT_DIR}/deno.json`).json();
        const nativePkg = await Bun.file(`${ROOT_DIR}/packages/native/package.json`).json();
        const richPkg = await Bun.file(`${ROOT_DIR}/packages/rich/package.json`).json();

        if (pkg.version !== deno.version) {
            throw new Error(
                `Version mismatch: package.json (${pkg.version}) !== deno.json (${deno.version})`,
            );
        }
        if (pkg.version !== nativePkg.version) {
            throw new Error(
                `Version mismatch: package.json (${pkg.version}) !== packages/native (${nativePkg.version})`,
            );
        }
        if (pkg.version !== richPkg.version) {
            throw new Error(
                `Version mismatch: package.json (${pkg.version}) !== packages/rich (${richPkg.version})`,
            );
        }

        const manifestFile = Bun.file(`${ROOT_DIR}/.release-please-manifest.json`);
        if (await manifestFile.exists()) {
            const manifest = await manifestFile.json();
            if (manifest['.'] && manifest['.'] !== pkg.version) {
                throw new Error(
                    `Version mismatch: package.json (${pkg.version}) !== .release-please-manifest.json (${manifest['.']})`,
                );
            }
        }

        const tag = process.env.GITHUB_REF_NAME;
        if (tag && tag.startsWith('v')) {
            const expected = tag.slice(1);
            if (pkg.version !== expected) {
                throw new Error(
                    `Tag version mismatch: git tag ${tag} expects ${expected}, but package.json has ${pkg.version}`,
                );
            }
        }
    });

    // 1. Code Formatting
    await runStep('Checking code formatting (bun fmt --check)', async () => {
        await $`bun fmt --check`.quiet();
    });

    // 2. TypeScript Static Analysis (Root, Packages & Example)
    await runStep('Type checking workspace (tsc & deno check)', async () => {
        await $`bun run check`.quiet();
        await $`bun run --cwd example check`.quiet();
        await $`deno task check`.quiet();
    });

    // 3. Unit & Integration Test Suite
    await runStep('Running test suite (bun test)', async () => {
        await $`bun test`.quiet();
    });

    // 4. Production Build
    await runStep('Building production artifacts (bun run build)', async () => {
        await $`bun run build`.quiet();
    });

    // 5. Package & Test @teleframe/view npm tarball (root & subpaths)
    await runStep('Verifying @teleframe/view npm tarball installation', async () => {
        const pkg = await Bun.file(`${ROOT_DIR}/package.json`).json();
        const packRaw = await $`npm pack --json`.cwd(ROOT_DIR).quiet().text();
        let tarballName: string | undefined;
        if (packRaw.trim()) {
            const parsed = JSON.parse(packRaw) as Array<{ filename?: string }>;
            tarballName = parsed[0]?.filename;
        }
        if (!tarballName) {
            const expected = `${String(pkg.name).replace(/^@/, '').replace(/\//g, '-')}-${pkg.version}.tgz`;
            if (await Bun.file(`${ROOT_DIR}/${expected}`).exists()) {
                tarballName = expected;
            }
        }
        if (!tarballName) {
            throw new Error('Could not determine root tarball name from npm pack --json');
        }
        const tarballPath = `${ROOT_DIR}/${tarballName}`;

        const tmpDir = `/tmp/test-root-install-${Date.now()}`;
        await $`mkdir -p ${tmpDir}`.quiet();

        try {
            await $`npm init -y`.cwd(tmpDir).quiet();
            await $`npm install ${tarballPath}`.cwd(tmpDir).quiet();

            const testScript = `
import { Bold, Italic, renderToString, Native, Rich } from "@teleframe/view";
import { bold, italic, render } from "@teleframe/view/native";
import { P, render as renderRich, renderHtml as renderRichHtml } from "@teleframe/view/rich";
import { jsx } from "@teleframe/view/jsx-runtime";
import { jsx as richJsx } from "@teleframe/view/rich/jsx-runtime";

// 1. Root JSX component rendering
const html = renderToString(Bold({ children: ["Hello ", Italic({ children: "World" })] }));
if (html !== "<b>Hello <i>World</i></b>") throw new Error("Unexpected root HTML: " + html);

// 2. Namespaced Native export
const nsHtml = Native.renderToString(Native.bold("Namespaced works!"));
if (nsHtml !== "<b>Namespaced works!</b>") throw new Error("Unexpected Native HTML: " + nsHtml);

// 3. Namespaced Rich export
const richBlocks = Rich.render(Rich.P("Rich works!"));
if (richBlocks.blocks.length !== 1 || richBlocks.blocks[0].type !== "paragraph") {
    throw new Error("Unexpected Rich blocks: " + JSON.stringify(richBlocks));
}

// 4. Subpath native functional builder & entity compilation
const { text, entities } = render(bold(["Subpath ", italic("native"), " works!"]));
if (text !== "Subpath native works!" || entities.length !== 2) {
    throw new Error("Unexpected native entities: " + JSON.stringify(entities));
}

// 5. Subpath rich functional builder & HTML output
const richRes = renderRichHtml(P("Subpath rich works!"));
if (richRes.html !== "<p>Subpath rich works!</p>") {
    throw new Error("Unexpected rich HTML: " + richRes.html);
}

// 6. Subpath jsx-runtime & rich/jsx-runtime
if (typeof jsx !== "function") throw new Error("jsx runtime export missing");
if (typeof richJsx !== "function") throw new Error("rich jsx runtime export missing");
`;
            await Bun.write(`${tmpDir}/test.mjs`, testScript);
            await $`node test.mjs`.cwd(tmpDir).quiet();
        } finally {
            await $`rm -rf ${tmpDir}`.quiet();
            await $`rm -f ${tarballPath}`.quiet();
        }
    });

    // 6. Verify Deno execution & test suite
    await runStep('Verifying Deno runtime compatibility (deno test)', async () => {
        await $`deno test tests/deno.test.tsx`.quiet();
    });

    // 7. Verify 100% JSR JSDoc coverage and deno doc --lint across all deno.json exports
    await runStep('Verifying 100% JSDoc coverage & deno doc --lint', async () => {
        const denoJson = await Bun.file(`${ROOT_DIR}/deno.json`).json();
        const entrypoints = Object.values(denoJson.exports as Record<string, string>);
        await $`deno doc --lint ${entrypoints}`.quiet();

        const undocumented: string[] = [];
        for (const entrypoint of entrypoints) {
            const docRaw = await $`deno doc --json ${entrypoint}`.quiet().text();
            const docData = JSON.parse(docRaw) as {
                nodes: Record<
                    string,
                    | Array<{ name: string; jsDoc?: unknown; declarationKind?: string }>
                    | {
                          symbols?: Array<{
                              name: string;
                              declarations?: Array<{ jsDoc?: unknown; declarationKind?: string }>;
                          }>;
                      }
                >;
            };
            for (const [specifier, entry] of Object.entries(docData.nodes)) {
                if (Array.isArray(entry)) {
                    for (const node of entry) {
                        if (node.declarationKind === 'private') continue;
                        if (!node.jsDoc) {
                            undocumented.push(`${specifier}: ${node.name}`);
                        }
                    }
                } else {
                    for (const sym of entry.symbols ?? []) {
                        const publicDecls = (sym.declarations ?? []).filter(
                            (d) => d.declarationKind !== 'private',
                        );
                        if (publicDecls.length === 0) continue;
                        if (!publicDecls.some((d) => Boolean(d.jsDoc))) {
                            undocumented.push(`${specifier}: ${sym.name}`);
                        }
                    }
                }
            }
        }
        if (undocumented.length > 0) {
            throw new Error(
                `Undocumented JSR symbols (${undocumented.length}):\n${undocumented.slice(0, 20).join('\n')}`,
            );
        }
    });

    // 8. Verify JSR publication readiness (deno publish --dry-run)
    await runStep('Verifying JSR dry-run publication (deno publish --dry-run)', async () => {
        await $`deno publish --dry-run --allow-dirty`.quiet();
    });

    console.log('\n===========================================');
    console.log('✨ ALL RELEASE CHECKS PASSED SUCCESSFULLY!');
    console.log('===========================================\n');
}

verifyRelease().catch((err) => {
    console.error('Fatal release verification error:', err);
    process.exit(1);
});
