# `@teleframe/view/keyboards` (Planned)

🌐 **English** | [Русский](./README.ru.md)

Declarative JSX/TSX and zero-JSX keyboard engine for Telegram **Inline Keyboards** (`InlineKeyboardMarkup`) and **Reply Keyboards** (`ReplyKeyboardMarkup`, `ReplyKeyboardRemove`, `ForceReply`), with zero external runtime dependencies.

> [!NOTE]
> This module is next on the [Roadmap](../../ROADMAP.md) after `@teleframe/view/rich`.

---

## Why `@teleframe/view/keyboards`?

Existing Telegram keyboard libraries are imperative builders (`keyboard.text(...).row().text(...)`). Once a bot grows beyond a few static buttons, imperative builders lead to:

- Manual `.row()` tracking and brittle conditional `if` branches.
- Untyped `callback_data` strings (`"page:2:filter:active"`) that silently exceed Telegram's **64-byte UTF-8 limit** (`BUTTON_DATA_INVALID`).
- Duplicate `editMessageReplyMarkup` API calls that throw `400 Bad Request: message is not modified`.

`@teleframe/view/keyboards` treats keyboards as declarative UI trees with local pre-flight validation.

---

## Planned Features & Differentiators

### 1. Both Inline and Reply Keyboards in One Model

- **Inline Keyboards (`<InlineKeyboard>`):** `url`, `callback_data`, `web_app`, `login_url`, `switch_inline_query`, `switch_inline_query_current_chat`, `switch_inline_query_chosen_chat`, `copy_text`, `pay`, plus Bot API button `style` (`primary`, `success`, `danger`) and `icon_custom_emoji_id`.
- **Reply Keyboards (`<ReplyKeyboard>`):** `resize`, `oneTime`, `persistent`, `selective`, `placeholder`, `<ContactButton>`, `<LocationButton>`, `<PollButton>`, `<UserRequestButton>`, `<ChatRequestButton>`, `<WebAppButton>`, `<ReplyRemove />`, `<ForceReply />`.

### 2. Grid-First `<InlineKeyboard>` Layout & `<Button span={n}>`

`<InlineKeyboard>` is a responsive grid by default—no extra `<Grid>` wrapper needed. Pass `columns` or `maxCharsPerRow` directly to `<InlineKeyboard>`, and use `span` on `<Button>` to stretch primary actions:

```tsx
/** @jsxImportSource @teleframe/view/keyboards */
import { Button, InlineKeyboard, renderInline } from '@teleframe/view/keyboards';

const markup = renderInline(
    <InlineKeyboard columns={3} maxCharsPerRow={28}>
        <Button span={3} style="primary" data="confirm">
            Confirm Order
        </Button>
        <Button data="edit:qty">Quantity</Button>
        <Button data="edit:addr">Address</Button>
        <Button style="danger" data="cancel">
            Cancel
        </Button>
    </InlineKeyboard>,
);
```

- Automatically wraps rows by `columns` or `maxCharsPerRow` (for localization/i18n where translated labels vary in length).
- Supports `span={n}` on `<Button>` to stretch across multiple columns or full rows (and `<Row>` when explicit manual breaks are desired).

### 3. Type-Safe Callback Contracts (`defineCallback`)

Define typed callback payloads once and get both **build-time TypeScript types** and **pre-flight 64-byte UTF-8 verification**:

```tsx
const SetPage = defineCallback<{ page: number; sort: 'asc' | 'desc' }>('pg');

// Generates compact payload + validates <= 64 UTF-8 bytes locally
<Button callback={SetPage({ page: 2, sort: 'asc' })}>Next Page</Button>;

// In your bot handler:
const parsed = SetPage.parse(ctx.callbackQuery.data); // { page: 2, sort: 'asc' } | null
```

### 4. Stateful Controls & Diff-Aware Patching

Built-in declarative primitives for common bot UIs:

- `<Toggle checked={isMuted} on="🔔 Unmute" off="🔕 Mute" ... />`
- `<RadioGroup value={lang} options={[...]} columns={2} />`
- `<CheckboxGroup values={selectedFilters} options={[...]} />`
- `<Paginator page={page} totalPages={total} onPage={SetPage} />`
- **`diffReplyMarkup(prev, next)`:** Compares rendered `InlineKeyboardMarkup` objects locally and skips redundant `editMessageReplyMarkup` calls when nothing changed.

### 5. Pre-flight Bot API Validation

Catches invalid payloads locally before calling Telegram:

- Max **100** inline buttons per keyboard, max **8** buttons per row.
- Strict **64-byte UTF-8** limit on `callback_data` and **256-char** limit on `copy_text`.
- URL scheme whitelist (`http:`, `https:`, `tg:`) and HTTPS enforcement for `web_app`.
- Non-empty button labels and valid `request_id` integers for Reply request buttons.
