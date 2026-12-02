# `@teleframe/view/widgets` (В планах)

[English](./README.md) | 🌐 **Русский**

Декларативный JSX/TSX-компилятор и набор UI-компонентов для **интерактивных HTML-виджетов Telegram Bot API 10.4** (мини-интерфейсы прямо внутри пузыря сообщения) без внешних runtime-зависимостей.

> [!NOTE]
> Модуль запланирован в [ROADMAP.ru.md](../../ROADMAP.ru.md) после `@teleframe/view/rich` и `@teleframe/view/keyboards` на базе архитектуры `@ipsadt/tg-widgets`.

---

## Зачем `@teleframe/view/widgets`?

HTML-виджеты в Telegram работают внутри песочницы **QuickJS Profile 1**: внешние веб-шрифты, CDN-скрипты и удалённые ресурсы заблокированы, а итоговый HTML должен укладываться в **4096 байт после сжатия `deflate` уровня 9**.

Если собирать HTML, CSS и клиентский JS вручную в строках, возникают типовые проблемы:

- Превышение лимита в 4096 байт при росте разметки и стилей.
- Поломка светлой и тёмной темы без системных CSS-переменных `--tg-theme-*`.
- Хрупкая склейка серверного состояния (`chat_data`) и клиентского DOM (`widget_query`).

`@teleframe/view/widgets` компилирует типизированный TSX в компактный самодостаточный HTML и проверяет сжатый размер до отправки в Telegram.

---

## Планируемые возможности и примеры

### 1. Три режима экранов

| Режим                   | Конструктор                 | Запросы (`allow_queries`) | Хранение состояния             | Сценарии                                                   |
| :---------------------- | :-------------------------- | :------------------------ | :----------------------------- | :--------------------------------------------------------- |
| **Static**              | `defineStaticWidgetScreen`  | `false`                   | Нет (0 байт)                   | Чеки, алерты, карточки статуса                             |
| **Client-Interactive**  | `defineClientWidgetScreen`  | `false`                   | Нет (0 байт)                   | Аккордеоны, вкладки, локальные калькуляторы, haptic-отклик |
| **Dynamic Interactive** | `defineDynamicWidgetScreen` | `true`                    | Сохраняется и синхронизируется | Счётчики, опросы, корзины, пошаговые формы                 |

### 2. Декларативный TSX и типизированная гидратация через `<Script>`

Разметка описывается в TSX, а клиентская логика подключается через `<Script>`:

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
            <div style={{ fontSize: 16, fontWeight: 600 }}>Интерактивный счётчик</div>
            <div>
                Текущее значение: <strong id="count-val">{count}</strong>
            </div>
            <Button id="btn-increment" variant="primary">
                Увеличить +1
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

### 3. Нативный UI-кит на переменных темы Telegram (22+ компонента)

Все компоненты используют переменные `--tg-theme-bg-color`, `--tg-theme-secondary-bg-color`, `--tg-theme-text-color`, `--tg-theme-hint-color`, `--tg-theme-link-color`, `--tg-theme-button-color`, `--tg-theme-button-text-color` и `--tg-theme-destructive-text-color`:

- **Контейнеры и сетка:** `<WidgetLayout>`, `<Card>`, `<Section>`, `<Banner>`, `<List>`, `<ListItem>`, `<Divider>`
- **Элементы управления:** `<Button>`, `<Checkbox>`, `<Radio>`, `<RadioGroup>`, `<Switch>`, `<Stepper>`, `<SegmentedControl>`
- **Индикация и данные:** `<Alert>`, `<Badge>`, `<ProgressBar>`, `<Accordion>`, `<Table>`, `<Avatar>`, `<Skeleton>`, `<Typography>`
- **Векторная графика и скрипты:** инлайн-SVG / `<LucideIcon>` (встраиваются только реально используемые иконки), `<Script>`

### 4. Минификатор без зависимостей и контроль 4096 байт

- **Пайплайн сжатия HTML/CSS/JS:** удаление пробелов и комментариев, сокращение булевых атрибутов и hex-цветов (`#ffffff` → `#fff`), очистка неиспользуемых CSS-правил (`purgeUnusedCss`) и вынос повторяющихся inline-стилей в атомарные классы (`hoistRepeatedStyles`).
- **Проверка размера до отправки:** `inspectWidgetSize()` считает исходный размер в UTF-8 и сжатый размер (`deflate` уровня 9) относительно лимита `4096` байт.
- **Сжатие ключей кодеком:** в production-режиме ключи состояния в `chat_data` и ответах `answerWidgetQuery` автоматически укорачиваются.

### 5. Интеграция с ботом (`ctx.widgets`)

Поддержка адаптеров для фреймворков (в первую очередь grammY) и автономного AOT-рендеринга HTML:

- `ctx.widgets.send(screenId, options)` и `ctx.widgets.reply(screenId, options)`
- `ctx.widgets.render(screenId, props)` и `ctx.widgets.inspect(screenId, props)`
- `ctx.widgets.update(messageId, screenId, options)`
