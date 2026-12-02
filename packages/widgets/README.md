# `@teleframe/view/widgets` (Planned)

🌐 **English** | [Русский](./README.ru.md)

Declarative JSX/TSX compiler and UI kit for **Telegram Bot API 10.4 Interactive HTML Widgets** (mini-interfaces embedded directly inside Telegram message bubbles), with zero external runtime dependencies.

> [!NOTE]
> This module is planned on the [Roadmap](../../ROADMAP.md) as the next step after `@teleframe/view/rich` and `@teleframe/view/keyboards`, migrating and evolving the architecture from `@ipsadt/tg-widgets`.

---

## Why `@teleframe/view/widgets`?

Telegram HTML Widgets run inside a strict **QuickJS Profile 1** sandbox: external webfonts, CDN scripts, and remote assets are blocked, and every rendered widget must fit within **4096 bytes after `deflate` level 9 compression**.

Writing widget HTML, CSS, and client JS by hand quickly leads to:

- Exceeding the 4096-byte deflate limit once styles and handlers grow.
- Broken `--tg-theme-*` light/dark theme adaptation across iOS, Android, and Desktop.
- Fragile string interpolation between server state (`chat_data`) and client DOM updates (`widget_query`).

`@teleframe/view/widgets` compiles typed TSX templates into self-contained, minified HTML payloads and checks the compressed byte size before calling Telegram.

---

## Planned Features & Examples

### 1. Three Screen Paradigms

| Paradigm                | Builder                     | Queries (`allow_queries`) | State Storage      | Use Cases                                    |
| :---------------------- | :-------------------------- | :------------------------ | :----------------- | :------------------------------------------- |
| **Static**              | `defineStaticWidgetScreen`  | `false`                   | None (0 bytes)     | Receipts, alert banners, status cards        |
| **Client-Interactive**  | `defineClientWidgetScreen`  | `false`                   | None (0 bytes)     | Accordions, tabs, local calculators, haptics |
| **Dynamic Interactive** | `defineDynamicWidgetScreen` | `true`                    | Persisted & synced | Counters, polls, carts, multi-step forms     |

### 2. Declarative TSX + Type-Safe `<Script>` Hydration

Write UI in TSX with inline CSS and attach typed client handlers via `<Script>`:

```tsx
/** @jsxImportSource @teleframe/view/widgets */
import {
    Button,
    Card,
    defineDynamicWidgetScreen,
    Script,
    WidgetLayout,
} from '@teleframe/view/widgets';

interface CounterProps {
    count: number;
}

const counterClientScript = ({ count }: CounterProps): void => {
    const W = window.TelegramWidget;
    const btn = document.getElementById('btn-increment');
    const val = document.getElementById('count-val');

    btn?.addEventListener('click', () => {
        W?.HapticFeedback?.impactOccurred?.('light');
        W?.request('increment').then((res) => {
            if (res?.result && val) {
                const data = JSON.parse(res.result);
                val.textContent = String(data.count);
            }
        });
    });
};

const CounterBubble = ({ count }: CounterProps) => (
    <WidgetLayout>
        <Card>
            <div style={{ fontSize: 16, fontWeight: 600 }}>Interactive Counter</div>
            <div>
                Current Count: <strong id="count-val">{count}</strong>
            </div>
            <Button id="btn-increment" variant="primary">
                Increment +1
            </Button>
        </Card>
        <Script fn={counterClientScript} args={[{ count }]} />
    </WidgetLayout>
);

export const counterScreen = defineDynamicWidgetScreen({
    id: 'counter',
    component: CounterBubble,
    initialState: (props: CounterProps) => ({ count: props.count }),
    actions: {
        increment: async (ctx) => {
            const nextState = { count: ctx.state.count + 1 };
            await ctx.setState(nextState);
            return nextState;
        },
    },
});
```

### 3. Native Telegram Theme UI Kit (22+ Primitives)

All primitives inherit `--tg-theme-bg-color`, `--tg-theme-secondary-bg-color`, `--tg-theme-text-color`, `--tg-theme-hint-color`, `--tg-theme-link-color`, `--tg-theme-button-color`, `--tg-theme-button-text-color`, and `--tg-theme-destructive-text-color`:

- **Layout & Containers:** `<WidgetLayout>`, `<Card>`, `<Section>`, `<Banner>`, `<List>`, `<ListItem>`, `<Divider>`
- **Controls:** `<Button>`, `<Checkbox>`, `<Radio>`, `<RadioGroup>`, `<Switch>`, `<Stepper>`, `<SegmentedControl>`
- **Feedback & Data:** `<Alert>`, `<Badge>`, `<ProgressBar>`, `<Accordion>`, `<Table>`, `<Avatar>`, `<Skeleton>`, `<Typography>`
- **Vectors & Hydration:** Inline `<svg>` / `<LucideIcon>` (only referenced glyphs are embedded), `<Script>`

### 4. Zero-Dependency Minifier & 4096-Byte Deflate Inspector

- **HTML/CSS/JS minification:** Collapses whitespace, strips comments, shortens boolean attributes and hex colors (`#ffffff` → `#fff`), drops unused CSS rules (`purgeUnusedCss`), and hoists repeated inline styles into atomic classes (`hoistRepeatedStyles`).
- **Pre-flight size check:** `inspectWidgetSize()` measures raw UTF-8 bytes and `deflate level 9` bytes against Telegram's `4096`-byte limit before sending.
- **Codec key compression:** Minifies state keys in `chat_data` and `answerWidgetQuery` payloads in production mode.

### 5. Bot Integration (`ctx.widgets`)

First-class adapter support (starting with grammY, plus framework-agnostic static/AOT HTML rendering):

- `ctx.widgets.send(screenId, options)` and `ctx.widgets.reply(screenId, options)`
- `ctx.widgets.render(screenId, props)` and `ctx.widgets.inspect(screenId, props)`
- `ctx.widgets.update(messageId, screenId, options)`
