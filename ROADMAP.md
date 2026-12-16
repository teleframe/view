# Teleframe View roadmap

**English** · [Русский](./ROADMAP.ru.md)

| Area                                             | Status    | What it covers                                                                     |
| ------------------------------------------------ | --------- | ---------------------------------------------------------------------------------- |
| [Native formatting](./packages/native/README.md) | Available | Classic text, Bot API entities, Telegram HTML and captions                         |
| [Rich Messages](./packages/rich/README.md)       | Available | Rich block and HTML rendering; compatibility follows the supported Bot API surface |
| Declarative keyboards                            | Planned   | Reusable inline and reply keyboard layouts and typed callback data                 |
| HTML widgets                                     | Planned   | Rendering and payload-size checks for Telegram HTML Widgets                        |

First priority: keep the current rendering APIs easy to adopt and verify. That means reproducible examples, clear compatibility notes, and regression tests for Telegram-specific cases such as UTF-16 offsets and message limits.

Planned modules are not importable from the published package. The roadmap is not a release schedule. For changes that actually shipped, see [Releases](https://github.com/teleframe/view/releases).
