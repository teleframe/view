# Telegram Rich Messages Validation Spec (Bot API 10.5)

`@teleframe/view/rich` enforces Telegram Bot API Rich Messages constraints locally before any network request.

---

## 1. Error Hierarchy

All errors extend `TeleframeError` (from `@core`):

- `RichLimitError` (`code: 'LIMIT:<TYPE>'`) — Payload exceeds `utf8_bytes`, `blocks`, `nesting`, `media`, or `table_columns`. Exposes `limitType`, `actual`, and `limit`.
- `RichValidationError` (`code: 'VALIDATION'`) — Invalid tag nesting, `Thinking` outside `{ draft: true }`, `RawHtml` in `blocks` mode, invalid button props, out-of-range map coordinates/zoom, or `fileId` media in `renderToString()`.
- `TelegramSecurityError` — Unsafe URL scheme in `<Link>` or media `url` (or `RichValidationError` for disallowed media schemes).

---

## 2. Hard Limits

| Limit                 | Constant                 | Value                                             | `limitType`     |
| :-------------------- | :----------------------- | :------------------------------------------------ | :-------------- |
| Max UTF-8 payload     | `MAX_RICH_UTF8_BYTES`    | `32,768` bytes                                    | `utf8_bytes`    |
| Max blocks            | `MAX_RICH_BLOCKS`        | `500` blocks                                      | `blocks`        |
| Max nesting depth     | `MAX_RICH_NESTING_DEPTH` | `16` levels (root = 0)                            | `nesting`       |
| Max media attachments | `MAX_RICH_MEDIA`         | `50` items (`url` + unique `(mediaType, fileId)`) | `media`         |
| Max table columns     | `MAX_TABLE_COLUMNS`      | `20` columns (including `colspan` and `rowspan`)  | `table_columns` |

---

## 3. Structural & Security Rules

- **Drafts (`<Thinking>`)**: Allowed only at top level when `{ draft: true }` is passed; nested `<Thinking>` is forbidden.
- **Raw HTML (`<RawHtml>`)**: Allowed in `renderHtml()` and `renderToString()` (counted toward `32,768` UTF-8 bytes); rejected in `render()` (`blocks` mode).
- **URLs**: `<Link>` permits `http:`, `https:`, `tg:`, `mailto:`, `tel:`, and `#anchor` fragments; `javascript:`, `data:`, `vbscript:`, and `attach://` are rejected. Media `url` accepts `http:` and `https:` only.
- **Buttons (`<ButtonRow>` / `<Button>`)**: `1..8` buttons per row; `callback_data` (`1..64` UTF-8 bytes); `https://` for `login_url`/`web_app`; `http(s)://` or `tg://` for `url`; `copy_text` (`1..256` chars); `style="link"` allowed only on `callback_data`; button content restricted to plain text, `<Emoji>`, and `<Time>`.
- **Maps (`<Map>`)**: `lat` in `-90..90`, `long` in `-180..180`, `zoom` in `0..24`, `width`/`height` in `0..10000` with `width + height <= 10000` and aspect ratio `<= 20`.
