# Roadmap

🌐 **English** | [Русский](./ROADMAP.ru.md)

`@teleframe/view` is built as a modular suite of zero-dependency Telegram Bot API view engines inside a single package.

## Status Overview

| Module            | Subpath                     | Status              | Focus                                                                                                                                                                            |
| :---------------- | :-------------------------- | :------------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Core**          | internal (`@core`)          | ✅ Ready            | Escaping, URL checks, time normalization, cross-realm `TeleframeError` hierarchy, `resolveTree`, universal JSX primitives, `MessageEntity` types                                 |
| **Native**        | `@teleframe/view/native`    | ✅ Production Ready | Classic `sendMessage` (`MessageEntity[]` with UTF-16 offsets & sanitized HTML), zero-alloc bitmask validation, UTF-16 chunking (`renderChunks`), `isSameMessage`, webhooks       |
| **Rich Messages** | `@teleframe/view/rich`      | ✅ Ready            | Bot API 10.5 `InputRichMessage` (`blocks[]` & Rich HTML), mode-specialized `emitMode`, strict tag allowlist, `createRichDraftStream`, `isSameRichMessage`, webhooks              |
| **Keyboards**     | `@teleframe/view/keyboards` | 🚧 Next             | Declarative JSX/functional **Inline** & **Reply** keyboards with grid-first `<InlineKeyboard>`, typed callbacks, and diff-aware state                                            |
| **HTML Widgets**  | `@teleframe/view/widgets`   | ⏳ Planned          | Bot API 10.4 **Interactive HTML Widgets** (sites inside Telegram messages) with custom compiler, aggressive HTML/CSS/JS minifier (`<= 4096B deflate`), and `--tg-theme-*` UI kit |

## Recently Completed Milestones

- **Universal JSX Runtime (`@teleframe/view/jsx-runtime`)**: Single `"jsxImportSource": "@teleframe/view"` supports both Native and Rich tags with zero per-file pragmas; strict `@teleframe/view/native` and `@teleframe/view/rich` runtimes remain available.
- **Hardening & Cross-Realm Errors**: Isolated `Symbol.for` `ERROR_BRAND` markers across `TeleframeError`, `TelegramSecurityError`, `TelegramValidationError`, `TelegramLimitError`, `TelegramNestingError`, `RichLimitError`, and `RichValidationError`, plus strict Rich XSS tag allowlisting.
- **UTF-16 Chunking & Diffing**: `renderChunks`, `renderHtmlChunks`, `splitRenderedMessage`, `isSameMessage`, and `isSameRichMessage`.
- **Streaming Drafts & Serverless Webhooks**: `createRichDraftStream` (throttled + diff-aware `<Thinking>` draft controller), `toWebhookMessage`, `toWebhookHtml`, and `toRichWebhookMessage`.
- **Mode-Specialized Rich IR**: `emitMode: 'blocks' | 'html'` skips unused HTML generation in `render()`.

---

## Next Up: `@teleframe/view/keyboards`

See the full design and feature breakdown in [packages/keyboards/README.md](./packages/keyboards/README.md).

Key goals for `keyboards`:

1. **Unified JSX & Functional API** for `InlineKeyboardMarkup`, `ReplyKeyboardMarkup`, `ReplyKeyboardRemove`, and `ForceReply`.
2. **Grid-First `<InlineKeyboard>`** (`columns`, `maxCharsPerRow`, and `<Button span={n}>`) so you never hand-write `.row()` boilerplate.
3. **Typed `callback_data` Contracts** (`defineCallback`) with compile-time typing and pre-flight 64-byte UTF-8 validation.
4. **Stateful Controls & Diffing** (`<Toggle>`, `<RadioGroup>`, `<CheckboxGroup>`, `<Paginator>`) that skip no-op `editMessageReplyMarkup` calls.
5. **Pre-flight Bot API Limits** (100 buttons max, 8 per row, 64-byte `callback_data`, HTTPS `web_app`, 256-char `copy_text`).

---

## Planned: `@teleframe/view/widgets` (Telegram Bot API 10.4 HTML Widgets)

Engine for **Telegram HTML Widgets (Interactive Bubbles)**, rendering interactive mini-pages inside Telegram messages with the compiler and minification architecture from `@ipsadt/tg-widgets`:

1. **Zero-Runtime TSX-to-HTML Compiler & Minifier:** Compiles JSX components into inline-styled HTML and minifies HTML/CSS/JS to fit Telegram's **`deflate level 9 <= 4096 bytes`** payload budget (`inspectWidgetSize`).
2. **Telegram Theme-Aware UI Kit:** Prebuilt primitives (`WidgetLayout`, `Card`, `Button`, `Stepper`, `Switch`, `Checkbox`, `Radio`, `Table`, `Accordion`, `Alert`, `ProgressBar`) styled with native `--tg-theme-*` CSS variables.
3. **Type-Safe Client Hydration:** `<Script fn={...} args={[...]} />` serializes typed TypeScript functions into compact IIFEs bound to `window.TelegramWidget`.
