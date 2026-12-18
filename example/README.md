# `@teleframe/view` Examples, Recipes & Benchmarks

> Interactive [grammY](https://grammy.dev) showcase bot, copy-pasteable production recipes, and local benchmark suite powered by [Bun](https://bun.sh), [`@teleframe/view/native`](../packages/native), and [`@teleframe/view/rich`](../packages/rich).

`example/tsconfig.json` configures the universal JSX runtime (`"jsxImportSource": "@teleframe/view"`), so both Native and Rich JSX work in the same project without per-file pragmas.

---

## Quick Start

### 1. Environment Variables

| Variable             | Required For                 | Notes                                                   |
| -------------------- | ---------------------------- | ------------------------------------------------------- |
| `TELEGRAM_BOT_TOKEN` | Bot, smoke tests, live tests | BotFather token                                         |
| `TELEGRAM_CHAT_ID`   | Smoke tests & live tests     | Positive integer user ID (also used in `<User>` checks) |
| `TELEGRAM_TEST_ENV`  | Optional (`'true'` / unset)  | Targets Telegram's test DC when `'true'`                |

### 2. Run the Interactive Bot

```bash
# Recommended: inject secrets with fnox
bun run example

# Or export TELEGRAM_BOT_TOKEN directly
export TELEGRAM_BOT_TOKEN="your-bot-token"
cd example && bun run dev
```

### 3. Typecheck

```bash
./node_modules/.bin/tsc --noEmit -p example/tsconfig.json
# or from inside example/
bun run check
```

---

## Interactive Bot Commands

### Native Markup Screens (`@teleframe/view/native`)

| Command                     | Description                                                                |
| --------------------------- | -------------------------------------------------------------------------- |
| `/start`, `/setup`, `/help` | Welcome hub & automatic Forum Supergroup topic provisioning                |
| `/typography`, `/demo`      | `<Bold>`, `<Italic>`, `<Underline>`, `<Strike>`, `<Spoiler>`, `<Link>`     |
| `/code`                     | Inline `<Code>` and syntax-highlighted `<CodeBlock language="...">`        |
| `/lists`                    | Plain-text bullet/numbered formatting and multiline indentation            |
| `/widgets`, `/bars`         | Text-based bars & conditional rendering via `render()` (`MessageEntity[]`) |
| `/dates`, `/time`           | Bot API 9.0 `<Time>` localized timestamps and format aliases               |
| `/entities`                 | Single-pass `MessageEntity[]` pipeline with UTF-16 surrogate pair offsets  |
| `/safety`                   | Automatic HTML escaping, URL scheme whitelist, `<RawHtml>`, nesting check  |
| `/limits`                   | `4,096` message / `1,024` caption UTF-16 limit pre-flight validation       |
| `/profile`                  | Realistic user card with `<User>`, `<Time>`, and conditional badges        |
| `/progress`                 | Live animated in-place `editMessageText` task with Cancel / Run Again      |
| `/manifesto`                | «A Message is a Page» architecture overview                                |
| `/rename <name>`            | Renames the current Forum topic (escaped safely via `toHtmlPayload()`)     |

### Rich Message Screens (`@teleframe/view/rich`)

| Command                     | Description                                                                                    |
| --------------------------- | ---------------------------------------------------------------------------------------------- |
| `/rich`, `/rich_overview`   | Bot API 10.1–10.5 Rich overview, dual targets (`render` / `renderHtml`)                        |
| `/rich_tables`              | `<Table>` (`bordered`, `striped`, `compact`, `colspan`, `rowspan`), `<Details>`, `<Reference>` |
| `/rich_media`, `/rich_math` | `<Collage>`, `<Slideshow>`, `<Figure>`, `<Math>`, `<MathBlock>`, `<Map>`                       |
| `/rich_buttons`             | Interactive `<ButtonRow>` / `<Button>` state & alignment lab                                   |
| `/rich_wizard`              | Multi-step interactive Rich configurator                                                       |
| `/rich_draft`               | Streaming `<Thinking>` draft via `sendRichMessageDraft` + final send                           |
| `/rich_functional`          | Zero-JSX functional Rich builder showcase                                                      |
| `/rich_inspect`             | Live Rich IR / `blocks` vs `RichHTML` payload inspector                                        |

Callback handlers in `src/callbacks.ts` and `src/rich-callbacks.ts` deduplicate identical edits via `isSameMessage()` / `isSameRichMessage()` and guard Telegram's `'message is not modified'` error cleanly.

### Forum Supergroup Topics

Adding the bot to a Forum Supergroup and running `/start` automatically creates and populates dedicated threads (`Native Components`, `Rich Text`, `Interactive Widgets`, `Telegraph Articles`).

---

## Standalone Recipes (`example/recipes/`)

Four self-contained, copy-pasteable patterns:

1. **[`recipes/01-grammy-pages.tsx`](./recipes/01-grammy-pages.tsx)** — "Every Message is a Page" with grammY using `toMessagePayload()`, `isSameMessage()`, `'message is not modified'` guards, and `renderChunks()` for long audit logs.
2. **[`recipes/02-serverless-webhook.tsx`](./recipes/02-serverless-webhook.tsx)** — Zero-cold-start Edge / Cloudflare Workers / Bun / Hono `fetch(req)` webhook handler returning `Response.json(toWebhookMessage(chatId, <WelcomePage />))` using only Web Standard APIs.
3. **[`recipes/03-ai-draft-streaming.tsx`](./recipes/03-ai-draft-streaming.tsx)** — AI reasoning `<Thinking>` live streaming using `createRichDraftStream()` (throttling, deduplication, raw Bot API `fetch`) and `renderFinal()` to strip `<Thinking>` from the final persisted message.
4. **[`recipes/04-rich-release-report.tsx`](./recipes/04-rich-release-report.tsx)** — Flagship Bot API 10.5 Rich release report combining `<Table>` with `<Caption>` and alignment, `<Details>`/`<Summary>`, `<Checkbox>` tasks, `<MathBlock>`, `<ButtonRow>`, and deduplicated `fileId` media via `renderHtml()`.

Run recipes directly with Bun:

```bash
bun run example/recipes/02-serverless-webhook.tsx
bun run example/recipes/03-ai-draft-streaming.tsx   # dry-run without token
bun run example/recipes/04-rich-release-report.tsx
TELEGRAM_BOT_TOKEN=123:abc bun run example/recipes/01-grammy-pages.tsx
```

---

## Benchmark Suite (`example/src/benchmark.tsx`)

Runs reproducible 5-round median measurements locally (no network or token required) with a volatile `benchSink` accumulator to prevent JIT dead-code elimination:

```bash
bun run benchmark
```

Covers:

1. **Flat Messages** — raw template literal + `escapeHtml()` baseline, static cached templates, and dynamic per-request JSX (`3`, `60`, and `160` entities).
2. **Nested Messages** — depth scaling (`1` → `32` levels), static & dynamic compound dashboard, and identical span boundaries.
3. **Boundary Messages** — exact `4,096` UTF-16 message, `1,024` caption, ZWJ/surrogate pair emoji, and `<RawHtml>`.
4. **Validation Overhead** — `validate: 'message'` delta on both HTML and `MessageEntity[]`.
5. **Rich Messages (Bot API 10.5)** — release report (`render` blocks vs `renderHtml`), 20-column table (`render` vs `renderHtml`), media gallery with `fileId` deduplication (`renderHtml`), and `<Thinking>` draft (`{ draft: true }`) vs `renderFinal()`.

---

## Smoke & Live Verification Suites

```bash
# Requires TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID (or configured via fnox)
bun run smoke:test
bun run live:test
```

Both runners read `TELEGRAM_CHAT_ID` through `requireTargetUserId()` in `src/env.ts` and fail fast with a clear error message if it is missing or not a positive integer.

---

## Project Structure

- **`recipes/`** — Standalone copy-pasteable production recipes (`01`–`04`).
- **`src/pages/`** — Native & Rich JSX/TSX and functional view templates.
- **`src/keyboards.ts`** — Interactive inline keyboard navigation menus.
- **`src/callbacks.ts`** & **`src/rich-callbacks.ts`** — Diff-aware callback query routers with `'message is not modified'` guards.
- **`src/rich-commands.ts`** — `/rich*` slash command registrations.
- **`src/tasks/`** — Live progress animation, Rich delivery, and streaming draft tasks.
- **`src/topics/`** — Forum topic detection, provisioning, and persistence.
- **`src/benchmark/`** — Volatile-sink benchmark runner and Native/Rich scenario suites.
- **`src/smoke/`** & **`src/live/`** — Bot API smoke and stress test runners.
- **`src/env.ts`** — Environment validation (`TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`).
- **`src/index.ts`** — Main entry point and bot lifecycle.
