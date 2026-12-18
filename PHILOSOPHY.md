# The Telegram Markup Philosophy: "A Message is a Page"

> **Author**: [Naylour](https://github.com/naylour) (Telegram: [@naylour](https://t.me/naylour))  
> Fullstack Web Developer (Svelte/SvelteKit, Elysia, Hono, Bun), creator of numerous Telegram bots  
> **Status**: Architectural Manifesto & Ecosystem Roadmap

---

## 1. Genesis: Web Standards vs The Stone Age of Telegram Bots

As a fullstack web developer accustomed to the clean ergonomics of modern web tooling (SvelteKit on the frontend, Bun, Elysia, and Hono on the backend), I built dozens of production Telegram bots. Every time, I crashed into a frustrating divide between web development standards and bot tooling.

Standard community plugins (such as `grammY conversations`) are barebones, low-level primitives. Working with them without extensive experience is painful: imperative branching and scattered context turn multi-step forms into spaghetti. When messages are dynamic and stateful with many moving variables, traditional string assembly becomes a nightmare:

```ts
// The traditional, fragile approach:
const text =
    `*Order #${order.id}*\n\nCustomer: ${user.name}\nTotal: *${order.total}$*\n` +
    (order.isExpress ? '⚡ _Express delivery_\n' : '') +
    `\nItems:\n${order.items.map((it, i) => `${i + 1}. ${it.title} — ${it.price}$`).join('\n')}`;
```

Three recurring problems showed up in every project:

1. **The Escaping Trap of MarkdownV2 and HTML**: In MarkdownV2, developers must remember 18 reserved characters (`_`, `*`, `[`, `]`, `(`, `)`, `~`, `` ` ``, `>`, `#`, `+`, `-`, `=`, `|`, `{`, `}`, `.`, `!`). A single dot in a username (`John (Dev)`) or an underscore in a SKU (`SKU_123`) fails with `can't parse entities`. Switching to HTML hits the same issue: any unescaped `<`, `>`, or `&` in user input (`Tom & Jerry`, `a < b`) or an unclosed tag breaks delivery.
2. **Update Management (In-place vs New Message)**: Telegram supports message editing (`editMessageText`), but managing it manually requires tracking message IDs, catching `message is not modified` errors, and handling state race conditions. Without a consistent pattern, bots either spam the chat with new messages or accumulate boilerplate.
3. **Unscalable Layouts**: Tables, lists, and dynamic data degrade into string concatenations and `\n\n` dividers.

---

## 2. Lessons from `tg-widgets` & Market Research

To standardize recurring UI patterns, I initially wrote [`tg-widgets`](https://www.npmjs.com/package/tg-widgets) (now **deprecated**). It provided paginators, ASCII tables, and menus, but still sat on top of manual string assembly.

Looking at Python and JavaScript ecosystems showed similar trade-offs:

- **Python (`aiogram-dialog`)**: Brings GUI window concepts to FSMs, yet text rendering delegates to the **Jinja2** template engine (`Jinja("<b>{{ name }}</b>")`), returning to untyped string templates without compiler checks. `aiogram.utils.formatting` is a procedural builder that becomes verbose for multi-part screens.
- **Node.js / TypeScript (`@grammyjs/menu`, `@elumixor/react-telegram`)**: Menu plugins handle keyboards while leaving message text as raw strings. React-based wrappers pull in the React runtime (hooks, Virtual DOM diffing) just to produce server-side text.

That led to a single model:

> **All Telegram message formatting modes (HTML `parse_mode`, Telegraph, cards, and widgets) share the same abstract syntax tree (AST), much like the DOM in web development.**

---

## 3. Adapting SPA Philosophy & The JSX Paradox

From working with **SvelteKit**, the split mapped cleanly:

- **The SPA Backend/Server** is the bot runtime (database queries, authentication, business logic, FSM states).
- **The Frontend/View** is the Telegram message markup, written as reusable UI components.

### Why React Syntax Without React?

As a Svelte developer, I dislike React's re-render model, hooks rules, stale closures, and Virtual DOM. React became standard largely due to timing after AngularJS and jQuery.

For Telegram bots, **JSX $\neq$ React**. JSX is syntactic sugar for declaring abstract syntax trees (AST):

- **Zero React Runtime**: No hooks, no `useEffect`, no Virtual DOM diffing, and no extra dependencies. Components are synchronous functions.
- **Native Runtime Support**: **Bun**, **Node.js**, and **Deno** parse JSX out of the box without custom bundlers.
- **Strict Type Safety**: TypeScript checks prop contracts and element nesting in the IDE.
- **Single-pass compilation**: The AST compiles to Telegram HTML or `MessageEntity[]` in one linear pass.

---

## 4. The Conceptual Shift: "A Message is a Page"

- **A bot message is a Page.**
- Button clicks trigger `editMessageText` updates in-place by default.
- The chat stays clean and users get immediate feedback without extra messages.

---

## 5. Before and After: A Side-by-Side Comparison

```tsx
// BEFORE: Procedural string hell, manual escaping, manual table/progress formatting
const escapeHtml = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const renderOrderPageHtml = (order: Order): string => {
    // Manually calculate column widths and assemble ASCII borders:
    const rows = order.items
        .map(
            (it) =>
                `│ ${escapeHtml(it.title).padEnd(12)} │ ${String(it.qty).padStart(3)} │ ${String(it.price).padStart(6)}$ │`,
        )
        .join('\n');
    const table = `<pre><code>┌──────────────┬─────┬──────────┐\n${rows}\n└──────────────┴─────┴──────────┘</code></pre>`;

    // Manually compute progress bar characters:
    const filled = Math.round((order.progress / 100) * 10);
    const progress = `<code>[${'█'.repeat(filled)}${'░'.repeat(10 - filled)}] ${order.progress}%</code>`;

    // String concatenation with ternaries (missing escapeHtml on any field crashes the bot):
    return (
        `<b>📦 Order #${escapeHtml(order.id)}</b>\n\n` +
        `Customer: ${escapeHtml(order.user.name)}\n\n` +
        table +
        '\n\n' +
        (order.isPriority ? '<b>⚡ Express Delivery</b>\n\n' : '') +
        progress
    );
};

