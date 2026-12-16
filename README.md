# Teleframe View

**English** · [Русский](./README.ru.md)

[![npm](https://img.shields.io/npm/v/@teleframe/view)](https://www.npmjs.com/package/@teleframe/view)
[![CI](https://github.com/teleframe/view/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/teleframe/view/actions/workflows/ci.yml)
[![MIT](https://img.shields.io/badge/license-MIT-blue)](./LICENSE)

**Build Telegram messages with reusable components instead of hand-built strings.**

Teleframe View turns JavaScript functions or JSX into data for the Telegram Bot API. Use it with grammY, Telegraf, or your existing API client. It handles rendering; your bot still handles updates, state, and delivery. JSX does not require React.

## Try it without a bot

```sh
npm install @teleframe/view
```

Save the snippet as `preview.mjs` and run `node preview.mjs`. No token or Telegram request is involved.

```js
import { bold, render, renderToString } from '@teleframe/view';

const view = bold('A & B 👋');
console.log(render(view)); // { text: 'A & B 👋', entities: [{ type: 'bold', offset: 0, length: 8 }] }
console.log(renderToString(view)); // <b>A &amp; B 👋</b>
```

Entity offsets follow Telegram's UTF-16 rules. The HTML renderer escapes ordinary text, so data such as `A & B` does not become markup. The library has no runtime dependencies.

## Send the same view with grammY

Install the transport with `npm install grammy`. Save this as `bot.mjs`, set `BOT_TOKEN` in your environment, run `node bot.mjs`, and send `/start` to your bot. Keep the token out of source control.

```js
import { Bot } from 'grammy';
import { bold, render } from '@teleframe/view';

const token = process.env.BOT_TOKEN;
if (!token) throw new Error('Set BOT_TOKEN before starting the bot.');
const bot = new Bot(token);

bot.command('start', (ctx) => {
    const { text, entities } = render(bold('Hello, Telegram!'));
    return ctx.reply(text, { entities });
});

bot.start();
```

## Use JSX instead

In TypeScript, set `"jsx": "react-jsx"`. The pragma selects which Teleframe JSX runtime the file uses.

```tsx
/** @jsxImportSource @teleframe/view/native */
import { Bold, render } from '@teleframe/view/native';

const message = render(<Bold>Hello, Telegram!</Bold>);
```

For Telegram **Rich Messages**, the separate rich entry point renders structured blocks rather than classic text entities:

```tsx
/** @jsxImportSource @teleframe/view/rich */
import { P, render } from '@teleframe/view/rich';

const payload = render(<P>Release notes are ready.</P>);
```

Rich Messages require a Bot API/client version that supports them. See the [Rich reference](./packages/rich/README.md) for renderer options and delivery examples.

## Documentation

| I want to…                               | Start here                                                                                    |
| ---------------------------------------- | --------------------------------------------------------------------------------------------- |
| Format classic messages or captions      | [Native reference](./packages/native/README.md)                                               |
| Use Rich Messages, tables or media       | [Rich reference](./packages/rich/README.md)                                                   |
| Run a larger grammY example              | [Example bot](./example/README.md)                                                            |
| Understand the design and what's planned | [Philosophy](./PHILOSOPHY.md) · [Roadmap](./ROADMAP.md)                                       |
| Report a bug or contribute               | [GitHub Issues](https://github.com/teleframe/view/issues) · [Contributing](./CONTRIBUTING.md) |

Available on [npm](https://www.npmjs.com/package/@teleframe/view) and [JSR](https://jsr.io/@teleframe/view). Check the registry version for the features you need. [MIT license](./LICENSE).
