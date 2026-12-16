# Teleframe View example bot

A runnable [grammY](https://grammy.dev/) bot using the Native and Rich renderers. For a minimal example with no token, see the [root quickstart](../README.md#try-it-without-a-bot).

## Start the demo

From the repository root:

```sh
bun install --frozen-lockfile
```

Set `TELEGRAM_BOT_TOKEN` in your environment to a token for a **test bot**. Do not commit the token or paste it into issue reports. Then run:

```sh
bun example/src/index.ts
```

Open the bot in Telegram and send `/start`.

| Try                                        | What it shows                                      |
| ------------------------------------------ | -------------------------------------------------- |
| `/entities`                                | Classic text and Telegram message entities         |
| `/typography`, `/code`, `/lists`, `/dates` | Formatting, code, lists and timestamps             |
| `/safety`, `/limits`                       | Escaping and optional message length validation    |
| `/progress`                                | Editing a message in place                         |
| `/rich`, `/rich_tables`, `/rich_media`     | Rich Message rendering and delivery                |
| `/rich_functional`                         | Rich rendering using function calls instead of JSX |

Rich delivery requires Bot API support. If your environment does not support it, use the classic commands. The `/widgets` demo shows classic formatting controls, not the planned HTML Widgets module.

## Validate without a Telegram connection

```sh
bun run check
bun example/src/benchmark.tsx
```

The local render benchmark does not need a token. Live smoke tests do contact Telegram; use an isolated test bot and chat. See [Contributing](../CONTRIBUTING.md) for repo checks.
