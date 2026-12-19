# AGENTS.md

Instructions and architectural invariants for AI agents working in `@teleframe/view`.

## Overview

`@teleframe/view` is a Bun-built TypeScript monorepo providing declarative JSX/TSX and functional markup compilers for Telegram bots (classic `MessageEntity[]` / sanitized HTML and Bot API 10.5 Rich Messages), with zero external runtime dependencies.

## Repository Layout

- `src/` — Unified root entrypoints (`index.ts` re-exporting `native`, `Native`, `rich`, `Rich`, plus flat native exports; universal JSX runtimes `jsx-runtime.ts` and `jsx-dev-runtime.ts` supporting both Native and Rich intrinsic tags).
- `packages/core/` — Internal format-independent utilities (`@core`: `errors.ts` with cross-realm `Symbol.for` `ERROR_BRAND` hierarchy, `sanitizer.ts`, `time.ts`, `tree.ts`, `utf8.ts`, `entities.ts`, `primitives/`).
- `packages/native/` — Classic Telegram Bot API markup engine (`lib/components/`, `lib/entities/`, `lib/sanitizer/`, `lib/tags/`, `lib/validation/`, `lib/chunking.ts` with `renderChunks`/`renderHtmlChunks`/`splitRenderedMessage`, `lib/helpers/` exported as `@teleframe/view/native/helpers` & `helpers`, `lib/render.ts`, `lib/render-html.ts`, `lib/jsx-runtime.ts`, `docs/`, `tests/`).
- `packages/rich/` — Bot API 10.5 Rich Messages compiler (`lib/components/`, `lib/ir/` with mode-specialized `emitMode: 'blocks' | 'html'`, `lib/validation/` with strict tag allowlist, `lib/helpers/` exported as `@teleframe/view/rich/helpers` & `helpers` including `createRichDraftStream`/`isSameRichMessage`/`toRichWebhookMessage`, `lib/errors.ts`, `lib/render.ts`, `lib/render-html.ts`, `lib/jsx-runtime.ts`, `docs/`, `tests/`).
- `packages/keyboards/`, `packages/widgets/` — Planned module directories/scaffolds.
- `scripts/` — Tooling scripts:
    - `scripts/build/` — Monorepo package discovery, CLI/env option parsing, and `.d.ts` declaration generation/normalization used by `build.ts`.
    - `scripts/fnox/` & `scripts/fnox.ts` — Local (`fnox.local.toml`) and `age`-encrypted (`fnox.toml`) secret management helpers.
    - `scripts/check-branch.ts` — Git branch naming validation.
    - `scripts/verify-release.ts` — Pre-release checks (version parity, formatting, typechecking, tests, build, clean `npm pack` install, Deno checks).
- `example/` — Interactive grammY bot (`@teleframe/view-example`) and local/live test suites (`src/pages/`, `src/tasks/`, `src/topics/`, `src/live/`, `src/smoke/`).
- `bench/` — Benchmark workspace (`@teleframe/view-bench`): A/B vs `v0.4.1`, JS/TS competitors, Python comparison, and `renderChunks`/`Rich` microbenchmarks.
- `tests/` — Cross-runtime tests (e.g., `tests/deno.test.tsx`).
- `build.ts` — Root monorepo build orchestrator emitting a single pure-ESM `dist/` build (Bun/Node/Deno compatible) with `.d.ts` declarations and mirroring artifacts to `packages/*/dist/`.

## Commands

- Install: `bun install`
- Test: `bun test` (and `bun run test:deno` for Deno)
- Typecheck: `bun run check` (and `bun run check:deno`)
- Format: `bun run fmt` / `bun run fmt:check`
- Build: `bun run build` (dev: `bun run build:dev`)
- Bench: `bun run bench` (`bench:ab`, `bench:compare`, `bench:python`, `bench:view`)
- Release check: `bun run verify:release`

## Core Invariants

1. **Sanitization & URL Safety**: All interpolated text, attributes, and content are escaped (`@core` / `packages/native/lib/sanitizer/`). `<Link>` allows only `http:`, `https:`, `tg:`, `mailto:`, and `tel:` (plus `#anchor` in Rich); `javascript:`, `data:`, and `vbscript:` throw `TelegramSecurityError`. Rich enforces a strict tag allowlist (`<script>`, `<iframe>`, `<object>`, `<embed>`, `<style>` throw `TelegramSecurityError`; unknown tags throw `RichValidationError`).
2. **Pre-flight Validation & Chunking**: Native validates Telegram tag nesting with a zero-allocation bitmask (`validateNesting`) and optionally enforces UTF-16 parsed text limits (`1..4096` for messages, `0..1024` for captions); `renderChunks()` / `renderHtmlChunks()` / `splitRenderedMessage()` split oversized trees without cutting surrogate pairs or atomic entities. Rich enforces Bot API 10.5 limits (`32,768` UTF-8 bytes, `500` blocks, `16` depth, `50` media, `20` table columns).
3. **Version Parity**: `package.json`, `deno.json`, `packages/core/package.json`, `packages/native/package.json`, `packages/rich/package.json`, and `.release-please-manifest.json` versions must stay aligned (`scripts/verify-release.ts`).
4. **Code Style & Zero Dependencies**: Follow `bunfig.toml` formatting (4-space indentation, single quotes, semicolons). Do not break zero-dependency runtime guarantees across `packages/core`, `packages/native`, and `packages/rich`.
5. **Doc Export Parity**: Every symbol imported from `@teleframe/view/native` or `@teleframe/view/rich` in `README*.md` and package READMEs/docs must exist as an export (`packages/native/tests/docs-exports.test.ts`, `packages/rich/tests/docs-exports.test.ts`), and native docs must not reference missing `assets/native-demo.gif`.

## EGM Reports

- Store any generated EGM drift or review reports under `docs/egm/` (gitignored via `.gitignore`).
