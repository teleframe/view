<div align="center">
  <img src="https://raw.githubusercontent.com/teleframe/.github/main/assets/logo.svg" alt="TeleFrame" width="84" height="84" />
  <h1>Teleframe View</h1>
</div>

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
    - `@teleframe/view` / `@teleframe/view/native`: classic `sendMessage` (`MessageEntity[]` and Telegram HTML).
    - `@teleframe/view/rich`: Bot API 10.1/10.2 **Rich Messages** (`sendRichMessage`, `sendRichMessageDraft`: headings, tables, collages, math, buttons, collapsible details, and streaming `<Thinking>` drafts).
2. **JSX, intrinsic tags, or plain functions:** Use `<Bold>`, `<b>`, or `bold(...)`, and mix them freely.
3. **Pre-flight validation and escaping:** Text, attributes, and URL schemes (`http:`, `https:`, `tg:`, `mailto:`, `tel:`) are validated locally.
4. **Zero runtime dependencies:** Runs on Bun, Node.js, and Deno.

---

## Modules

| Module          | Import Path                                   | Purpose                                                                           | Docs                                             |
| :-------------- | :-------------------------------------------- | :-------------------------------------------------------------------------------- | :----------------------------------------------- |
| **`native`**    | `@teleframe/view` or `@teleframe/view/native` | Classic `MessageEntity[]` and Telegram HTML                                       | [Native Docs](./packages/native/README.md)       |
| **`rich`**      | `@teleframe/view/rich`                        | Structured `InputRichMessage` blocks & Rich HTML                                  | [Rich Docs](./packages/rich/README.md)           |
| **`keyboards`** | `@teleframe/view/keyboards`                   | 🚧 _Planned:_ Declarative Inline & Reply keyboards with auto-grid & typed actions | [Keyboards Docs](./packages/keyboards/README.md) |
| **`widgets`**   | `@teleframe/view/widgets`                     | 🚧 _Planned:_ Interactive Bot API 10.4 HTML Widgets (`<= 4096B deflate`)          | [Widgets Docs](./packages/widgets/README.md)     |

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
            <P>Added Rich Messages IR compiler and pre-flight validation.</P>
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

### Interactive HTML Widgets (`@teleframe/view/widgets`, Planned)

```tsx
/** @jsxImportSource @teleframe/view/widgets */
import { Button, Card, Script, WidgetLayout } from '@teleframe/view/widgets';

const onMount = ({ count }: { count: number }) => {
    document.getElementById('inc')?.addEventListener('click', () => {
        window.TelegramWidget?.request('increment').then((res) => {
            const el = document.getElementById('val');
            if (res?.result && el) el.textContent = String(JSON.parse(res.result).count);
        });
    });
};

export const CounterWidget = ({ count }: { count: number }) => (
    <WidgetLayout>
        <Card>
            <div>
                Count: <strong id="val">{count}</strong>
            </div>
            <Button id="inc" variant="primary">
                Increment +1
            </Button>
        </Card>
        <Script fn={onMount} args={[{ count }]} />
    </WidgetLayout>
);
```

See [packages/widgets/README.md](./packages/widgets/README.md) for screen paradigms, the `--tg-theme-*` UI kit, and the `4096`-byte deflate inspector.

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
