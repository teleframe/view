# Teleframe View — Rich Engine (`@teleframe/view/rich`)

🌐 **English** | [Русский](./README.ru.md)

[![npm version](https://img.shields.io/npm/v/@teleframe/view.svg)](https://www.npmjs.com/package/@teleframe/view)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Bun](https://img.shields.io/badge/Bun-1.4+-black.svg)](https://bun.sh)
[![Tests](https://img.shields.io/badge/Tests-Passing-brightgreen.svg)](https://github.com/teleframe/view)

> Declarative JSX/TSX and zero-JSX markup compiler for **Telegram Bot API Rich Messages** (`sendRichMessage`, `sendRichMessageDraft`, `InputRichMessage`), targeting Bot API 10.5 with zero external runtime dependencies.

---

## Table of Contents

- [Why Rich Messages Engine?](#why-rich-messages-engine)
- [Installation & Integration Styles](#installation--integration-styles)
    - [Path 1: Dedicated Telegram Bot (Recommended)](#path-1-dedicated-telegram-bot-recommended)
    - [Path 2: Monorepo / Multi-Project](#path-2-monorepo--multi-project)
    - [Path 3: Mixed Files (Per-file Pragma)](#path-3-mixed-files-per-file-pragma)
    - [Path 4: Zero-JSX Functional Builder API (Vanilla TS/JS)](#path-4-zero-jsx-functional-builder-api-vanilla-tsjs)
    - [Path 5: Deno Projects (`deno.json`)](#path-5-deno-projects-denojson)
    - [Mixing Lowercase Helpers inside JSX](#mixing-lowercase-helpers-inside-jsx)
- [Use Cases](#use-cases)
    - [1. Operational Report with Tables, Details & Action Buttons](#1-operational-report-with-tables-details--action-buttons)
    - [2. Streaming AI Draft with `<Thinking>`](#2-streaming-ai-draft-with-thinking)
    - [3. Media Collages, Documents & Maps](#3-media-collages-documents--maps)
- [Component & Function Reference](#component--function-reference)
    - [Telegram `tg-*` Tags vs. Intrinsic JSX Aliases & Components](#telegram-tg--tags-vs-intrinsic-jsx-aliases--components)
- [Limits & Pre-flight Validation](#limits--pre-flight-validation)
- [Security Model & URL Scheme Whitelist](#security-model--url-scheme-whitelist)
- [Package Scope & Architecture](#package-scope--architecture)
- [Framework Quick Starts](#framework-quick-starts)
    - [Using Native `fetch`](#using-native-fetch)
    - [Using grammY](#using-grammy)
    - [Using Telegraf](#using-telegraf)
- [Bot API 10.5 Compatibility Matrix](#bot-api-105-compatibility-matrix)
- [Documentation](#documentation)
- [License](#license)

---

## Why Rich Messages Engine?

Telegram Rich Messages introduce structured layouts — headings, tables with `colspan`/`rowspan`, collapsible `<details>`, LaTeX math, media collages, maps, inline button rows, and streaming `<tg-thinking>` drafts — along with strict payload limits and nesting rules:

- **Payload & Limit Rejections**: Telegram enforces `32,768` UTF-8 bytes, `500` blocks, `16` nesting levels, `50` media attachments, and `20` table columns. Exceeding any of these fails at runtime with `400 Bad Request`.
- **Complex Nesting Rules**: `<Checkbox>` cannot live inside `<Ul>`/`<Ol>`, `<Thinking>` is valid only in top-level drafts, and `<Button>` rows have strict per-type field and length rules.
- **Media `fileId` Deduplication**: Rich HTML mode requires deduplicating repeated `fileId` attachments into a `media[]` array referenced via `tg://<type>?id=<index>`.

`@teleframe/view/rich` compiles your tree in a single pass through **Rich IR** so you get:

1. **Two output targets from one tree (mode-specialized `emitMode`):**
    - `render(tree, options?)` -> `InputRichMessage` (`blocks[]`) for direct Bot API JSON without server-side HTML parsing. Internally passes `emitMode: 'blocks'` to `buildRichIR()` so HTML string serialization is skipped.
    - `renderHtml(tree, options?)` -> `{ html, media?, is_rtl?, skip_entity_detection? }` with automatic `fileId` deduplication (`tg://<type>?id=<index>`). Internally passes `emitMode: 'html'`.
    - `renderToString(tree, options?)` -> `string` HTML (throws `RichValidationError` if `fileId` attachments are present).
2. **Three authoring styles:** JSX components (`<H1>`, `<Button>`), typed lowercase intrinsic tags (`<h1>`, `<tg-button>`, `<button>`), or zero-JSX functions (`h1()`, `button()`).
3. **Local pre-flight validation:** Catches invalid nesting, `draft` violations, unsafe URLs, button/map constraints, and limit overflows before sending.

---

## Installation & Integration Styles

```bash
# Install @teleframe/view:
bun add @teleframe/view
# or:
npm install @teleframe/view

# In Deno:
deno add npm:@teleframe/view
# or via JSR:
deno add jsr:@teleframe/view
```

### Path 1: Dedicated Telegram Bot (Recommended)

Use the **universal JSX runtime** (`"jsxImportSource": "@teleframe/view"`) to author both Native and Rich JSX without per-file pragmas — or set `"jsxImportSource": "@teleframe/view/rich"` for strict Rich-only typing:

```json
{
    "compilerOptions": {
        "target": "ESNext",
        "module": "ESNext",
        "moduleResolution": "bundler",
        "jsx": "react-jsx",
        "jsxImportSource": "@teleframe/view"
    }
}
```

Usage in any `.tsx` file:

```tsx
import { Bold, H1, P, render } from '@teleframe/view/rich';

const payload = render(
    <>
        <H1>Status</H1>
        <P>
            All systems <Bold>operational</Bold>.
        </P>
    </>,
);
```

### Path 2: Monorepo / Multi-Project

If you have a web frontend (React/Next.js/Solid) and a Telegram bot backend in the same repository, keep the root `tsconfig.json` for your frontend and configure `apps/bot/tsconfig.json`:

```json
{
    "extends": "../../tsconfig.json",
    "compilerOptions": {
        "jsx": "react-jsx",
        "jsxImportSource": "@teleframe/view/rich"
    },
    "include": ["src/**/*"]
}
```

### Path 3: Mixed Files (Per-file Pragma)

In an existing project where `tsconfig.json` points elsewhere (or to `@teleframe/view` for `native`), add a pragma at the top of Rich template files:

```tsx
/** @jsxImportSource @teleframe/view/rich */
import { H1, P, render } from '@teleframe/view/rich';

export const welcome = (name: string) =>
    render(
        <>
            <H1>Welcome</H1>
            <P>Hello, {name}!</P>
        </>,
    );
```

### Path 4: Zero-JSX Functional Builder API (Vanilla TS/JS)

No JSX configuration, no `.tsx` files, and zero `tsconfig.json` changes. Every component is exported as a lowercase helper:

```ts
import { bold, button, buttonRow, h1, p, renderHtml } from '@teleframe/view/rich';

const message = [
    h1('Order #1042'),
    p(['Status: ', bold('Confirmed')]),
    buttonRow({ align: 'center' }, [
        button(
            { type: 'url', style: 'primary', url: 'https://example.com/orders/1042' },
            'Track Order',
        ),
    ]),
];

const { html } = renderHtml(message);
```

### Path 5: Deno Projects (`deno.json`)

`@teleframe/view/rich` is compatible with Deno 2+:

```json
{
    "compilerOptions": {
        "jsx": "react-jsx",
        "jsxImportSource": "@teleframe/view/rich"
    }
}
```

### Mixing Lowercase Helpers inside JSX

You can embed lowercase helpers directly inside JSX expressions whenever full JSX tags feel verbose:

```tsx
/** @jsxImportSource @teleframe/view/rich */
import { H1, P, bold, emoji, time } from '@teleframe/view/rich';

const screen = (
    <>
        <H1>Build #482 {emoji('5368324170671202286', '🚀')}</H1>
        <P>
            State: {bold('Deployed')} ({time(new Date(), 'relative')})
        </P>
    </>
);
```

---

## Use Cases

### 1. Operational Report with Tables, Details & Action Buttons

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

const report = (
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
            <Checkbox checked>Schema contract tests passed</Checkbox>
            <Checkbox>Notify release channel</Checkbox>
        </Details>
        <ButtonRow align="center">
            <Button type="callback_data" data="deploy:482" style="primary">
                Deploy Now
            </Button>
            <Button type="url" url="https://example.com/release/482">
                Changelog
            </Button>
        </ButtonRow>
    </>
);

const blocksPayload = render(report);
const htmlPayload = renderHtml(report);
```

### 2. Streaming AI Draft with `<Thinking>`

Use `{ draft: true }` when compiling streaming drafts for `sendRichMessageDraft`. To finalize the exact same template without `<Thinking>` blocks, call `renderFinal()` / `renderFinalHtml()` (or pass `{ stripThinking: true }`):

```tsx
/** @jsxImportSource @teleframe/view/rich */
import {
    H2,
    P,
    Thinking,
    render,
    renderFinal,
    renderFinalHtml,
    renderHtml,
} from '@teleframe/view/rich';

const draftView = (
    <>
        <Thinking>
            <P>Checking inventory and calculating shipping totals...</P>
        </Thinking>
        <H2>Order Summary</H2>
        <P>3 items reserved for dispatch.</P>
    </>
);

// 1. Stream draft (includes <Thinking>)
const draftBlocks = render(draftView, { draft: true });
const draftHtml = renderHtml(draftView, { draft: true });

// 2. Finalize message from the same template (strips <Thinking>)
const finalBlocks = renderFinal(draftView);
const finalHtml = renderFinalHtml(draftView);
```

For live LLM token streaming, wrap updates in `createRichDraftStream()` from `@teleframe/view/rich/helpers` — it throttles calls (`minIntervalMs: 700` by default), skips identical payloads via `isSameRichMessage()`, and strips `<Thinking>` on `complete()`:

```tsx
/** @jsxImportSource @teleframe/view/rich */
import { P, Thinking } from '@teleframe/view/rich';
import { createRichDraftStream } from '@teleframe/view/rich/helpers';

const stream = createRichDraftStream({
    minIntervalMs: 700,
    sendDraft: (draft_id, rich_message) =>
        bot.api.raw.sendRichMessageDraft({ chat_id: chatId, draft_id, rich_message }),
    sendFinal: (rich_message) => bot.api.raw.sendRichMessage({ chat_id: chatId, rich_message }),
});

await stream.update(
    <>
        <Thinking>
            <P>Checking inventory...</P>
        </Thinking>
        <P>Drafting order summary...</P>
    </>,
);
await stream.complete(draftView);
```

### 3. Inline Formatting, `<Bold><Link>`, Anchors & `<Reference>`

Inline formatting wraps links and vice versa (`<Bold><Link ...>` and `<Link ...><Bold>` are both valid). Use `<Anchor name="...">` with `<Reference name="...">` (or `#name` links) for in-message jumps and footnotes:

```tsx
/** @jsxImportSource @teleframe/view/rich */
import { Anchor, Bold, H2, Link, P, Reference, render } from '@teleframe/view/rich';

const doc = render(
    <>
        <H2>
            <Anchor name="sla" />
            Service SLA
        </H2>
        <P>
            Review our{' '}
            <Bold>
                <Link href="https://example.com/sla">full terms</Link>
            </Bold>{' '}
            <Reference name="sla">[1]</Reference>, email{' '}
            <Link href="mailto:ops@example.com">ops@example.com</Link>, or{' '}
            <Link href="mailto:ops@example.com">contact SRE</Link>.
        </P>
    </>,
);
```

> [!NOTE]
> **`mailto:` and `tel:` custom-label behavior:** When the plain text matches the address/phone (`<Link href="mailto:ops@example.com">ops@example.com</Link>`), Rich IR emits `{ type: 'email_address' }` / `{ type: 'phone_number' }`. When a custom label is given (`<Link href="mailto:ops@example.com">contact SRE</Link>`), it emits `{ type: 'url', text, url }` so your custom label is preserved.

### 4. Media Collages, Documents & Maps

`renderHtml()` automatically deduplicates repeated `fileId` attachments into `media[]` and replaces them with `tg://<type>?id=<index>` references:

```tsx
/** @jsxImportSource @teleframe/view/rich */
import { Collage, Document, Figcaption, Figure, Img, Map, renderHtml } from '@teleframe/view/rich';

const { html, media } = renderHtml(
    <>
        <Collage>
            <Img fileId="AgACAgIAAxkBAA_1" />
            <Img fileId="AgACAgIAAxkBAA_2" />
        </Collage>
        <Document fileId="BQACAgIAAxkBAA_doc" caption="Invoice #1042 (PDF)" />
        <Figure>
            <Map lat={52.52} long={13.405} zoom={12} width={600} height={400} />
            <Figcaption>Pickup Point</Figcaption>
        </Figure>
    </>,
);
```

---

## Component & Function Reference

| Category             | Components                                                                                                                       | Lowercase Helpers                                                                                                                                                            | Intrinsic Tag(s)                                                                                                                                |
| :------------------- | :------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------- |
| **Headings & Text**  | `H1`–`H6`, `P`, `Hr`, `Footer`, `Blockquote`, `Aside`, `Cite`, `Ul`, `Ol`, `Li`, `Checkbox`, `Mark`, `Sub`, `Sup`                | `h1`–`h6`, `p`, `hr`, `footer`, `blockquote`, `aside`, `cite`, `ul`, `ol`, `li`, `checkbox`, `mark`, `sub`, `sup`                                                            | `<h1>`–`<h6>`, `<p>`, `<hr>`, `<footer>`, `<blockquote>`, `<aside>`, `<cite>`, `<ul>`, `<ol>`, `<li>`, `<checkbox>`, `<mark>`, `<sub>`, `<sup>` |
| **Core Inline**      | `Bold`, `Italic`, `Underline`, `Strike`, `Spoiler`, `Code`, `Pre`, `CodeBlock`, `Emoji`, `Time`, `User`, `Link`, `Br`, `RawHtml` | `bold`/`b`, `italic`/`i`, `underline`/`u`, `strike`/`s`/`del`, `spoiler`, `code`, `pre`, `codeBlock`/`codeblock`, `emoji`, `time`, `user`, `link`/`a`, `br`, `rawHtml`/`raw` | `<b>`, `<i>`, `<u>`, `<s>`, `<tg-spoiler>`, `<code>`, `<pre>`, `<tg-emoji>`, `<tg-time>`, `<a>`, `<br>`                                         |
| **Media**            | `Img`, `Video`, `Audio`, `Voice`, `Animation`, `Document`, `Figure`, `Figcaption`                                                | `img`, `video`, `audio`, `voice`, `animation`, `tgDocument`/`doc`, `figure`, `figcaption`                                                                                    | `<img>`, `<video>`, `<audio>`, `<tg-voice>`, `<tg-animation>`, `<tg-document>`, `<figure>`, `<figcaption>`                                      |
| **Buttons & Drafts** | `ButtonRow`, `Button`, `Thinking`                                                                                                | `buttonRow`, `button`, `thinking`                                                                                                                                            | `<tg-button-row>`, `<tg-button>`, `<tg-thinking>`                                                                                               |
| **Tables**           | `Table`, `Tr`, `Th`, `Td`, `Caption`                                                                                             | `table`, `tr`, `th`, `td`, `caption`                                                                                                                                         | `<table>`, `<tr>`, `<th>`, `<td>`, `<caption>`                                                                                                  |
| **Advanced**         | `Details`, `Summary`, `Math`, `MathBlock`, `Collage`, `Slideshow`, `Map`, `Anchor`, `Reference`                                  | `details`, `summary`, `math`, `mathBlock`, `collage`, `slideshow`, `map`, `anchor`, `reference`                                                                              | `<details>`, `<summary>`, `<tg-math>`, `<tg-math-block>`, `<tg-collage>`, `<tg-slideshow>`, `<tg-map>`, `<a name>`, `<tg-reference>`            |

### Telegram `tg-*` Tags vs. Intrinsic JSX Aliases & Components

Every `tg-*` tag in Rich Messages also has a short unprefixed intrinsic alias in JSX:

| Telegram Tag      | Intrinsic JSX Alias | JSX Component | Function                |
| :---------------- | :------------------ | :------------ | :---------------------- |
| `<tg-button-row>` | `<button-row>`      | `<ButtonRow>` | `buttonRow()`           |
| `<tg-button>`     | `<button>`          | `<Button>`    | `button()`              |
| `<tg-thinking>`   | `<thinking>`        | `<Thinking>`  | `thinking()`            |
| `<tg-spoiler>`    | `<spoiler>`         | `<Spoiler>`   | `spoiler()`             |
| `<tg-emoji>`      | `<emoji>`           | `<Emoji>`     | `emoji()`               |
| `<tg-time>`       | `<time>`            | `<Time>`      | `time()`                |
| `<tg-voice>`      | `<voice>`           | `<Voice>`     | `voice()`               |
| `<tg-animation>`  | `<animation>`       | `<Animation>` | `animation()`           |
| `<tg-document>`   | `<document>`        | `<Document>`  | `tgDocument()`, `doc()` |
| `<tg-math>`       | `<math>`            | `<Math>`      | `math()`                |
| `<tg-math-block>` | `<math-block>`      | `<MathBlock>` | `mathBlock()`           |
| `<tg-collage>`    | `<collage>`         | `<Collage>`   | `collage()`             |
| `<tg-slideshow>`  | `<slideshow>`       | `<Slideshow>` | `slideshow()`           |
| `<tg-map>`        | `<map>`             | `<Map>`       | `map()`                 |
| `<tg-reference>`  | `<reference>`       | `<Reference>` | `reference()`           |

```tsx
// 1. JSX components
<ButtonRow align="center">
    <Button type="callback_data" data="ok" style="success">Confirm</Button>
</ButtonRow>

// 2. Telegram tg-* intrinsic tags
<tg-button-row align="center">
    <tg-button type="callback_data" data="ok" style="success">Confirm</tg-button>
</tg-button-row>

// 3. Short unprefixed intrinsic aliases
<button-row align="center">
    <button type="callback_data" data="ok" style="success">Confirm</button>
</button-row>
```

---

### Optional Helpers (`@teleframe/view/rich/helpers` & `helpers`)

Core `@teleframe/view/rich` models Telegram Bot API Rich Messages primitives directly. Optional composition, button-factory, diff, draft-streaming, and Bot API payload helpers live in `@teleframe/view/rich/helpers` and are also exported as `helpers` from `@teleframe/view/rich`:

```tsx
/** @jsxImportSource @teleframe/view/rich */
import { helpers } from '@teleframe/view/rich';
import {
    Callout,
    KeyValue,
    asRichHtml,
    asRichMessage,
    buttonGrid,
    buttons,
    isSameRichMessage,
    toRichWebhookMessage,
} from '@teleframe/view/rich/helpers';

const page = (
    <>
        <KeyValue
            caption="Service Health"
            headers={['Metric', 'Value']}
            items={{ Latency: '12 ms', Uptime: '99.98%' }}
            alignRight
        />
        <Callout title="Notice" icon="⚠️" cite="SRE">
            Scheduled maintenance at 02:00 UTC.
        </Callout>
        {buttonGrid(
            [
                buttons.callback('Approve', 'ok', { style: 'primary' }),
                buttons.url('Docs', 'https://example.com'),
                buttons.copy('Copy ID', '1042'),
            ],
            { columns: 2, align: 'center' },
        )}
    </>
);

const jsonBody = asRichMessage(page); // { rich_message: InputRichMessage }
const htmlBody = helpers.asRichHtml(page); // { text, parse_mode: 'RichHTML', media? }
const webhookBody = toRichWebhookMessage(chatId, page); // { method: 'sendRichMessage', chat_id, rich_message }
const unchanged = isSameRichMessage(prevRichMessage, jsonBody.rich_message);
```

Available helpers: `buttons` (`callback`, `url`, `copy`, `webApp`, `loginUrl`), `buttonGrid(items, columnsOrOptions?)`, `kv(items, options?)` / `<KeyValue>`, `callout(title, children, options?)` / `<Callout>`, `asRichMessage(node, options?)`, `asRichHtml(node, options?)`, `toRichWebhookMessage(chatId, node, options?, extra?)`, `isSameRichMessage(prev, next)`, `createRichDraftStream(options)`.

---

## Limits & Pre-flight Validation

| Limit                 | Value                                             | Error                              |
| :-------------------- | :------------------------------------------------ | :--------------------------------- |
| Max UTF-8 payload     | `32,768` bytes                                    | `RichLimitError` (`utf8_bytes`)    |
| Max blocks            | `500` blocks                                      | `RichLimitError` (`blocks`)        |
| Max nesting depth     | `16` levels                                       | `RichLimitError` (`nesting`)       |
| Max media attachments | `50` items (`url` + unique `(mediaType, fileId)`) | `RichLimitError` (`media`)         |
| Max table columns     | `20` columns (including `colspan` / `rowspan`)    | `RichLimitError` (`table_columns`) |

- **`RawHtml`:** Supported in `renderHtml()` / `renderToString()` as a trusted escape hatch (counted toward the `32,768` byte limit). Forbidden in `render()` (`blocks` mode, throws `RichValidationError`).
- **`Thinking`:** Allowed only at top-level when `{ draft: true }` is passed.
- **Buttons:** `<ButtonRow>` enforces `1..8` buttons; `<Button>` validates `callback_data` (`1..64` UTF-8 bytes), `https://` for `login_url`/`web_app`, `http(s)://` or `tg://` for `url`, `copy_text` (`1..256` chars), `style="link"` only on `callback_data`, and restricts button text to plain text, `<Emoji>`, and `<Time>`.
- **Maps:** `<Map>` validates `lat` (`-90..90`), `long` (`-180..180`), `zoom` (`0..24`), `width`/`height` (`0..10000`, `width + height <= 10000`, aspect ratio `<= 20`), and `caption`.
- **Task Checklists (`<Checkbox>` / `<checkbox>`):** Standalone item with `checked?: boolean` and non-empty `children` label text. Forbidden inside `<Ul>`, `<Ol>`, and `<Li>`: consecutive `<checkbox>` elements collapse into a single `<ul><li><input type="checkbox">...</li></ul>` list block (`InputRichBlockList` with `has_checkbox: true`), while `<Li>` handles standard list items only.

---

## Security Model & URL Scheme Whitelist

1. **Automatic HTML Escaping:** All interpolated text, attributes, and table/list content are escaped automatically.
2. **Strict Tag Allowlist:**
    - Dangerous XSS tags (`<script>`, `<iframe>`, `<object>`, `<embed>`, `<style>`) immediately throw **`TelegramSecurityError`**.
    - Unknown or unsupported tags outside the Rich Messages allowlist throw **`RichValidationError`**.
3. **URL Whitelists:**
    - `<Link>` permits `http:`, `https:`, `tg:`, `mailto:`, `tel:`, and `#anchor` fragments; `javascript:`, `data:`, `vbscript:`, and `attach://` throw `TelegramSecurityError` / `RichValidationError`.
    - Media `url` attributes allow `http:` and `https:` only.
4. **`RawHtml` Escape Hatch:** Accepted in `renderHtml()` and `renderToString()` for pre-sanitized HTML; rejected in `render()` (`blocks` mode).

---

## Package Scope & Architecture

`@teleframe/view/rich` is a **zero-runtime-dependency Rich Messages compiler**:

- **What it does:**
    - Compiles declarative JSX/TSX and functional trees through a single-pass, mode-specialized **Rich IR** (`emitMode: 'blocks' | 'html'`) into `InputRichMessage` (`blocks[]`) or Rich HTML (`{ html, media? }`).
    - Deduplicates `fileId` attachments and validates all Bot API 10.5 limits, nesting rules, tag allowlist, buttons, maps, tables, and URLs locally.
- **What it does NOT do (by design):**
    - Does **not** make HTTP requests or manage bot polling/webhooks.
    - Works identically with **`fetch`, grammY, Telegraf, Puregram, or custom Bot API clients**.

---

## Framework Quick Starts

### Using Native `fetch`

```tsx
/** @jsxImportSource @teleframe/view/rich */
import { H1, P, render } from '@teleframe/view/rich';

const rich_message = render(
    <>
        <H1>Server Status</H1>
        <P>All regions healthy.</P>
    </>,
);

await fetch(`https://api.telegram.org/bot${process.env.BOT_TOKEN}/sendRichMessage`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, rich_message }),
});
```

### Using grammY

```tsx
/** @jsxImportSource @teleframe/view/rich */
import { Bot } from 'grammy';
import { H1, P, renderHtml } from '@teleframe/view/rich';

const bot = new Bot(process.env.BOT_TOKEN!);

bot.command('report', async (ctx) => {
    const { html, media } = renderHtml(
        <>
            <H1>Daily Summary</H1>
            <P>Processed 1,240 events.</P>
        </>,
    );
    await ctx.api.raw.sendRichMessage({
        chat_id: ctx.chat.id,
        text: html,
        parse_mode: 'RichHTML',
        ...(media ? { media } : {}),
    });
});
```

### Using Telegraf

```tsx
/** @jsxImportSource @teleframe/view/rich */
import { Telegraf } from 'telegraf';
import { H1, P, render } from '@teleframe/view/rich';

const bot = new Telegraf(process.env.BOT_TOKEN!);

bot.command('report', async (ctx) => {
    const rich_message = render(
        <>
            <H1>Daily Summary</H1>
            <P>Processed 1,240 events.</P>
        </>,
    );
    await ctx.telegram.callApi(
        'sendRichMessage' as any,
        {
            chat_id: ctx.chat.id,
            rich_message,
        } as any,
    );
});
```

---

## Bot API 10.5 Compatibility Matrix

Verified by [`tests/schema-contract.test.tsx`](./tests/schema-contract.test.tsx):

| Bot API Feature / Type                                                                                   | Spec Version | Status    | Notes                                                 |
| :------------------------------------------------------------------------------------------------------- | :----------- | :-------- | :---------------------------------------------------- |
| Core text blocks (`paragraph`, `heading`, `pre`, `footer`, `divider`, `list`, `blockquote`, `pullquote`) | 10.2         | Supported | `render()` & `renderHtml()`                           |
| Media blocks (`photo`, `video`, `audio`, `animation`, `voice_note`, `collage`, `slideshow`)              | 10.2         | Supported | `fileId` deduplication via `media[]`                  |
| Advanced blocks (`table`, `details`, `mathematical_expression`, `anchor`, `thinking`)                    | 10.2         | Supported | `1..20` table columns, `draft: true` for `<Thinking>` |
| `InputRichBlockDocument` & `tg://document?id=`                                                           | 10.3         | Supported | `<Document>` / `<tg-document>`                        |
| `InputRichBlockTable.is_compact`                                                                         | 10.3         | Supported | `<Table compact>`                                     |
| `InputRichBlockButtons` & `RichMessageButton` (incl. `disabled`)                                         | 10.3         | Supported | Full pre-flight validation                            |
| `RichTextButton`, `RichTextBankCardNumber`, `RichTextTonAddress`                                         | 10.3–10.4    | Typed     | Included in `RichTextNode` union                      |
| `InputRichBlockExpandableBlockQuotation` (`blocks` field)                                                | 10.5         | Supported | `<Blockquote expandable>` emits `blocks`              |
| `InputRichBlockMap` (`zoom` `0..24`, `width`, `height`, `caption`)                                       | 10.5         | Supported | `<Map>` & `<Figure><Map /><Figcaption /></Figure>`    |

---

## Documentation

- [Overview & Philosophy](./docs/overview.md)
- [Rich Blocks & Components Guide](./docs/blocks.md)
- [Architecture & Rich IR](./docs/architecture.md)
- [Validation Spec (Bot API 10.5)](./docs/spec.md)

---

## License

MIT © [naylour](https://github.com/naylour)
