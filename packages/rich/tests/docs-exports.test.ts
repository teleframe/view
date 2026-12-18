/**
 * @fileoverview Verifies that all @teleframe/view/rich imports in README and docs exist in the public API.
 */

import { describe, expect, test } from 'bun:test';
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import * as richExports from '../lib/index';

const REPO_ROOT = resolve(import.meta.dir, '../../..');

const collectMarkdownFiles = (): string[] => {
    const files = [
        join(REPO_ROOT, 'README.md'),
        join(REPO_ROOT, 'README.ru.md'),
        join(REPO_ROOT, 'packages/rich/README.md'),
        join(REPO_ROOT, 'packages/rich/README.ru.md'),
    ];
    const docsDir = join(REPO_ROOT, 'packages/rich/docs');
    for (const entry of readdirSync(docsDir)) {
        if (entry.endsWith('.md')) {
            files.push(join(docsDir, entry));
        }
    }
    return files;
};

const extractRichImports = (markdown: string): string[] => {
    const imports: string[] = [];
    const regex = /import\s*\{([^}]+)\}\s*from\s*['"]@teleframe\/view\/rich['"]/g;
    for (const match of markdown.matchAll(regex)) {
        const body = match[1] ?? '';
        for (const rawItem of body.split(',')) {
            const item = rawItem.trim().replace(/^type\s+/, '');
            if (!item) continue;
            const [exportedName] = item.split(/\s+as\s+/);
            if (exportedName) imports.push(exportedName.trim());
        }
    }
    return imports;
};

describe('Rich documentation export parity', () => {
    test('every symbol imported from @teleframe/view/rich in docs exists', () => {
        const exportKeys = new Set(Object.keys(richExports));
        for (const filePath of collectMarkdownFiles()) {
            const content = readFileSync(filePath, 'utf8');
            const imported = extractRichImports(content);
            for (const symbol of imported) {
                expect(exportKeys.has(symbol)).toBe(true);
            }
        }
    });
});
