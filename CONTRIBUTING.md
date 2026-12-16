# Contributing to Teleframe View

Examples, documentation corrections, compatibility reports and focused fixes are welcome.

## Report an issue

Open a [GitHub issue](https://github.com/teleframe/view/issues) with the package version, runtime and version, renderer (Native or Rich), a minimal example, and expected versus actual output. If the problem appears only in Telegram, include the Bot API method and error with tokens, chat IDs and user data removed. Do not post credentials or reports about a possible vulnerability in a public issue; use GitHub's private vulnerability reporting if available, or contact the maintainer privately.

## Work locally

Start from `main`. Check the tool versions in [mise.toml](./mise.toml). From the repository root:

```sh
bun install --frozen-lockfile
bun run fmt:check
bun run check
bun test
bun run build
```

If the change affects published entry points or runtime compatibility, run `bun run verify:release` with Bun, Node.js, npm and Deno available. This is a local release check, not a publish command.

For an API or behavior change, discuss the shape first and include a regression test with the PR. Keep examples on supported exports, mark planned features as planned, and update the English and Russian pages together where both exist. Preserve the dependency-free runtime. Use a Conventional Commit-style PR title, for example `docs: clarify the native quickstart`.
