# `@teleframe/view/rich`

🌐 **English** | [Русский](./README.ru.md)

[![npm version](https://img.shields.io/npm/v/@teleframe/view.svg)](https://www.npmjs.com/package/@teleframe/view)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

Declarative JSX/TSX and zero-JSX markup engine for **Telegram Bot API Rich Messages** (`sendRichMessage`, `sendRichMessageDraft`, `InputRichMessage`), with zero external runtime dependencies.

---

## Why `@teleframe/view/rich`?

Telegram Rich Messages introduce structured layouts (headings, tables with `colspan`/`rowspan`, collapsible `<details>`, LaTeX math, media collages, maps, inline button rows, and streaming `<tg-thinking>` drafts), along with strict limits and nesting rules.

`@teleframe/view/rich` compiles your tree in a single pass through **Rich IR** so you get:

- **Two output targets from one tree:**
    - `render(tree, options?)` -> `InputRichMessage` (`blocks[]`) for direct Bot API JSON without server-side HTML parsing.
    - `renderHtml(tree, options?)` -> `{ html, media?, is_rtl?, skip_entity_detection? }` with automatic `fileId` deduplication (`tg://<type>?id=<index>`).
    - `renderToString(tree, options?)` -> `string` HTML (throws `RichValidationError` if `fileId` attachments are present).
- **Three authoring styles:** JSX components (`<H1>`, `<Button>`), typed lowercase intrinsic tags (`<h1>`, `<tg-button>`), or zero-JSX functions (`h1()`, `button()`).
- **Local pre-flight validation:** Catches invalid nesting, `draft` violations, unsafe URLs, and limit overflows (`32,768` UTF-8 bytes, `500` blocks, `16` nesting levels, `50` media items, `20` table columns) before sending.

---

## Quick Start

```tsx
/** @jsxImportSource @teleframe/view/rich */
import { Bold, Button, ButtonRow, H1, P, Thinking, render, renderHtml } from '@teleframe/view/rich';

const draftView = (
    <>
        <Thinking>
            <P>Checking inventory and calculating totals...</P>
        </Thinking>
        <H1>Order #1042</H1>
        <P>
            Status: <Bold>Confirmed</Bold>
        </P>
        <ButtonRow align="center">
            <Button type="url" style="primary" url="https://t.me">
                Open Telegram
            </Button>
        </ButtonRow>
    </>
);

// Streaming draft (Thinking block allowed only when draft: true)
const draftPayload = render(draftView, { draft: true });

// Rich HTML + media[]
const htmlPayload = renderHtml(draftView, { draft: true });
```

### Using Lowercase Intrinsic Tags (No Wrapper Components)

Every Rich tag is typed in `JSX.IntrinsicElements` under `@teleframe/view/rich`:

```tsx
/** @jsxImportSource @teleframe/view/rich */
import { renderHtml } from '@teleframe/view/rich';

const { html } = renderHtml(
    <>
        <h1>Report</h1>
        <p>
            Water: H<sub>2</sub>O, highlight: <mark>99.9%</mark>
        </p>
        <table bordered>
            <caption>Metrics</caption>
            <tr>
                <th>Metric</th>
                <th>Value</th>
            </tr>
            <tr>
                <td>Latency</td>
                <td>12 ms</td>
            </tr>
        </table>
        <tg-button-row align="right">
            <tg-button type="callback_data" data="refresh" style="primary">
                Refresh
            </tg-button>
        </tg-button-row>
    </>,
);
```

---

## Component Reference

| Category             | Components                                                                                                                       | Lowercase Helpers                                                                                                                                                            | Intrinsic Tag(s)                                                                                                                                |
| :------------------- | :------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------- |
| **Headings & Text**  | `H1`–`H6`, `P`, `Hr`, `Footer`, `Blockquote`, `Aside`, `Cite`, `Ul`, `Ol`, `Li`, `Checkbox`, `Mark`, `Sub`, `Sup`                | `h1`–`h6`, `p`, `hr`, `footer`, `blockquote`, `aside`, `cite`, `ul`, `ol`, `li`, `checkbox`, `mark`, `sub`, `sup`                                                            | `<h1>`–`<h6>`, `<p>`, `<hr>`, `<footer>`, `<blockquote>`, `<aside>`, `<cite>`, `<ul>`, `<ol>`, `<li>`, `<checkbox>`, `<mark>`, `<sub>`, `<sup>` |
| **Core Inline**      | `Bold`, `Italic`, `Underline`, `Strike`, `Spoiler`, `Code`, `Pre`, `CodeBlock`, `Emoji`, `Time`, `User`, `Link`, `Br`, `RawHtml` | `bold`/`b`, `italic`/`i`, `underline`/`u`, `strike`/`s`/`del`, `spoiler`, `code`, `pre`, `codeBlock`/`codeblock`, `emoji`, `time`, `user`, `link`/`a`, `br`, `rawHtml`/`raw` | `<b>`, `<i>`, `<u>`, `<s>`, `<tg-spoiler>`, `<code>`, `<pre>`, `<tg-emoji>`, `<tg-time>`, `<a>`, `<br>`                                         |
| **Media**            | `Img`, `Video`, `Audio`, `Voice`, `Animation`, `Document`, `Figure`, `Figcaption`                                                | `img`, `video`, `audio`, `voice`, `animation`, `tgDocument`, `figure`, `figcaption`                                                                                          | `<img>`, `<video>`, `<audio>`, `<tg-voice>`, `<tg-animation>`, `<tg-document>`, `<figure>`, `<figcaption>`                                      |
| **Buttons & Drafts** | `ButtonRow`, `Button`, `Thinking`                                                                                                | `buttonRow`, `button`, `thinking`                                                                                                                                            | `<tg-button-row>`, `<tg-button>`, `<tg-thinking>`                                                                                               |
| **Tables**           | `Table`, `Tr`, `Th`, `Td`, `Caption`                                                                                             | `table`, `tr`, `th`, `td`, `caption`                                                                                                                                         | `<table>`, `<tr>`, `<th>`, `<td>`, `<caption>`                                                                                                  |
| **Advanced**         | `Details`, `Summary`, `Math`, `MathBlock`, `Collage`, `Slideshow`, `Map`, `Anchor`, `Reference`                                  | `details`, `summary`, `math`, `mathBlock`, `collage`, `slideshow`, `map`, `anchor`, `reference`                                                                              | `<details>`, `<summary>`, `<tg-math>`, `<tg-math-block>`, `<tg-collage>`, `<tg-slideshow>`, `<tg-map>`, `<a name>`, `<tg-reference>`            |

### Telegram `tg-*` Tags vs. Intrinsic JSX Aliases & Components

Every `tg-*` tag in Rich Messages also has a short unprefixed intrinsic alias in JSX:

| Telegram Tag      | Intrinsic JSX Alias | JSX Component | Function       |
| :---------------- | :------------------ | :------------ | :------------- |
| `<tg-button-row>` | `<button-row>`      | `<ButtonRow>` | `buttonRow()`  |
| `<tg-button>`     | `<button>`          | `<Button>`    | `button()`     |
| `<tg-thinking>`   | `<thinking>`        | `<Thinking>`  | `thinking()`   |
| `<tg-spoiler>`    | `<spoiler>`         | `<Spoiler>`   | `spoiler()`    |
| `<tg-emoji>`      | `<emoji>`           | `<Emoji>`     | `emoji()`      |
| `<tg-time>`       | `<time>`            | `<Time>`      | `time()`       |
| `<tg-voice>`      | `<voice>`           | `<Voice>`     | `voice()`      |
| `<tg-animation>`  | `<animation>`       | `<Animation>` | `animation()`  |
| `<tg-document>`   | `<document>`        | `<Document>`  | `tgDocument()` |
| `<tg-math>`       | `<math>`            | `<Math>`      | `math()`       |
| `<tg-math-block>` | `<math-block>`      | `<MathBlock>` | `mathBlock()`  |
| `<tg-collage>`    | `<collage>`         | `<Collage>`   | `collage()`    |
| `<tg-slideshow>`  | `<slideshow>`       | `<Slideshow>` | `slideshow()`  |
| `<tg-map>`        | `<map>`             | `<Map>`       | `map()`        |
| `<tg-reference>`  | `<reference>`       | `<Reference>` | `reference()`  |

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

## Limits & Validation

| Limit                 | Value                                             | Error                              |
| :-------------------- | :------------------------------------------------ | :--------------------------------- |
| Max UTF-8 payload     | `32,768` bytes                                    | `RichLimitError` (`utf8_bytes`)    |
| Max blocks            | `500` blocks                                      | `RichLimitError` (`blocks`)        |
| Max nesting depth     | `16` levels                                       | `RichLimitError` (`nesting`)       |
| Max media attachments | `50` items (`url` + unique `(mediaType, fileId)`) | `RichLimitError` (`media`)         |
| Max table columns     | `20` columns (including `colspan` / `rowspan`)    | `RichLimitError` (`table_columns`) |

- **`RawHtml`:** Supported in `renderHtml()` / `renderToString()` as a trusted escape hatch (counted toward the `32,768` byte limit). Forbidden in `render()` (`blocks` mode, throws `RichValidationError`).
- **`Thinking`:** Allowed only at top-level when `{ draft: true }` is passed.
- **URLs:** `<Link>` allows `http:`, `https:`, `tg:`, `mailto:`, `tel:`, and `#anchor` fragments; `javascript:`, `data:`, and `vbscript:` throw `RichValidationError`. Media `url` allows only `http:` and `https:`.
- **Buttons:** `<ButtonRow>` enforces `1..8` buttons; `<Button>` validates `callback_data` (`1..64` UTF-8 bytes), `https://` for `login_url`/`web_app`, `http(s)://` or `tg://` for `url`, `copy_text` (`1..256` chars), `style="link"` only on `callback_data`, and restricts button text to plain text, `<Emoji>`, and `<Time>`.
- **Maps:** `<Map>` validates `lat` (`-90..90`), `long` (`-180..180`), `zoom` (`0..24`), `width`/`height` (`0..10000`, `width + height <= 10000`, aspect ratio `<= 20`), and `caption`.
- **Task Checklists (`<Checkbox>` / `<checkbox>`):** Standalone item with `checked?: boolean` and non-empty `children` label text. Forbidden inside `<Ul>`, `<Ol>`, and `<Li>`: consecutive `<checkbox>` elements collapse into a single `<ul><li><input type="checkbox">...</li></ul>` list block (`InputRichBlockList` with `has_checkbox: true`), while `<Li>` handles standard list items only.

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
