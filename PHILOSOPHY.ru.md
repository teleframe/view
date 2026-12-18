# Философия Telegram Markup: «Каждое сообщение — это страница»

> **Автор**: [Naylour](https://github.com/naylour) (Telegram: [@naylour](https://t.me/naylour))  
> Фулстек веб-разработчик (Svelte/SvelteKit, Elysia, Hono, Bun), автор десятков Telegram-ботов  
> **Статус**: Архитектурный манифест и дорожная карта экосистемы

---

## 1. Предыстория: опыт веб-разработки и боль ботов

Как фулстек веб-разработчик, привыкший к чистоте и типобезопасности современного стека (SvelteKit на фронтенде, Bun, Elysia и Hono на бэкенде), я написал множество Telegram-ботов. И каждый раз я натыкался на непреодолимую пропасть между стандартами веба и разработкой ботов.

Стандартные инструменты сообщества (например, `grammY conversations`) — это предельно «голый» низкоуровневый плагин. С ним тяжело работать: императивные шаги и потеря контекста превращают многошаговые формы в спагетти. А когда сообщение динамическое и в нём должно меняться множество параметров, традиционная склейка строк превращалась в кошмар:

```ts
// Традиционный хрупкий подход:
const text =
    `*Заказ #${order.id}*\n\nКлиент: ${user.name}\nСумма: *${order.total}₽*\n` +
    (order.isExpress ? '⚡ _Срочная доставка_\n' : '') +
    `\nТовары:\n${order.items.map((it, i) => `${i + 1}. ${it.title} — ${it.price}₽`).join('\n')}`;
```

Три проблемы повторялись в каждом проекте:

1. **Ошибки экранирования в MarkdownV2 и HTML**: в MarkdownV2 приходится помнить про 18 служебных символов (`_`, `*`, `[`, `]`, `(`, `)`, `~`, `` ` ``, `>`, `#`, `+`, `-`, `=`, `|`, `{`, `}`, `.`, `!`). Точка в имени (`John (Dev)`) или подчёркивание в артикуле (`SKU_123`) приводят к `can't parse entities`. В HTML-режиме та же проблема: любой неэкранированный `<`, `>` или `&` в пользовательском вводе (`Tom & Jerry`, `a < b`) или незакрытый тег ломает отправку.
2. **Управление обновлениями (In-place vs New Message)**: Telegram позволяет редактировать сообщения (`editMessageText`), но вручную приходится отслеживать `message_id`, ловить `message is not modified` и обрабатывать гонки состояний. Без единой схемы боты либо спамят чат новыми сообщениями, либо обрастают однотипным кодом.
3. **Плохая масштабируемость**: таблицы, списки и динамические блоки превращаются в конкатенации и `\n\n`.

---

## 2. Опыт `tg-widgets` и обзор существующих решений

Для типовых интерфейсов я сначала написал библиотеку [`tg-widgets`](https://www.npmjs.com/package/tg-widgets) (сейчас **deprecated**). Она давала пагинацию, псевдографические таблицы и меню, но всё равно строилась поверх ручной склейки строк.

В других экосистемах встречались похожие ограничения:

- **Python (`aiogram-dialog`)**: окна поверх FSM, но вывод текста завязан на **Jinja2** (`Jinja("<b>{{ name }}</b>")`) — нетипизированные строковые шаблоны без проверки пропсов компилятором. Модуль `aiogram.utils.formatting` представляет собой процедурный builder, на котором тяжело собирать составные экраны.
- **Node.js / TypeScript (`@grammyjs/menu`, `@elumixor/react-telegram`)**: плагины меню работают с кнопками, оставляя текст строкой. Обёртки на React тянут за собой рантайм React с Virtual DOM и хуками ради серверного вывода строк.

Отсюда появилась общая модель:

> **Все форматы сообщений в Telegram (HTML `parse_mode`, Telegraph, карточки и виджеты) сводятся к единому абстрактному дереву документов (AST), как DOM в веб-разработке.**

---

## 3. Перенос модели SPA и парадокс JSX

Из опыта со **SvelteKit** модель разделилась на два слоя:

- **Бэкенд/Сервер** — код бота (запросы к БД, авторизация, бизнес-логика, FSM-состояния).
- **View** — разметка Telegram-сообщения, описанная через типизированные компоненты.

### Почему синтаксис React без самого React?

Как разработчик на Svelte, я не люблю React с его перерендерами, правилами хуков, замыканиями и Virtual DOM. Стандартом он стал во многом из-за времени выхода после AngularJS.

Для ботов **JSX $\neq$ React**. JSX здесь выступает как синтаксический сахар для описания деревьев данных (AST):

- **Без рантайма React**: никаких хуков, `useEffect` и Virtual DOM. Компоненты — синхронные функции.
- **Нативная поддержка**: **Bun**, **Node.js** и **Deno** парсят JSX из коробки без сборщиков.
- **Строгая типизация**: TypeScript проверяет пропсы и структуру дерева в IDE.
- **Линейный рендер**: дерево сериализуется в Telegram HTML или `MessageEntity[]` за один проход.

---

## 4. Концепция: «Каждое сообщение — это страница»

- **Сообщение в боте — это страница (Page).**
- По умолчанию нажатия на кнопки вызывают `editMessageText`, обновляя текущий экран на месте.
- Чат остаётся чистым, а пользователь получает быстрый отклик без лишних сообщений.

---

## 5. До и После: наглядное сравнение

```tsx
// БЫЛО: процедурный ад, ручное экранирование каждого поля, ручная верстка таблиц
const escapeHtml = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const renderOrderPageHtml = (order: Order): string => {
    // Вручную вычисляем отступы колонок и рисуем границы псевдографики:
    const rows = order.items
        .map(
            (it) =>
                `│ ${escapeHtml(it.title).padEnd(12)} │ ${String(it.qty).padStart(3)} │ ${String(it.price).padStart(6)}₽ │`,
        )
        .join('\n');
    const table = `<pre><code>┌──────────────┬─────┬──────────┐\n${rows}\n└──────────────┴─────┴──────────┘</code></pre>`;

    // Вручную считаем символы прогресс-бара:
    const filled = Math.round((order.progress / 100) * 10);
    const progress = `<code>[${'█'.repeat(filled)}${'░'.repeat(10 - filled)}] ${order.progress}%</code>`;

    // Склейка с тернарниками (забытый escapeHtml на любом поле роняет бота):
    return (
        `<b>📦 Заказ #${escapeHtml(order.id)}</b>\n\n` +
        `Клиент: ${escapeHtml(order.user.name)}\n\n` +
        table +
        '\n\n' +
        (order.isPriority ? '<b>⚡ Экспресс-доставка</b>\n\n' : '') +
        progress
    );
};

