# Teleframe View — Rich Engine (`@teleframe/view/rich`)

🌐 [English](./README.md) | **Русский**

[![npm version](https://img.shields.io/npm/v/@teleframe/view.svg)](https://www.npmjs.com/package/@teleframe/view)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Bun](https://img.shields.io/badge/Bun-1.4+-black.svg)](https://bun.sh)
[![Tests](https://img.shields.io/badge/Tests-Passing-brightgreen.svg)](https://github.com/teleframe/view)

> Декларативный JSX/TSX и функциональный компилятор разметки без JSX для **Telegram Bot API Rich Messages** (`sendRichMessage`, `sendRichMessageDraft`, `InputRichMessage`), ориентированный на Bot API 10.5 и не имеющий внешних runtime-зависимостей.

---

## Содержание

- [Зачем нужен Rich Messages движок?](#зачем-нужен-rich-messages-движок)
- [Установка и способы интеграции](#установка-и-способы-интеграции)
    - [Вариант 1: Отдельный Telegram-бот (рекомендуется)](#вариант-1-отдельный-telegram-бот-рекомендуется)
    - [Вариант 2: Монорепозиторий / мультипроект](#вариант-2-монорепозиторий--мультипроект)
    - [Вариант 3: Смешанные файлы (pragma на файл)](#вариант-3-смешанные-файлы-pragma-на-файл)
    - [Вариант 4: Функциональный API без JSX (обычный TS/JS)](#вариант-4-функциональный-api-без-jsx-обычный-tsjs)
    - [Вариант 5: Проекты на Deno (`deno.json`)](#вариант-5-проекты-на-deno-denojson)
    - [Смешивание строчных хелперов внутри JSX](#смешивание-строчных-хелперов-внутри-jsx)
- [Сценарии использования](#сценарии-использования)
    - [1. Операционный отчёт с таблицами, раскрывающимся блоком и кнопками](#1-операционный-отчёт-с-таблицами-раскрывающимся-блоком-и-кнопками)
    - [2. Потоковый AI-черновик с `<Thinking>`](#2-потоковый-ai-черновик-с-thinking)
    - [3. Медиа-коллажи, документы и карты](#3-медиа-коллажи-документы-и-карты)
- [Справочник компонентов и функций](#справочник-компонентов-и-функций)
    - [Теги Telegram `tg-*`, intrinsic-алиасы в JSX и компоненты](#теги-telegram-tg--intrinsic-алиасы-в-jsx-и-компоненты)
- [Лимиты и pre-flight валидация](#лимиты-и-pre-flight-валидация)
- [Модель безопасности и белый список URL-схем](#модель-безопасности-и-белый-список-url-схем)
- [Границы пакета и архитектура](#границы-пакета-и-архитектура)
- [Примеры интеграции с фреймворками](#примеры-интеграции-с-фреймворками)
    - [Использование с нативным `fetch`](#использование-с-нативным-fetch)
    - [Использование с grammY](#использование-с-grammy)
    - [Использование с Telegraf](#использование-с-telegraf)
- [Матрица совместимости с Bot API 10.5](#матрица-совместимости-с-bot-api-105)
- [Документация](#документация)
- [Лицензия](#лицензия)

---

## Зачем нужен Rich Messages движок?

Telegram Rich Messages добавляют структурированные макеты — заголовки, таблицы с `colspan`/`rowspan`, раскрывающиеся блоки `<details>`, LaTeX-формулы, медиа-коллажи, карты, ряды inline-кнопок и потоковые черновики `<tg-thinking>` — вместе со строгими ограничениями на payload и вложенность:

- **Отклонения по лимитам и размеру payload**: Telegram ограничивает сообщение `32 768` байтами UTF-8, `500` блоками, `16` уровнями вложенности, `50` медиа-вложениями и `20` колонками таблицы. Превышение любого из этих лимитов приводит к `400 Bad Request`.
- **Сложные правила вложенности**: `<Checkbox>` нельзя помещать внутрь `<Ul>`/`<Ol>`, `<Thinking>` допустим только на верхнем уровне черновиков, а ряды `<Button>` имеют строгие ограничения на поля и длину по каждому типу кнопки.
- **Дедупликация `fileId` медиа**: в режиме Rich HTML повторяющиеся вложения с `fileId` должны быть дедуплицированы в массив `media[]` со ссылками вида `tg://<type>?id=<index>`.

`@teleframe/view/rich` компилирует дерево в один проход через **Rich IR**:

1. **Два формата вывода из одного дерева (специализированный `emitMode`):**
    - `render(tree, options?)` -> `InputRichMessage` (`blocks[]`) для прямой отправки JSON в Bot API без парсинга HTML на стороне Telegram. Внутри передаёт `emitMode: 'blocks'` в `buildRichIR()`, пропуская сериализацию HTML-строк.
    - `renderHtml(tree, options?)` -> `{ html, media?, is_rtl?, skip_entity_detection? }` с автоматической дедупликацией `fileId` (`tg://<type>?id=<index>`). Внутри передаёт `emitMode: 'html'`.
    - `renderToString(tree, options?)` -> строка HTML (выбрасывает `RichValidationError` при наличии вложений с `fileId`).
2. **Три стиля описания:** JSX-компоненты (`<H1>`, `<Button>`), типизированные строчные intrinsic-теги (`<h1>`, `<tg-button>`, `<button>`) или функции без JSX (`h1()`, `button()`).
3. **Локальная pre-flight валидация:** отлавливает запрещённую вложенность, ошибки `draft`, небезопасные URL, ограничения кнопок/карт и превышение лимитов до отправки запроса.

---

## Установка и способы интеграции

```bash
# Установка @teleframe/view:
bun add @teleframe/view
# или:
npm install @teleframe/view

# В Deno:
deno add npm:@teleframe/view
# или через JSR:
deno add jsr:@teleframe/view
```

### Вариант 1: Отдельный Telegram-бот (рекомендуется)

Используйте **универсальный JSX-рантайм** (`"jsxImportSource": "@teleframe/view"`), чтобы писать Native и Rich JSX без pragma в каждом файле — либо укажите `"jsxImportSource": "@teleframe/view/rich"` для строгой типизации только Rich-тегов:

```json
{
    "compilerOptions": {
        "target": "ESNext",
        "module": "ESNext",
        "moduleResolution": "bundler",
        "jsx": "react-jsx",
        "jsxImportSource": "@teleframe/view"
    }
}
```

Использование в любом `.tsx`-файле:

```tsx
import { Bold, H1, P, render } from '@teleframe/view/rich';

const payload = render(
    <>
        <H1>Статус</H1>
        <P>
            Все системы <Bold>работают штатно</Bold>.
        </P>
    </>,
);
```

### Вариант 2: Монорепозиторий / мультипроект

Если в одном репозитории находятся веб-фронтенд (React/Next.js/Solid) и бэкенд Telegram-бота, оставьте корневой `tsconfig.json` для фронтенда и настройте `apps/bot/tsconfig.json`:

```json
{
    "extends": "../../tsconfig.json",
    "compilerOptions": {
        "jsx": "react-jsx",
        "jsxImportSource": "@teleframe/view/rich"
    },
    "include": ["src/**/*"]
}
```

### Вариант 3: Смешанные файлы (pragma на файл)

В существующем проекте, где `tsconfig.json` настроен иначе (или указывает на `@teleframe/view` для `native`), добавьте pragma в начало файлов с Rich-шаблонами:

```tsx
/** @jsxImportSource @teleframe/view/rich */
import { H1, P, render } from '@teleframe/view/rich';

export const welcome = (name: string) =>
    render(
        <>
            <H1>Добро пожаловать</H1>
            <P>Привет, {name}!</P>
        </>,
    );
```

### Вариант 4: Функциональный API без JSX (обычный TS/JS)

Без настройки JSX, без `.tsx`-файлов и без правок `tsconfig.json`. Каждый компонент экспортирован как функция в нижнем регистре:

```ts
import { bold, button, buttonRow, h1, p, renderHtml } from '@teleframe/view/rich';

const message = [
    h1('Заказ #1042'),
    p(['Статус: ', bold('Подтверждён')]),
    buttonRow({ align: 'center' }, [
        button(
            { type: 'url', style: 'primary', url: 'https://example.com/orders/1042' },
            'Отследить заказ',
        ),
    ]),
];

const { html } = renderHtml(message);
```

### Вариант 5: Проекты на Deno (`deno.json`)

`@teleframe/view/rich` совместим с Deno 2+:

```json
{
    "compilerOptions": {
        "jsx": "react-jsx",
        "jsxImportSource": "@teleframe/view/rich"
    }
}
```

### Смешивание строчных хелперов внутри JSX

Строчные функции можно встраивать прямо в JSX-выражения там, где полные JSX-теги кажутся избыточными:

```tsx
/** @jsxImportSource @teleframe/view/rich */
import { H1, P, bold, emoji, time } from '@teleframe/view/rich';

const screen = (
    <>
        <H1>Сборка #482 {emoji('5368324170671202286', '🚀')}</H1>
        <P>
            Состояние: {bold('Развёрнуто')} ({time(new Date(), 'relative')})
        </P>
    </>
);
```

---

## Сценарии использования

### 1. Операционный отчёт с таблицами, раскрывающимся блоком и кнопками

```tsx
/** @jsxImportSource @teleframe/view/rich */
import {
    Bold,
    Button,
    ButtonRow,
    Caption,
    Checkbox,
    Details,
    H1,
    P,
    Summary,
    Table,
    Td,
    Th,
    Tr,
    render,
    renderHtml,
} from '@teleframe/view/rich';

const report = (
    <>
        <H1>Отчёт о релизе</H1>
        <P>
            Сборка <Bold>#482</Bold> готова к выкладке.
        </P>
        <Table bordered striped compact>
            <Caption>Задержка сервисов</Caption>
            <Tr>
                <Th>Сервис</Th>
                <Th align="right">p95</Th>
            </Tr>
            <Tr>
                <Td>Auth</Td>
                <Td align="right">14 ms</Td>
            </Tr>
        </Table>
        <Details>
            <Summary>Чеклист</Summary>
            <Checkbox checked>Contract-тесты схемы пройдены</Checkbox>
            <Checkbox>Уведомить канал релизов</Checkbox>
        </Details>
        <ButtonRow align="center">
            <Button type="callback_data" data="deploy:482" style="primary">
                Выкатить сейчас
            </Button>
            <Button type="url" url="https://example.com/release/482">
                Список изменений
            </Button>
        </ButtonRow>
    </>
);

const blocksPayload = render(report);
const htmlPayload = renderHtml(report);
```

### 2. Потоковый AI-черновик с `<Thinking>`

Передавайте `{ draft: true }` при компиляции потоковых черновиков для `sendRichMessageDraft`. Чтобы финализировать тот же самый шаблон без блоков `<Thinking>`, вызовите `renderFinal()` / `renderFinalHtml()` (или передайте `{ stripThinking: true }`):

```tsx
/** @jsxImportSource @teleframe/view/rich */
import {
    H2,
    P,
    Thinking,
    render,
    renderFinal,
    renderFinalHtml,
    renderHtml,
} from '@teleframe/view/rich';

const draftView = (
    <>
        <Thinking>
            <P>Проверяем остатки на складе и рассчитываем доставку...</P>
        </Thinking>
        <H2>Сводка заказа</H2>
        <P>Зарезервировано 3 позиции к отправке.</P>
    </>
);

// 1. Потоковый черновик (содержит <Thinking>)
const draftBlocks = render(draftView, { draft: true });
const draftHtml = renderHtml(draftView, { draft: true });

// 2. Финальное сообщение из того же шаблона (вырезает <Thinking>)
const finalBlocks = renderFinal(draftView);
const finalHtml = renderFinalHtml(draftView);
```

Для потоковой генерации от LLM используйте `createRichDraftStream()` из `@teleframe/view/rich/helpers` — контроллер автоматически троттлит обновления (`minIntervalMs: 700` по умолчанию), пропускает одинаковые payload через `isSameRichMessage()` и вырезает `<Thinking>` в `complete()`:

```tsx
/** @jsxImportSource @teleframe/view/rich */
import { P, Thinking } from '@teleframe/view/rich';
import { createRichDraftStream } from '@teleframe/view/rich/helpers';

const stream = createRichDraftStream({
    minIntervalMs: 700,
    sendDraft: (draft_id, rich_message) =>
        bot.api.raw.sendRichMessageDraft({ chat_id: chatId, draft_id, rich_message }),
    sendFinal: (rich_message) => bot.api.raw.sendRichMessage({ chat_id: chatId, rich_message }),
});

await stream.update(
    <>
        <Thinking>
            <P>Проверяем остатки...</P>
        </Thinking>
        <P>Формируем сводку заказа...</P>
    </>,
);
await stream.complete(draftView);
```

### 3. Строчное форматирование, `<Bold><Link>`, якоря и `<Reference>`

Строчное форматирование можно оборачивать вокруг ссылок и наоборот (`<Bold><Link ...>` и `<Link ...><Bold>` допустимы). Для внутренних переходов и сносок используйте `<Anchor name="...">` и `<Reference name="...">` (или ссылки `#name`):

```tsx
/** @jsxImportSource @teleframe/view/rich */
import { Anchor, Bold, H2, Link, P, Reference, render } from '@teleframe/view/rich';

const doc = render(
    <>
        <H2>
            <Anchor name="sla" />
            SLA сервиса
        </H2>
        <P>
            Ознакомьтесь с{' '}
            <Bold>
                <Link href="https://example.com/sla">условиями</Link>
            </Bold>{' '}
            <Reference name="sla">[1]</Reference>, напишите на{' '}
            <Link href="mailto:ops@example.com">ops@example.com</Link> или{' '}
            <Link href="mailto:ops@example.com">свяжитесь с SRE</Link>.
        </P>
    </>,
);
```

> [!NOTE]
> **Поведение `mailto:` и `tel:` с кастомным текстом:** когда текст ссылки совпадает с адресом/телефоном (`<Link href="mailto:ops@example.com">ops@example.com</Link>`), Rich IR формирует `{ type: 'email_address' }` / `{ type: 'phone_number' }`. Если задана пользовательская подпись (`<Link href="mailto:ops@example.com">свяжитесь с SRE</Link>`), формируется `{ type: 'url', text, url }`, чтобы подпись сохранилась.

### 4. Медиа-коллажи, документы и карты

`renderHtml()` автоматически дедуплицирует повторяющиеся вложения `fileId` в массив `media[]` и подставляет ссылки вида `tg://<type>?id=<index>`:

```tsx
/** @jsxImportSource @teleframe/view/rich */
import { Collage, Document, Figcaption, Figure, Img, Map, renderHtml } from '@teleframe/view/rich';

const { html, media } = renderHtml(
    <>
        <Collage>
            <Img fileId="AgACAgIAAxkBAA_1" />
            <Img fileId="AgACAgIAAxkBAA_2" />
        </Collage>
        <Document fileId="BQACAgIAAxkBAA_doc" caption="Счёт #1042 (PDF)" />
        <Figure>
            <Map lat={52.52} long={13.405} zoom={12} width={600} height={400} />
            <Figcaption>Пункт выдачи</Figcaption>
        </Figure>
    </>,
);
```

---

## Справочник компонентов и функций

| Категория              | Компоненты                                                                                                                       | Строчные хелперы                                                                                                                                                             | Intrinsic-теги                                                                                                                                  |
| :--------------------- | :------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------- |
| **Заголовки и текст**  | `H1`–`H6`, `P`, `Hr`, `Footer`, `Blockquote`, `Aside`, `Cite`, `Ul`, `Ol`, `Li`, `Checkbox`, `Mark`, `Sub`, `Sup`                | `h1`–`h6`, `p`, `hr`, `footer`, `blockquote`, `aside`, `cite`, `ul`, `ol`, `li`, `checkbox`, `mark`, `sub`, `sup`                                                            | `<h1>`–`<h6>`, `<p>`, `<hr>`, `<footer>`, `<blockquote>`, `<aside>`, `<cite>`, `<ul>`, `<ol>`, `<li>`, `<checkbox>`, `<mark>`, `<sub>`, `<sup>` |
| **Базовый inline**     | `Bold`, `Italic`, `Underline`, `Strike`, `Spoiler`, `Code`, `Pre`, `CodeBlock`, `Emoji`, `Time`, `User`, `Link`, `Br`, `RawHtml` | `bold`/`b`, `italic`/`i`, `underline`/`u`, `strike`/`s`/`del`, `spoiler`, `code`, `pre`, `codeBlock`/`codeblock`, `emoji`, `time`, `user`, `link`/`a`, `br`, `rawHtml`/`raw` | `<b>`, `<i>`, `<u>`, `<s>`, `<tg-spoiler>`, `<code>`, `<pre>`, `<tg-emoji>`, `<tg-time>`, `<a>`, `<br>`                                         |
| **Медиа**              | `Img`, `Video`, `Audio`, `Voice`, `Animation`, `Document`, `Figure`, `Figcaption`                                                | `img`, `video`, `audio`, `voice`, `animation`, `tgDocument`/`doc`, `figure`, `figcaption`                                                                                    | `<img>`, `<video>`, `<audio>`, `<tg-voice>`, `<tg-animation>`, `<tg-document>`, `<figure>`, `<figcaption>`                                      |
| **Кнопки и черновики** | `ButtonRow`, `Button`, `Thinking`                                                                                                | `buttonRow`, `button`, `thinking`                                                                                                                                            | `<tg-button-row>`, `<tg-button>`, `<tg-thinking>`                                                                                               |
| **Таблицы**            | `Table`, `Tr`, `Th`, `Td`, `Caption`                                                                                             | `table`, `tr`, `th`, `td`, `caption`                                                                                                                                         | `<table>`, `<tr>`, `<th>`, `<td>`, `<caption>`                                                                                                  |
| **Продвинутые блоки**  | `Details`, `Summary`, `Math`, `MathBlock`, `Collage`, `Slideshow`, `Map`, `Anchor`, `Reference`                                  | `details`, `summary`, `math`, `mathBlock`, `collage`, `slideshow`, `map`, `anchor`, `reference`                                                                              | `<details>`, `<summary>`, `<tg-math>`, `<tg-math-block>`, `<tg-collage>`, `<tg-slideshow>`, `<tg-map>`, `<a name>`, `<tg-reference>`            |

### Теги Telegram `tg-*`, intrinsic-алиасы в JSX и компоненты

Для каждого тега `tg-*` в Rich Messages доступен короткий intrinsic-алиас без префикса `tg-`:

| Тег Telegram      | Intrinsic JSX-алиас | JSX-компонент | Функция                 |
| :---------------- | :------------------ | :------------ | :---------------------- |
| `<tg-button-row>` | `<button-row>`      | `<ButtonRow>` | `buttonRow()`           |
| `<tg-button>`     | `<button>`          | `<Button>`    | `button()`              |
| `<tg-thinking>`   | `<thinking>`        | `<Thinking>`  | `thinking()`            |
| `<tg-spoiler>`    | `<spoiler>`         | `<Spoiler>`   | `spoiler()`             |
| `<tg-emoji>`      | `<emoji>`           | `<Emoji>`     | `emoji()`               |
| `<tg-time>`       | `<time>`            | `<Time>`      | `time()`                |
| `<tg-voice>`      | `<voice>`           | `<Voice>`     | `voice()`               |
| `<tg-animation>`  | `<animation>`       | `<Animation>` | `animation()`           |
| `<tg-document>`   | `<document>`        | `<Document>`  | `tgDocument()`, `doc()` |
| `<tg-math>`       | `<math>`            | `<Math>`      | `math()`                |
| `<tg-math-block>` | `<math-block>`      | `<MathBlock>` | `mathBlock()`           |
| `<tg-collage>`    | `<collage>`         | `<Collage>`   | `collage()`             |
| `<tg-slideshow>`  | `<slideshow>`       | `<Slideshow>` | `slideshow()`           |
| `<tg-map>`        | `<map>`             | `<Map>`       | `map()`                 |
| `<tg-reference>`  | `<reference>`       | `<Reference>` | `reference()`           |

```tsx
// 1. JSX-компоненты
<ButtonRow align="center">
    <Button type="callback_data" data="ok" style="success">Подтвердить</Button>
</ButtonRow>

// 2. Теги Telegram tg-*
<tg-button-row align="center">
    <tg-button type="callback_data" data="ok" style="success">Подтвердить</tg-button>
</tg-button-row>

// 3. Короткие intrinsic-алиасы без префикса
<button-row align="center">
    <button type="callback_data" data="ok" style="success">Подтвердить</button>
</button-row>
```

---

### Опциональные хелперы (`@teleframe/view/rich/helpers` и `helpers`)

Ядро `@teleframe/view/rich` моделирует только примитивы Telegram Bot API Rich Messages. Опциональные хелперы композиции, фабрики кнопок, diff-сравнения, потоковых черновиков и сборки payload для Bot API вынесены в `@teleframe/view/rich/helpers` и доступны как объект `helpers` из `@teleframe/view/rich`:

```tsx
/** @jsxImportSource @teleframe/view/rich */
import { helpers } from '@teleframe/view/rich';
import {
    Callout,
    KeyValue,
    asRichHtml,
    asRichMessage,
    buttonGrid,
    buttons,
    isSameRichMessage,
    toRichWebhookMessage,
} from '@teleframe/view/rich/helpers';

const page = (
    <>
        <KeyValue
            caption="Состояние сервисов"
            headers={['Метрика', 'Значение']}
            items={{ Latency: '12 ms', Uptime: '99.98%' }}
            alignRight
        />
        <Callout title="Внимание" icon="⚠️" cite="SRE">
            Плановое обслуживание в 02:00 UTC.
        </Callout>
        {buttonGrid(
            [
                buttons.callback('Одобрить', 'ok', { style: 'primary' }),
                buttons.url('Документация', 'https://example.com'),
                buttons.copy('Копировать ID', '1042'),
            ],
            { columns: 2, align: 'center' },
        )}
    </>
);

const jsonBody = asRichMessage(page); // { rich_message: InputRichMessage }
const htmlBody = helpers.asRichHtml(page); // { text, parse_mode: 'RichHTML', media? }
const webhookBody = toRichWebhookMessage(chatId, page); // { method: 'sendRichMessage', chat_id, rich_message }
const unchanged = isSameRichMessage(prevRichMessage, jsonBody.rich_message);
```

Доступные хелперы: `buttons` (`callback`, `url`, `copy`, `webApp`, `loginUrl`), `buttonGrid(items, columnsOrOptions?)`, `kv(items, options?)` / `<KeyValue>`, `callout(title, children, options?)` / `<Callout>`, `asRichMessage(node, options?)`, `asRichHtml(node, options?)`, `toRichWebhookMessage(chatId, node, options?, extra?)`, `isSameRichMessage(prev, next)`, `createRichDraftStream(options)`.

---

## Лимиты и pre-flight валидация

| Ограничение           | Значение                                             | Исключение                         |
| :-------------------- | :--------------------------------------------------- | :--------------------------------- |
| Макс. UTF-8 payload   | `32 768` байт                                        | `RichLimitError` (`utf8_bytes`)    |
| Макс. блоков          | `500` блоков                                         | `RichLimitError` (`blocks`)        |
| Макс. глубина         | `16` уровней                                         | `RichLimitError` (`nesting`)       |
| Макс. медиа-вложений  | `50` элементов (`url` + уник. `(mediaType, fileId)`) | `RichLimitError` (`media`)         |
| Макс. колонок таблицы | `20` колонок (с учётом `colspan` и `rowspan`)        | `RichLimitError` (`table_columns`) |

- **`RawHtml`:** поддерживается в `renderHtml()` / `renderToString()` как доверенный escape hatch (учитывается в лимите `32 768` байт). Запрещён в `render()` (режим `blocks`, выбрасывает `RichValidationError`).
- **`Thinking`:** разрешён только на верхнем уровне при передаче `{ draft: true }`.
- **Кнопки:** `<ButtonRow>` требует `1..8` кнопок; `<Button>` проверяет `callback_data` (`1..64` байт UTF-8), `https://` для `login_url`/`web_app`, `http(s)://` или `tg://` для `url`, `copy_text` (`1..256` символов), `style="link"` только для `callback_data`, а текст кнопки ограничивает обычным текстом, `<Emoji>` и `<Time>`.
- **Карты:** `<Map>` проверяет `lat` (`-90..90`), `long` (`-180..180`), `zoom` (`0..24`), `width`/`height` (`0..10000`, `width + height <= 10000`, соотношение сторон `<= 20`) и `caption`.
- **Чекбоксы задач (`<Checkbox>` / `<checkbox>`):** самостоятельный элемент блочного уровня со свойствами `checked?: boolean` и непустым текстом в `children`. Запрещён внутри `<Ul>`, `<Ol>` и `<Li>`: подряд идущие `<checkbox>` объединяются в один блок списка `<ul><li><input type="checkbox">...</li></ul>` (`InputRichBlockList` с `has_checkbox: true`), а `<Li>` используется только для обычных элементов списка.

---

## Модель безопасности и белый список URL-схем

1. **Автоматическое экранирование HTML:** все интерполированные строки, атрибуты и содержимое таблиц/списков экранируются автоматически.
2. **Строгий белый список тегов:**
    - Опасные XSS-теги (`<script>`, `<iframe>`, `<object>`, `<embed>`, `<style>`) сразу выбрасывают **`TelegramSecurityError`**.
    - Неизвестные или неподдерживаемые теги вне списка Rich Messages выбрасывают **`RichValidationError`**.
3. **Белые списки URL:**
    - `<Link>` разрешает `http:`, `https:`, `tg:`, `mailto:`, `tel:` и якоря `#anchor`; `javascript:`, `data:`, `vbscript:` и `attach://` выбрасывают `TelegramSecurityError` / `RichValidationError`.
    - Атрибут `url` у медиа принимает только `http:` и `https:`.
4. **Escape hatch `RawHtml`:** допускается в `renderHtml()` и `renderToString()` для предварительно очищенного HTML; запрещён в `render()` (режим `blocks`).

---

## Границы пакета и архитектура

`@teleframe/view/rich` — **компилятор Rich Messages без runtime-зависимостей**:

- **Что он делает:**
    - Компилирует декларативные JSX/TSX и функциональные деревья за один проход через специализированный **Rich IR** (`emitMode: 'blocks' | 'html'`) в `InputRichMessage` (`blocks[]`) или Rich HTML (`{ html, media? }`).
    - Дедуплицирует вложения `fileId` и локально проверяет все лимиты Bot API 10.5, правила вложенности, белый список тегов, кнопки, карты, таблицы и URL.
- **Чего он НЕ делает (осознанно):**
    - **Не** выполняет HTTP-запросы и не управляет polling/вебхуками.
    - Одинаково работает с **`fetch`, grammY, Telegraf, Puregram или любым кастомным клиентом Bot API**.

---

## Примеры интеграции с фреймворками

### Использование с нативным `fetch`

```tsx
/** @jsxImportSource @teleframe/view/rich */
import { H1, P, render } from '@teleframe/view/rich';

const rich_message = render(
    <>
        <H1>Статус сервера</H1>
        <P>Все регионы работают штатно.</P>
    </>,
);

await fetch(`https://api.telegram.org/bot${process.env.BOT_TOKEN}/sendRichMessage`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, rich_message }),
});
```

### Использование с grammY

```tsx
/** @jsxImportSource @teleframe/view/rich */
import { Bot } from 'grammy';
import { H1, P, renderHtml } from '@teleframe/view/rich';

const bot = new Bot(process.env.BOT_TOKEN!);

bot.command('report', async (ctx) => {
    const { html, media } = renderHtml(
        <>
            <H1>Дневная сводка</H1>
            <P>Обработано 1 240 событий.</P>
        </>,
    );
    await ctx.api.raw.sendRichMessage({
        chat_id: ctx.chat.id,
        text: html,
        parse_mode: 'RichHTML',
        ...(media ? { media } : {}),
    });
});
```

### Использование с Telegraf

```tsx
/** @jsxImportSource @teleframe/view/rich */
import { Telegraf } from 'telegraf';
import { H1, P, render } from '@teleframe/view/rich';

const bot = new Telegraf(process.env.BOT_TOKEN!);

bot.command('report', async (ctx) => {
    const rich_message = render(
        <>
            <H1>Дневная сводка</H1>
            <P>Обработано 1 240 событий.</P>
        </>,
    );
    await ctx.telegram.callApi(
        'sendRichMessage' as any,
        {
            chat_id: ctx.chat.id,
            rich_message,
        } as any,
    );
});
```

---

## Матрица совместимости с Bot API 10.5

Проверено contract-тестами [`tests/schema-contract.test.tsx`](./tests/schema-contract.test.tsx):

| Возможность / тип Bot API                                                                                       | Версия спеки | Статус       | Примечания                                              |
| :-------------------------------------------------------------------------------------------------------------- | :----------- | :----------- | :------------------------------------------------------ |
| Базовые текстовые блоки (`paragraph`, `heading`, `pre`, `footer`, `divider`, `list`, `blockquote`, `pullquote`) | 10.2         | Поддержано   | `render()` и `renderHtml()`                             |
| Медиа-блоки (`photo`, `video`, `audio`, `animation`, `voice_note`, `collage`, `slideshow`)                      | 10.2         | Поддержано   | Дедупликация `fileId` через `media[]`                   |
| Продвинутые блоки (`table`, `details`, `mathematical_expression`, `anchor`, `thinking`)                         | 10.2         | Поддержано   | `1..20` колонок таблицы, `draft: true` для `<Thinking>` |
| `InputRichBlockDocument` и `tg://document?id=`                                                                  | 10.3         | Поддержано   | `<Document>` / `<tg-document>`                          |
| `InputRichBlockTable.is_compact`                                                                                | 10.3         | Поддержано   | `<Table compact>`                                       |
| `InputRichBlockButtons` и `RichMessageButton` (включая `disabled`)                                              | 10.3         | Поддержано   | Полная pre-flight валидация                             |
| `RichTextButton`, `RichTextBankCardNumber`, `RichTextTonAddress`                                                | 10.3–10.4    | Типизировано | Включены в объединение `RichTextNode`                   |
| `InputRichBlockExpandableBlockQuotation` (поле `blocks`)                                                        | 10.5         | Поддержано   | `<Blockquote expandable>` формирует `blocks`            |
| `InputRichBlockMap` (`zoom` `0..24`, `width`, `height`, `caption`)                                              | 10.5         | Поддержано   | `<Map>` и `<Figure><Map /><Figcaption /></Figure>`      |

---

## Документация

- [Обзор и философия](./docs/overview.md)
- [Руководство по блокам и компонентам](./docs/blocks.md)
- [Архитектура и Rich IR](./docs/architecture.md)
- [Спецификация валидации (Bot API 10.5)](./docs/spec.md)

---

## Лицензия

MIT © [naylour](https://github.com/naylour)
