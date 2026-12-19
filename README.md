# @teleframe/view

**English** | [Русский](./README.ru.md)

[![npm version](https://img.shields.io/npm/v/@teleframe/view.svg)](https://www.npmjs.com/package/@teleframe/view)
[![JSR](https://jsr.io/badges/@teleframe/view)](https://jsr.io/@teleframe/view)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Bun](https://img.shields.io/badge/Bun-1.4+-black.svg)](https://bun.sh)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-0-brightgreen.svg)](./package.json)

**The zero-dependency JSX/TSX and functional markup compiler for Telegram bots.** Compile classic `MessageEntity[]`, sanitized HTML, and Bot API 10.5 **Rich Messages** from one universal runtime — on Bun, Node.js, and Deno.

---

## Stop Fighting Telegram Formatting Bugs

Hand-assembling Telegram strings breaks in production in the exact same three ways:

```ts
// ❌ Fragile manual strings
const text = `<b>${user.name}</b> 🚀 Order #${id}\n${longReport}`;
// 1. user.name = "John & Co <Dev>"  → 400 Bad Request: can't parse entities
// 2. "🚀" is 2 UTF-16 code units     → Manual entity offsets shift & scramble styling
// 3. longReport > 4,096 UTF-16 chars → Hard rejection or silent truncation mid-emoji
```

```tsx
// ✅ @teleframe/view — type-safe, escaped, UTF-16 exact, chunked
import { Bold, Br, renderChunks } from '@teleframe/view/native';

const chunks = renderChunks(
    <>
        <Bold>{user.name}</Bold> 🚀 Order #{id}
        <Br count={2} />
        {longReport}
    </>,
);
for (const { text, entities } of chunks) {
    await bot.api.sendMessage(chatId, text, { entities });
}
```

Every text node, attribute, URL scheme, tag nesting rule, and Bot API payload limit is verified locally **before** a single HTTP request leaves your process.

---

## 60-Second Quick Start

### 1. Install

```bash
bun add @teleframe/view     # Bun
npm install @teleframe/view # Node.js
deno add jsr:@teleframe/view # Deno / JSR
```

### 2. Enable the Universal JSX Runtime

One `tsconfig.json` setting unlocks **both** Native and Rich JSX tags with **zero per-file pragmas**:

```json
{
    "compilerOptions": {
        "jsx": "react-jsx",
        "jsxImportSource": "@teleframe/view"
    }
}
```

> **Prefer no JSX?** Skip `tsconfig.json` entirely and call lowercase helpers (`bold()`, `link()`, `p()`, `button()`) in plain `.ts` or `.js` files.

### 3. Import Namespaces or Subpaths

```tsx
import { Native, Rich } from '@teleframe/view';
// Or tree-shake directly from '@teleframe/view/native' and '@teleframe/view/rich'
```

---

## Modules

| Module          | Import Path                                   | Status & Purpose                                                                               | Docs                                       |
| :-------------- | :-------------------------------------------- | :--------------------------------------------------------------------------------------------- | :----------------------------------------- |
| **`native`**    | `@teleframe/view` or `@teleframe/view/native` | Production-ready: classic `MessageEntity[]`, sanitized HTML, UTF-16 chunking                   | [Native Docs](./packages/native/README.md) |
| **`rich`**      | `@teleframe/view/rich`                        | Bot API 10.5: `InputRichMessage` (`blocks[]`), Rich HTML, `media[]` dedup, `<Thinking>` drafts | [Rich Docs](./packages/rich/README.md)     |
| **`keyboards`** | `@teleframe/view/keyboards`                   | 🚧 _Planned:_ Grid-first Inline & Reply keyboards with typed `callback_data`                   | [Roadmap](./ROADMAP.md)                    |
| **`widgets`**   | `@teleframe/view/widgets`                     | 🚧 _Planned:_ Bot API 10.4 HTML Widgets (`<= 4096B deflate`)                                   | [Roadmap](./ROADMAP.md)                    |

---

## Feature Showcases

### 1. Native `MessageEntity[]` & HTML

Compile once to exact UTF-16 `MessageEntity[]` or escaped `parse_mode: 'HTML'` with pre-flight length checks (`1..4096` for messages, `0..1024` for captions):

```tsx
import {
    Blockquote,
    Bold,
    Br,
    Code,
    Link,
    renderCaption,
    renderMessage,
} from '@teleframe/view/native';
import { toMessagePayload } from '@teleframe/view/native/helpers';

const message = (
    <>
        <Bold>Deployment Complete</Bold>
        <Br count={2} />
        Service: <Code>api-gateway</Code>
        <Br />
        <Blockquote expandable>All 12 healthchecks passed in 1.4s.</Blockquote>
        <Br />
        <Link href="https://status.example.com">View Dashboard</Link>
    </>
);

const { text, entities } = renderMessage(message); // validates 1..4096 UTF-16
const caption = renderCaption(<Bold>Release #482</Bold>); // validates 0..1024 UTF-16
const payload = toMessagePayload(message); // ready for sendMessage / editMessageText
```

### 2. Smart Long-Message Chunking

Split arbitrarily long trees into `<= 4096` UTF-16 chunks without splitting surrogate-pair emojis, atomic entities (`custom_emoji`, `date_time`), or formatting boundaries:

```tsx
import { Bold, Br, renderChunks, renderHtmlChunks } from '@teleframe/view/native';

const chunks = renderChunks(
    <>
        <Bold>Audit Log</Bold>
        <Br count={2} />
        {veryLongMarkdownFreeText}
    </>,
    { maxLength: 4096, preferBoundaries: true },
);

// Or split directly into Telegram HTML chunks:
const htmlChunks = renderHtmlChunks(veryLongTree, { target: 'message' });
```

### 3. Bot API 10.5 Rich Messages

No pragma needed with `"jsxImportSource": "@teleframe/view"`. Emit either structured `InputRichMessage` (`blocks[]`) or Rich HTML with automatic `fileId` deduplication into `media[]`:

```tsx
import {
    Bold,
    Button,
    ButtonRow,
    Caption,
    Checkbox,
    Details,
    H1,
    P,
    Summary,
    Table,
    Td,
    Th,
    Tr,
    render,
    renderHtml,
} from '@teleframe/view/rich';

const page = (
    <>
        <H1>Release Report</H1>
        <P>
            Build <Bold>#482</Bold> is ready for rollout.
        </P>
        <Table bordered striped compact>
            <Caption>Service Latency</Caption>
            <Tr>
                <Th>Service</Th>
                <Th align="right">p95</Th>
            </Tr>
            <Tr>
                <Td>Auth</Td>
                <Td align="right">14 ms</Td>
            </Tr>
        </Table>
        <Details>
            <Summary>Checklist</Summary>
            <Checkbox checked>Pre-flight schema checks passed</Checkbox>
            <Checkbox>Notify release channel</Checkbox>
        </Details>
        <ButtonRow align="center">
            <Button type="url" style="primary" url="https://example.com/release/482">
                Open Release
            </Button>
        </ButtonRow>
    </>
);

const rich_message = render(page); // { blocks: [...] } — zero HTML parsing on Telegram
const { html, media } = renderHtml(page); // { html, media? } — deduplicates fileIds
```

### 4. AI / LLM `<Thinking>` Draft Streaming

Stream reasoning steps to `sendRichMessageDraft` with built-in throttling and payload diffing, then finalize the exact same template with `<Thinking>` stripped automatically:

```tsx
import { P, Thinking, renderFinal } from '@teleframe/view/rich';
import { createRichDraftStream } from '@teleframe/view/rich/helpers';

const stream = createRichDraftStream({
    minIntervalMs: 700,
    sendDraft: (draft_id, rich_message) =>
        bot.api.raw.sendRichMessageDraft({ chat_id: chatId, draft_id, rich_message }),
    sendFinal: (rich_message) => bot.api.raw.sendRichMessage({ chat_id: chatId, rich_message }),
});

const view = (answer: string) => (
    <>
        <Thinking>
            <P>Checking inventory and shipping rates...</P>
        </Thinking>
        <P>{answer}</P>
    </>
);

await stream.update(view('Drafting reply...'));
await stream.complete(view('3 items are in stock and ready to ship.'));
// Or call renderFinal(view('...')) directly outside a stream controller.
```

### 5. Serverless & Edge Webhooks

Return Telegram webhook response JSON directly from Cloudflare Workers, Hono, Elysia, or Deno Deploy — zero extra client overhead:

```tsx
import { Bold } from '@teleframe/view/native';
import { toWebhookMessage } from '@teleframe/view/native/helpers';
import { H1, P } from '@teleframe/view/rich';
import { toRichWebhookMessage } from '@teleframe/view/rich/helpers';

// Classic sendMessage webhook reply
export const handlePing = (chatId: number) =>
    Response.json(toWebhookMessage(chatId, <Bold>Pong!</Bold>));

// Bot API 10.5 sendRichMessage webhook reply
export const handleStatus = (chatId: number) =>
    Response.json(
        toRichWebhookMessage(
            chatId,
            <>
                <H1>System Status</H1>
                <P>All regions healthy.</P>
            </>,
        ),
    );
```

### 6. Pre-flight Security & Typed Error Hierarchy

Every error extends `TeleframeError` with structured diagnostic metadata (`scope`, `code`, `tagPath`, `actual`, `limit`) and cross-realm `Symbol.for` brand checks so `instanceof` stays isolated and reliable across bundled copies:

```
TeleframeError
├── TelegramSecurityError   // prohibited URL schemes (javascript:, data:, vbscript:), unsafe user IDs, XSS tags (<script>, <iframe>, <style>, ...)
├── TelegramValidationError // missing/invalid props, async components, invalid chunk options
├── TelegramLimitError      // native UTF-16 message (1..4096) or caption (0..1024) limits
├── TelegramNestingError    // forbidden nesting (blockquote in blockquote, formatting in code, Rich-only tags in native)
├── RichLimitError          // 32,768 UTF-8 bytes, 500 blocks, 16 depth, 50 media, 20 table columns
└── RichValidationError     // unknown tags, invalid nesting, draft-only <Thinking>, RawHtml in blocks mode
```

```tsx
import {
    Link,
    TelegramLimitError,
    TelegramNestingError,
    TelegramSecurityError,
    renderMessage,
} from '@teleframe/view/native';

try {
    renderMessage(<Link href="javascript:alert(1)">Click</Link>);
} catch (err) {
    if (err instanceof TelegramSecurityError) {
        console.error(err.code, err.tagPath); // 'SECURITY', 'a'
    } else if (err instanceof TelegramLimitError) {
        console.error(err.actual, err.limit);
    } else if (err instanceof TelegramNestingError) {
        console.error(err.message);
    }
}
```

---

## Performance

Zero runtime dependencies, single-pass compilation, zero-allocation bitmask nesting validation in `native`, and mode-specialized `emitMode` in `rich` (`render()` skips HTML string generation completely).

See the full benchmark suite and methodology in [`bench/README.md`](./bench/README.md). Run locally with `bun run bench` (or individually: `bun run bench:ab`, `bun run bench:compare`, `bun run bench:python`, `bun run bench:view`).

<!-- BENCHMARK_TABLE_START -->

Measured on Bun `1.4.4` (Linux x64) & Python `3.14.10`, 7 independent rounds, median latency (`benchSink` anti-DCE enabled). Full 24-pair A/B report in [`bench/README.md`](./bench/README.md):

| Benchmark                                          | Mode                   | Result                         | Comparison                                                                                                                           |
| :------------------------------------------------- | :--------------------- | :----------------------------- | :----------------------------------------------------------------------------------------------------------------------------------- |
| **A/B vs `v0.4.1` (overall geometric mean)**       | All 24 pairs           | **2.46× faster**               | `ENTITIES` **3.38×** · `HTML` **3.13×** · `BLOCKS` **1.55×** · `RICH_HTML` **1.26×**                                                 |
| **W1: Simple Notification (unsafe input + emoji)** | `ENTITIES`             | **`0.768 μs`** (`1.30M ops/s`) | **2.15×** vs `telegraf/format` · **2.96×** vs `@grammyjs/parse-mode` · **3.03×** vs `@gramio/format` · **28.2×** vs Python `aiogram` |
| **W3: 50-Item Dynamic List (150 entities)**        | `ENTITIES`             | **`28.95 μs`** (`34.5k ops/s`) | **3.27×** vs `telegraf/format` · **3.62×** vs `@gramio/format` · **28.0×** vs `@grammyjs/parse-mode` · **36.2×** vs Python `aiogram` |
| **W4: Heavy XSS Stress (1,332 chars + emojis)**    | `ENTITIES`             | **`0.268 μs`** (`3.73M ops/s`) | **3.13×** vs `telegraf/format` · **4.28×** vs `@gramio/format` · **4.85×** vs `@grammyjs/parse-mode` · **58.8×** vs Python `aiogram` |
| **HTML SSR vs React 19 & Jinja2 (W1 / W3)**        | `HTML`                 | `1.688 μs` / `61.27 μs`        | **5.0–5.9×** faster than `react-dom/server` · **2.4–5.0×** faster than Python `Jinja2`                                               |
| **Deep Nesting (32 levels)**                       | `ENTITIES`             | **`3.165 μs`** (`316k ops/s`)  | **11.90× faster** than `v0.4.1` (`37.66 μs`)                                                                                         |
| **Exact 4,096 UTF-16 Limit (`validate`)**          | `ENTITIES`             | **`0.455 μs`** (`2.20M ops/s`) | **5.10× faster** than `v0.4.1` (`2.323 μs`)                                                                                          |
| **Rich 20-Column Wide Table (5×20)**               | `BLOCKS` / `RICH_HTML` | `67.84 μs` / `72.40 μs`        | **2.02×** / **1.47× faster** than `v0.4.1`                                                                                           |
| **Rich `<Thinking>` Draft / Final**                | `BLOCKS`               | `4.560 μs` / `3.140 μs`        | **1.62×** / **1.32× faster** than `v0.4.1`                                                                                           |
| **`renderChunks` (20k+ chars → 5 chunks)**         | `ENTITIES` / `HTML`    | `178.20 μs` / `289.63 μs`      | `5,612` / `3,453 ops/s`                                                                                                              |

<!-- BENCHMARK_TABLE_END -->

---

## Explore Further

- **Examples & Recipes:** [`example/README.md`](./example/README.md) · [`example/recipes/`](./example/recipes/)
- **Native Engine Docs:** [English](./packages/native/README.md) · [Русский](./packages/native/README.ru.md)
- **Rich Messages Docs:** [English](./packages/rich/README.md) · [Русский](./packages/rich/README.ru.md)
- **Philosophy ("A Message is a Page"):** [English](./PHILOSOPHY.md) · [Русский](./PHILOSOPHY.ru.md)
- **Roadmap (`keyboards`, `widgets`):** [English](./ROADMAP.md) · [Русский](./ROADMAP.ru.md)

---

## Compatibility & Development

- **`@teleframe/view/native`** — Stable foundation for `MessageEntity[]` and `parse_mode: 'HTML'`. `render()` keeps length validation opt-in; `renderMessage()`, `renderCaption()`, and `renderChecked()` validate by default.
- **`@teleframe/view/rich`** — Targets **Telegram Bot API 10.5** (`InputRichMessage` and Rich HTML), verified by schema-contract tests.
- **Runtimes** — Pure ESM with zero external runtime dependencies, tested on Bun, Node.js, and Deno.

```bash
bun install
bun test               # Unit & doc-export parity tests
bun run check          # TypeScript check
bun run fmt:check      # Formatting check
bun run build          # Build dist/ (pure ESM + .d.ts)
bun run verify:release # Full pre-release pipeline
```

## License

[MIT](./LICENSE)
