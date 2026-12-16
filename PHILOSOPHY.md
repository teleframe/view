# A message is a page

**English** · [Русский](./PHILOSOPHY.ru.md)

A bot message often does the job of a small page: it combines a heading, dynamic data, a status and a next step. As the view grows, assembling it in a template string makes escaping, offsets and repeated layouts part of every handler.

Teleframe View gives that work a home. A view is built from functions or JSX and rendered into data for Telegram: text and entities, Telegram HTML, or a structured Rich Message. The view describes what to display. The bot decides when to send it, which data to load and how to react to updates.

Three choices follow from that split:

- **Composition over string assembly.** Extract a recurring message as a component, pass it data, and reuse it across handlers.
- **Telegram is the target.** Model the formats the Bot API understands; do not pretend a chat message is a browser DOM. Test rendering without sending a message.
- **Keep the transport separate.** A bot can adopt View without switching libraries. JSX is syntax, not a dependency on React.

Teleframe Kit is planned as a separate framework built around grammY. It is not part of this package.

[Quick start](./README.md) · [Roadmap](./ROADMAP.md)