// AFTER: Clean, type-safe, declarative TSX using real @teleframe/view APIs
import { Native, Rich } from '@teleframe/view';

const OrderPage = ({ order }: { order: Order }) => (
    <>
        <Rich.H2>📦 Order #{order.id}</Rich.H2>
        <Rich.P>Customer: {order.user.name}</Rich.P>
        <Rich.Table bordered striped>
            <Rich.Tr>
                <Rich.Th>Item</Rich.Th>
                <Rich.Th align="center">Qty</Rich.Th>
                <Rich.Th align="right">Price</Rich.Th>
            </Rich.Tr>
            {order.items.map((it) => (
                <Rich.Tr>
                    <Rich.Td>{it.title}</Rich.Td>
                    <Rich.Td align="center">{it.qty}</Rich.Td>
                    <Rich.Td align="right">${it.price}</Rich.Td>
                </Rich.Tr>
            ))}
        </Rich.Table>
        {order.isPriority && (
            <Rich.P>
                <Rich.Bold>⚡ Express Delivery</Rich.Bold>
            </Rich.P>
        )}
        <Rich.Checkbox checked={order.packed}>Packed</Rich.Checkbox>
        <Rich.Checkbox checked={order.shipped}>Shipped</Rich.Checkbox>
    </>
);

// And for classic sendMessage with automatic UTF-16 chunking:
const chunks = Native.renderChunks(
    <>
        <Native.Bold>📦 Order #{order.id}</Native.Bold>
        <Native.Br count={2} />
        <Native.Blockquote expandable>{order.notes}</Native.Blockquote>
    </>,
);
```

---

## 6. Modular Ecosystem Architecture

1. **`@teleframe/view/native` (Production Ready)**: automated HTML escaping for `&`, `<`, `>`, direct UTF-16 `MessageEntity[]` compilation (`render`, `renderMessage`, `renderCaption`), `<Bold>`, `<Br>`, `<Blockquote expandable>`, `<Emoji>`, `<Time>`, and UTF-16-safe chunking (`renderChunks`, `renderHtmlChunks`, `splitRenderedMessage`).
2. **`@teleframe/view/rich` (Bot API 10.5 Ready)**: structured `InputRichMessage` (`blocks[]`) and Rich HTML with `Rich.<Table>`, `Rich.<Checkbox>`, `<Details>`, `<Collage>`, `<Map>`, `<ButtonRow>`, deduplicated `media[]`, and streaming `<Thinking>` drafts (`createRichDraftStream`, `renderFinal`).
3. **`@teleframe/view/keyboards` (Planned)**: grid-first declarative Inline & Reply keyboards with typed `callback_data` and diff-aware updates.
4. **`@teleframe/view/widgets` (Planned)**: interactive Bot API 10.4 HTML Widgets (`<= 4096B deflate`) with theme-aware `--tg-theme-*` primitives.

---

## 7. Advantages and Platform Considerations

### Advantages

- **Escaping by default**: Automated sanitization prevents entity parsing failures.
- **Reusable components**: UI components and screens stay isolated and typed.
- **Linear serialization**: Single-pass rendering in Bun without virtual DOM overhead.

### Platform Considerations & Testing Insights

- **Character Limits & Chunking**: Classic Telegram messages enforce a 4,096 UTF-16 code unit limit (1,024 for media captions). Use `renderChunks()` / `splitRenderedMessage()` to split long native messages cleanly, or move structured reports to `@teleframe/view/rich` (up to `32,768` UTF-8 bytes and `500` blocks).
- **Rate Limits**: Telegram recommends updating messages at most once per second to avoid `429 Too Many Requests`. Use `isSameMessage()` / `isSameRichMessage()` and `createRichDraftStream({ minIntervalMs: 700 })` to throttle and deduplicate edits.
- **Native Rich Tables vs Monospace**:
    - With Bot API 10.5 **Rich Messages**, `Rich.<Table>` renders native structured tables cleanly across desktop, web, and mobile clients.
    - When targeting classic `sendMessage` with `<pre><code>` ASCII formatting, Android monospace metrics can shift wide columns — prefer compact 2–3 column layouts or short bullet lines for mobile-first native views.

---

## License

MIT © [Naylour](https://github.com/naylour) (Telegram: [@naylour](https://t.me/naylour))
