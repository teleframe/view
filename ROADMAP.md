# Roadmap

🌐 **English** | [Русский](./ROADMAP.ru.md)

`@teleframe/view` is built as a modular suite of zero-dependency Telegram Bot API view engines inside a single package.

## Status Overview

| Module            | Subpath                     | Status              | Focus                                                                                                                                                                            |
| :---------------- | :-------------------------- | :------------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Core**          | internal (`@core`)          | ✅ Ready            | Escaping, URL checks, time normalization, `TeleframeError`, `resolveTree`, `MessageEntity` types                                                                                 |
| **Native**        | `@teleframe/view/native`    | ✅ Production Ready | Classic `sendMessage` (`MessageEntity[]` with UTF-16 offsets & sanitized Telegram HTML)                                                                                          |
| **Rich Messages** | `@teleframe/view/rich`      | ✅ Ready            | Bot API 10.1/10.2 `InputRichMessage` (`blocks[]` & Rich HTML), tables, math, collages, buttons, streaming drafts                                                                 |
| **Keyboards**     | `@teleframe/view/keyboards` | 🚧 Next             | Declarative JSX/functional **Inline** & **Reply** keyboards with grid-first `<InlineKeyboard>`, typed callbacks, and diff-aware state                                            |
| **HTML Widgets**  | `@teleframe/view/widgets`   | ⏳ Planned          | Bot API 10.4 **Interactive HTML Widgets** (sites inside Telegram messages) with custom compiler, aggressive HTML/CSS/JS minifier (`<= 4096B deflate`), and `--tg-theme-*` UI kit |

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

Dedicated engine for **Telegram HTML Widgets (Interactive Bubbles)**—interactive mini-sites rendered directly inside Telegram messages, bringing the compiler and minification architecture from `@ipsadt/tg-widgets` into `@teleframe/view`:

1. **Zero-Runtime TSX-to-HTML Compiler & Minifier:** Compiles JSX components into inline-styled HTML and aggressively minifies HTML/CSS/JS to fit Telegram's strict **`deflate level 9 <= 4096 bytes`** payload budget (`inspectWidgetSize`).
2. **Telegram Theme-Aware UI Kit:** Prebuilt primitives (`WidgetLayout`, `Card`, `Button`, `Stepper`, `Switch`, `Checkbox`, `Radio`, `Table`, `Accordion`, `Alert`, `ProgressBar`) styled with native `--tg-theme-*` CSS variables.
3. **Type-Safe Client Hydration:** `<Script fn={...} args={[...]} />` serializes typed TypeScript functions into compact IIFEs bound to `window.TelegramWidget`.