// СТАЛО: чистый, типобезопасный TSX на актуальном API @teleframe/view
import { Native, Rich } from '@teleframe/view';

const OrderPage = ({ order }: { order: Order }) => (
    <>
        <Rich.H2>📦 Заказ #{order.id}</Rich.H2>
        <Rich.P>Клиент: {order.user.name}</Rich.P>
        <Rich.Table bordered striped>
            <Rich.Tr>
                <Rich.Th>Товар</Rich.Th>
                <Rich.Th align="center">Кол-во</Rich.Th>
                <Rich.Th align="right">Цена</Rich.Th>
            </Rich.Tr>
            {order.items.map((it) => (
                <Rich.Tr>
                    <Rich.Td>{it.title}</Rich.Td>
                    <Rich.Td align="center">{it.qty}</Rich.Td>
                    <Rich.Td align="right">{it.price}₽</Rich.Td>
                </Rich.Tr>
            ))}
        </Rich.Table>
        {order.isPriority && (
            <Rich.P>
                <Rich.Bold>⚡ Экспресс-доставка</Rich.Bold>
            </Rich.P>
        )}
        <Rich.Checkbox checked={order.packed}>Собран</Rich.Checkbox>
        <Rich.Checkbox checked={order.shipped}>Отправлен</Rich.Checkbox>
    </>
);

// А для классического sendMessage с безопасной нарезкой по UTF-16:
const chunks = Native.renderChunks(
    <>
        <Native.Bold>📦 Заказ #{order.id}</Native.Bold>
        <Native.Br count={2} />
        <Native.Blockquote expandable>{order.notes}</Native.Blockquote>
    </>,
);
```

---

## 6. Модульная архитектура экосистемы

1. **`@teleframe/view/native` (Production Ready)**: автоэкранирование `&`, `<`, `>`, прямая компиляция в UTF-16 `MessageEntity[]` (`render`, `renderMessage`, `renderCaption`), `<Bold>`, `<Br>`, `<Blockquote expandable>`, `<Emoji>`, `<Time>` и безопасный UTF-16 чанкинг (`renderChunks`, `renderHtmlChunks`, `splitRenderedMessage`).
2. **`@teleframe/view/rich` (Bot API 10.5 Ready)**: структурированный `InputRichMessage` (`blocks[]`) и Rich HTML с `Rich.<Table>`, `Rich.<Checkbox>`, `<Details>`, `<Collage>`, `<Map>`, `<ButtonRow>`, дедупликацией `media[]` и потоковыми черновиками `<Thinking>` (`createRichDraftStream`, `renderFinal`).
3. **`@teleframe/view/keyboards` (В планах)**: сеточные декларативные Inline и Reply клавиатуры с типизированным `callback_data` и diff-обновлениями.
4. **`@teleframe/view/widgets` (В планах)**: интерактивные HTML-виджеты Bot API 10.4 (`<= 4096B deflate`) с UI-китом на `--tg-theme-*`.

---

## 7. Преимущества и специфика платформы Telegram

### Преимущества

- **Автоматическое экранирование**: исключает ошибки парсинга сущностей Telegram.
- **Переиспользуемые компоненты**: UI-компоненты и экраны остаются изолированными и типизированными.
- **Линейная сериализация**: однопроходный рендер в Bun без Virtual DOM.

### Ограничения платформы и опыт тестирования

- **Лимит символов и чанкинг**: классические сообщения Telegram ограничены 4 096 UTF-16 code units (1 024 для медиа-подписей). Используйте `renderChunks()` / `splitRenderedMessage()` для безопасного разбиения или переходите на `@teleframe/view/rich` (до `32 768` байт UTF-8 и `500` блоков).
- **Частота редактирования**: обновление не чаще 1 раза в секунду, чтобы не получать `429 Too Many Requests`. Используйте `isSameMessage()` / `isSameRichMessage()` и `createRichDraftStream({ minIntervalMs: 700 })` для троттлинга и дедупликации обновлений.
- **Нативные Rich-таблицы против моноширинного текста**:
    - В **Rich Messages** (Bot API 10.5) `Rich.<Table>` отображает полноценные таблицы одинаково аккуратно на desktop, web и mobile.
    - В классическом `sendMessage` с псевдографикой внутри `<pre><code>` системный моноширинный шрифт Android может сбивать широкие колонки — для мобильных экранов лучше использовать компактные таблицы на 2–3 колонки или списки строк.

---

## Лицензия

MIT © [Naylour](https://github.com/naylour) (Telegram: [@naylour](https://t.me/naylour))
