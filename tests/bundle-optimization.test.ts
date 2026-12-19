/**
 * @fileoverview Regression tests for minification-safe tag symbols, code splitting, and tree-shaking
 */

import { Glob } from 'bun';
import { describe, expect, test } from 'bun:test';
import { join, resolve } from 'node:path';
import * as Native from '../packages/native/lib/index.ts';
import * as Rich from '../packages/rich/lib/index.ts';

const ROOT_DIR = resolve(import.meta.dir, '..');
const DIST_DIR = join(ROOT_DIR, 'dist');
const TAG_SYMBOL = Symbol.for('teleframe.tag');

const ensureProdDist = async (): Promise<void> => {
    if (!(await Bun.file(join(DIST_DIR, 'index.js')).exists())) {
        await Bun.$`bun build.ts --prod --no-types`.cwd(ROOT_DIR).quiet();
    }
};

describe('bundle optimization & tree-shaking', () => {
    test('every exported Native and Rich component defines TELEFRAME_TAG_SYMBOL', () => {
        const nativeComponents: Array<[string, unknown]> = [
            ['Bold', Native.Bold],
            ['Italic', Native.Italic],
            ['Underline', Native.Underline],
            ['Strike', Native.Strike],
            ['Spoiler', Native.Spoiler],
            ['Blockquote', Native.Blockquote],
            ['Br', Native.Br],
            ['Code', Native.Code],
            ['CodeBlock', Native.CodeBlock],
            ['Pre', Native.Pre],
            ['Mono', Native.Mono],
            ['Link', Native.Link],
            ['User', Native.User],
            ['Emoji', Native.Emoji],
            ['Time', Native.Time],
        ];

        const richComponents: Array<[string, unknown]> = [
            ['P', Rich.P],
            ['H1', Rich.H1],
            ['H2', Rich.H2],
            ['H3', Rich.H3],
            ['H4', Rich.H4],
            ['H5', Rich.H5],
            ['H6', Rich.H6],
            ['Hr', Rich.Hr],
            ['Footer', Rich.Footer],
            ['Aside', Rich.Aside],
            ['Cite', Rich.Cite],
            ['Ul', Rich.Ul],
            ['Ol', Rich.Ol],
            ['Li', Rich.Li],
            ['Checkbox', Rich.Checkbox],
            ['Mark', Rich.Mark],
            ['Sub', Rich.Sub],
            ['Sup', Rich.Sup],
            ['Figure', Rich.Figure],
            ['Figcaption', Rich.Figcaption],
            ['Img', Rich.Img],
            ['Video', Rich.Video],
            ['Audio', Rich.Audio],
            ['Voice', Rich.Voice],
            ['Animation', Rich.Animation],
            ['Document', Rich.Document],
            ['Button', Rich.Button],
            ['ButtonRow', Rich.ButtonRow],
            ['Thinking', Rich.Thinking],
            ['Table', Rich.Table],
            ['Tr', Rich.Tr],
            ['Th', Rich.Th],
            ['Td', Rich.Td],
            ['Caption', Rich.Caption],
            ['Details', Rich.Details],
            ['Summary', Rich.Summary],
            ['Math', Rich.Math],
            ['MathBlock', Rich.MathBlock],
            ['Collage', Rich.Collage],
            ['Slideshow', Rich.Slideshow],
            ['Map', Rich.Map],
            ['Anchor', Rich.Anchor],
            ['Reference', Rich.Reference],
        ];

        for (const [name, fn] of [...nativeComponents, ...richComponents]) {
            const tag = (fn as Record<symbol, unknown>)[TAG_SYMBOL];
            expect(typeof tag, `${name} should define Symbol.for('teleframe.tag')`).toBe('string');
            expect((tag as string).length, `${name} tag should be non-empty`).toBeGreaterThan(0);
        }
    });

    test('selective root import tree-shakes Rich engine and Native helpers', async () => {
        await ensureProdDist();

        const tmpEntry = `/tmp/teleframe-treeshake-${Date.now()}-${Math.random().toString(16).slice(2)}.mjs`;
        try {
            const distIndex = join(DIST_DIR, 'index.js');
            await Bun.write(
                tmpEntry,
                `import { Bold, render } from ${JSON.stringify(distIndex)};\nconsole.log(render(Bold('hi')));\n`,
            );

            const result = await Bun.build({
                entrypoints: [tmpEntry],
                target: 'node',
                format: 'esm',
                minify: true,
            });
            expect(result.success).toBe(true);
            expect(result.outputs.length).toBe(1);

            const output = await result.outputs[0]!.text();
            expect(output).not.toContain('RichValidationError');
            expect(output).not.toContain('RichLimitError');
            expect(output).not.toContain('createRichDraftStream');
            expect(output).not.toContain('toRichWebhookMessage');
            expect(output).not.toContain('toWebhookMessage');
            expect(output).not.toContain('isSameMessage');
            expect(output.length).toBeLessThan(25_000);
            expect(Bun.gzipSync(output).length).toBeLessThan(8_500);
        } finally {
            await Bun.$`rm -f ${tmpEntry}`.quiet();
        }
    });

    test('selective Rich namespace import from root tree-shakes Native engine and helpers', async () => {
        await ensureProdDist();

        const tmpEntry = `/tmp/teleframe-rich-treeshake-${Date.now()}-${Math.random().toString(16).slice(2)}.mjs`;
        try {
            const distIndex = join(DIST_DIR, 'index.js');
            await Bun.write(
                tmpEntry,
                `import { Rich } from ${JSON.stringify(distIndex)};\nconsole.log(Rich.render(Rich.P('hi')));\n`,
            );

            const result = await Bun.build({
                entrypoints: [tmpEntry],
                target: 'node',
                format: 'esm',
                minify: true,
            });
            expect(result.success).toBe(true);
            expect(result.outputs.length).toBe(1);

            const output = await result.outputs[0]!.text();
            expect(output).not.toContain('splitRenderedMessage');
            expect(output).not.toContain('toWebhookMessage');
            expect(output).not.toContain('TelegramNestingError');
            expect(output).not.toContain('createRichDraftStream');
            expect(output).not.toContain('toRichWebhookMessage');
        } finally {
            await Bun.$`rm -f ${tmpEntry}`.quiet();
        }
    });

    test('code-split dist stays compact without 0-byte chunks', async () => {
        await ensureProdDist();

        const jsGlob = new Glob('**/*.js');
        let totalBytes = 0;
        for await (const relPath of jsGlob.scan(DIST_DIR)) {
            totalBytes += Bun.file(join(DIST_DIR, relPath)).size;
        }
        expect(totalBytes).toBeLessThan(120_000);

        const chunksDir = join(DIST_DIR, '_chunks');
        const chunkGlob = new Glob('*.js');
        for await (const chunkName of chunkGlob.scan(chunksDir)) {
            const size = Bun.file(join(chunksDir, chunkName)).size;
            expect(size, `Chunk ${chunkName} should not be empty`).toBeGreaterThan(0);
        }
    });
});
