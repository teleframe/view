# AGENTS.md

Instructions and architectural invariants for AI agents working in `@teleframe/view`.

## Overview

`@teleframe/view` is a Bun-built TypeScript monorepo providing a declarative JSX/TSX and functional markup engine for Telegram bots (`MessageEntity[]` compilation and sanitized HTML rendering), with zero external runtime dependencies.

## Repository Layout

- `src/` — Unified root entrypoints (`index.ts`, `jsx-runtime.ts`, `jsx-dev-runtime.ts`, `native.ts`) re-exporting from `packages/native/lib`.
- `packages/native/` — Core Telegram Bot API native markup engine (`lib/components/`, `lib/entities/`, `lib/sanitizer/`, `lib/tags/`, `lib/validation/`, `lib/render.ts`, `lib/render-html.ts`, `lib/tree.ts`, `lib/jsx-runtime.ts`, `docs/`, `tests/`).
- `packages/rich/` — Rich formatting package scaffold (`lib/index.ts`, `lib/components/`).
- `scripts/` — Tooling scripts:
    - `scripts/build/` — Monorepo package discovery, CLI/env option parsing, and `.d.ts` declaration generation/normalization used by `build.ts`.
    - `scripts/fnox/` & `scripts/fnox.ts` — Local (`fnox.local.toml`) and `age`-encrypted (`fnox.toml`) secret management helpers.
    - `scripts/check-branch.ts` — Git branch naming validation.
    - `scripts/verify-release.ts` — Pre-release checks (formatting, typechecking, tests, build, clean `npm pack` install, Deno checks).
- `example/` — Interactive grammY bot (`@teleframe/view-example`) and local/live test & benchmark suites (`src/pages/`, `src/tasks/`, `src/topics/`, `src/benchmark/`, `src/live/`, `src/smoke/`).
- `tests/` — Cross-runtime tests (e.g., `tests/deno.test.tsx`).
- `build.ts` — Root monorepo build orchestrator targeting `node` and `bun` ESM outputs in `dist/` and mirroring artifacts to `packages/*/dist/`.

## Commands

- Install: `bun install`
- Test: `bun test` (and `bun run test:deno` for Deno)
- Typecheck: `bun run check` (and `bun run check:deno`)
- Format: `bun run fmt` / `bun run fmt:check`
- Build: `bun run build` (dev: `bun run build:dev`)
- Release check: `bun run verify:release`

## Core Invariants

1. **Sanitization & URL Safety**: All interpolated text, list markers, dividers, and attributes are escaped (`packages/native/lib/sanitizer/`). `<Link>` allows only `http:`, `https:`, `tg:`, `mailto:`, and `tel:` schemes; `javascript:`, `data:`, and `vbscript:` throw `TelegramSecurityError`.
2. **Pre-flight Validation**: `render()` and `renderToString()` validate Telegram tag nesting rules (no nested blockquotes, no formatting inside `<code>`, only `<code>` inside `<pre>`) and optionally enforce UTF-16 parsed text limits (`1..4096` for messages, `0..1024` for captions).
3. **Version Parity**: `package.json`, `deno.json`, `packages/native/package.json`, and `.release-please-manifest.json` versions must stay aligned (`scripts/verify-release.ts`).
4. **Code Style**: Follow `bunfig.toml` formatting (4-space indentation, single quotes, semicolons). Do not break zero-dependency runtime guarantees in `packages/native`.

## EGM Reports

- Store any generated EGM drift or review reports under `docs/egm/` (gitignored via `.gitignore`).
