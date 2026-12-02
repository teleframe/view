# Teleframe View

**English** | [Русский](./README.ru.md)

[![npm version](https://img.shields.io/npm/v/@teleframe/view.svg)](https://www.npmjs.com/package/@teleframe/view)
[![JSR](https://jsr.io/badges/@teleframe/view)](https://jsr.io/@teleframe/view)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Bun](https://img.shields.io/badge/Bun-1.4+-black.svg)](https://bun.sh)
[![Tests](https://img.shields.io/badge/Tests-Passing-brightgreen.svg)](https://github.com/teleframe/view)

JSX/TSX and functional markup engine for Telegram bots. Write messages as components and compile them into Telegram Bot API `MessageEntity[]`, sanitized HTML, or **Rich Messages** (`InputRichMessage` / Rich HTML) with zero runtime dependencies.

---

## Why `@teleframe/view`?

Formatting Telegram messages by hand breaks on edge cases:

- **UTF-16 offset bugs:** Telegram counts `MessageEntity` offsets in UTF-16 code units, so emojis and non-BMP characters shift manual string slices.
- **HTML parse errors:** Unescaped `<`, `>`, or `&` in user data triggers `400 Bad Request: can't parse entities`.
- **Silent limit rejections:** Telegram rejects messages over 4,096 UTF-16 characters (or 32,768 UTF-8 bytes, 500 blocks, and 20 table columns in Rich Messages) and invalid tag nesting.

`@teleframe/view` checks these constraints locally before any network request:

1. **Two engines in one package:**
    - `@teleframe/view` / `@teleframe/view/native` _(production-ready)_: classic `sendMessage` (`MessageEntity[]` and Telegram HTML).
    - `@teleframe/view/rich` _(Bot API 10.5, actively tracking spec)_: **Rich Messages** (`sendRichMessage`, `sendRichMessageDraft`: headings, tables, collages, math, buttons, collapsible details, maps, documents, and streaming `<Thinking>` drafts).
2. **JSX, intrinsic tags, or plain functions:** Use `<Bold>`, `<b>`, or `bold(...)`, and mix them freely.
3. **Pre-flight validation and escaping:** Text, attributes, button payloads, map bounds, and URL schemes (`http:`, `https:`, `tg:`, `mailto:`, `tel:`) are validated locally.
4. **Zero runtime dependencies:** Runs on Bun, Node.js, and Deno.

---

## Modules

| Module          | Import Path                                   | Status & Purpose                                                                    | Docs                                       |
| :-------------- | :-------------------------------------------- | :---------------------------------------------------------------------------------- | :----------------------------------------- |
| **`native`**    | `@teleframe/view` or `@teleframe/view/native` | Production-ready: classic `MessageEntity[]` and Telegram HTML                       | [Native Docs](./packages/native/README.md) |
| **`rich`**      | `@teleframe/view/rich`                        | Bot API 10.5: structured `InputRichMessage` blocks & Rich HTML (contract-tested)    | [Rich Docs](./packages/rich/README.md)     |
| **`keyboards`** | `@teleframe/view/keyboards`                   | 🚧 _Planned:_ Declarative Inline & Reply keyboards with auto-grid & typed callbacks | [Roadmap](./ROADMAP.md)                    |
| **`widgets`**   | `@teleframe/view/widgets`                     | 🚧 _Planned:_ Interactive Bot API 10.4 HTML Widgets (`<= 4096B deflate`)            | [Roadmap](./ROADMAP.md)                    |

See [ROADMAP.md](./ROADMAP.md) for upcoming modules (`keyboards`, `widgets`).

You can also import both side by side without name collisions:

```tsx
import { Native, Rich } from '@teleframe/view';
```

---

## Quick Start

### 1. Install

```bash
# Bun
bun add @teleframe/view

# npm
npm install @teleframe/view

# Deno / JSR
deno add jsr:@teleframe/view
```

### 2. Configure JSX (optional)

For TypeScript JSX/TSX, set `jsxImportSource` in `tsconfig.json` (or per-file with `/** @jsxImportSource @teleframe/view/rich */`):

```json
{
    "compilerOptions": {
        "jsx": "react-jsx",
        "jsxImportSource": "@teleframe/view"
    }
}
```

> No JSX? Skip `tsconfig.json` and call lowercase helpers (`bold()`, `link()`, `p()`, `button()`) directly in `.ts` or `.js` files.

---

## Usage Examples

### Native Messages (`@teleframe/view/native`)

```tsx
import { Blockquote, Bold, Br, Code, Link, render, renderToString } from '@teleframe/view/native';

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

// 1. Direct MessageEntity[] (no parse_mode needed)
const { text, entities } = render(message);
await bot.api.sendMessage(chatId, text, { entities });

// 2. Sanitized Telegram HTML
const html = renderToString(message);
await bot.api.sendMessage(chatId, html, { parse_mode: 'HTML' });
```

### Rich Messages (`@teleframe/view/rich`)

```tsx
/** @jsxImportSource @teleframe/view/rich */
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

const richPage = (
    <>
        <H1>Release Report</H1>
        <P>
            Build <Bold>#482</Bold> is ready for rollout.
        </P>
        <Table bordered striped>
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
            <Summary>Changelog</Summary>
            <Checkbox checked>Added Rich Messages IR compiler and pre-flight validation.</Checkbox>
            <Checkbox>Published Bot API 10.5 compatibility suite.</Checkbox>
        </Details>
        <ButtonRow align="center">
            <Button type="url" style="primary" url="https://example.com/release/482">
                Open Release
            </Button>
        </ButtonRow>
    </>
);

// Option A: Structured InputRichMessage (blocks[])
const payload = render(richPage);

// Option B: Rich HTML + deduplicated media[]
const { html, media } = renderHtml(richPage);
```

### Intrinsic Tags Without Wrapper Components

Both `native` and `rich` type standard lowercase JSX tags in `JSX.IntrinsicElements`:

```tsx
/** @jsxImportSource @teleframe/view/rich */
import { render } from '@teleframe/view/rich';

const payload = render(
    <>
        <h1>Title</h1>
        <p>
            <b>Bold</b> and <mark>highlighted</mark> text.
        </p>
        <tg-button-row align="center">
            <tg-button type="callback_data" data="ack" style="success">
                OK
            </tg-button>
        </tg-button-row>
    </>,
);
```

---

### Upcoming Modules (`keyboards`, `widgets`)

`@teleframe/view/keyboards` (typed callbacks, auto-grid layouts) and `@teleframe/view/widgets` (Bot API 10.4 HTML widgets) are not yet published. Track their design and progress in [ROADMAP.md](./ROADMAP.md).

---

## Development

```bash
bun install
bun test              # Run all unit tests
bun run check         # TypeScript check
bun run fmt:check     # Formatting check
bun run build         # Build dist/ (Node + Bun + .d.ts)
bun run verify:release
```

## License

[MIT](./LICENSE)
