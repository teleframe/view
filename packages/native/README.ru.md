# Teleframe View — Native Engine (`@teleframe/view/native`)

🌐 [English](./README.md) | **Русский**

[![npm version](https://img.shields.io/npm/v/@teleframe/view.svg)](https://www.npmjs.com/package/@teleframe/view)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Bun](https://img.shields.io/badge/Bun-1.4+-black.svg)](https://bun.sh)
[![Tests](https://img.shields.io/badge/Tests-Passing-brightgreen.svg)](https://github.com/teleframe/view)

> Модуль нативной разметки Telegram Bot API в составе `@teleframe/view`. Компилирует декларативные JSX/TSX-компоненты и функциональные деревья без JSX в структуры `MessageEntity[]` и экранированный Telegram HTML.

---

## Содержание

- [Зачем нужен Native-движок?](#зачем-нужен-native-движок)
- [Установка и способы интеграции](#установка-и-способы-интеграции)
    - [Вариант 1: Отдельный Telegram-бот (рекомендуется)](#вариант-1-отдельный-telegram-бот-рекомендуется)
    - [Вариант 2: Монорепозиторий / мультипроект](#вариант-2-монорепозиторий--мультипроект)
    - [Вариант 3: Смешанные файлы (pragma на файл)](#вариант-3-смешанные-файлы-pragma-на-файл)
    - [Вариант 4: Функциональный API без JSX (обычный TS/JS)](#вариант-4-функциональный-api-без-jsx-обычный-tsjs)
    - [Вариант 5: Проекты на Deno (`deno.json`)](#вариант-5-проекты-на-deno-denojson)
    - [Смешивание строчных хелперов внутри JSX](#смешивание-строчных-хелперов-внутри-jsx)
- [Справочник компонентов и функций](#справочник-компонентов-и-функций)
    - [1. Типографика и строчные стили](#1-типографика-и-строчные-стили)
    - [2. Переносы строк и Raw HTML](#2-переносы-строк-и-raw-html)
    - [Сопоставление тегов Telegram, intrinsic JSX и компонентов](#сопоставление-тегов-telegram-intrinsic-jsx-и-компонентов)
- [Строгие правила Telegram: что разрешено и что запрещено](#строгие-правила-telegram-что-разрешено-и-что-запрещено)
    - [Матрица правил вложенности](#матрица-правил-вложенности)
    - [Проверка на этапе компиляции и в runtime](#проверка-на-этапе-компиляции-и-в-runtime)
- [Лимиты Telegram, чанкинг и валидация](#лимиты-telegram-чанкинг-и-валидация)
- [Модель безопасности и белый список URL-схем](#модель-безопасности-и-белый-список-url-схем)
- [Ограничения платформы и контекста (Telegram Bot API)](#ограничения-платформы-и-контекста-telegram-bot-api)
- [Границы пакета и архитектура](#границы-пакета-и-архитектура)
- [Примеры интеграции с фреймворками](#примеры-интеграции-с-фреймворками)
    - [Использование с grammY](#использование-с-grammy)
    - [Использование с Telegraf](#использование-с-telegraf)
- [Лицензия](#лицензия)

---

## Зачем нужен Native-движок?

Форматирование сообщений в Telegram Bot API вручную часто приводит к ошибкам:

- **Сдвиг смещений `MessageEntity`**: Telegram Bot API требует вычислять `offset` и `length` в **UTF-16 code units**. Эмодзи (например, 🚀, 👨‍💻) и символы вне BMP состоят из суррогатных пар (длина 2 в UTF-16, 1 или 4 байта в UTF-8). Ручная нарезка строк сбивает смещения и ломает разметку.
- **Ошибки `parse_mode`**: один неэкранированный символ `<`, `>` или `&` в пользовательских данных срывает отправку сообщения с ошибкой `400 Bad Request: can't parse entities`.
- **Запрещённая вложенность**: Telegram отклоняет форматирование внутри `<code>`, вложенные цитаты `<blockquote>` и вложенные ссылки `<a>`.
- **Ошибки при превышении лимитов**: сообщения длиннее 4 096 символов (или 1 024 для подписей к медиа) отклоняются с `400 Bad Request`.

`@teleframe/view/native` решает эти проблемы локально:

1. **Прямой компилятор `MessageEntity` (`render`)**: компилирует JSX в `{ text, entities }` с UTF-16 смещениями без генерации и парсинга HTML.
2. **HTML-сериализатор (`renderToString` / `renderHtml`)**: экранирует обычный текст и генерирует поддерживаемые теги Telegram HTML для `parse_mode: 'HTML'`.
3. **Локальная валидация**: проверяет правила вложенности при рендеринге; лимиты длины сообщений и подписей проверяются через `renderMessage()` / `renderCaption()` / `renderChecked()` или опцию `validate: 'message' | 'caption'`.
4. **Два стиля кода**: пишите в JSX (`<Bold>text</Bold>`), на чистом функциональном TypeScript (`bold('text')`) или смешивайте оба подхода.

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

Для проектов, целиком посвящённых Telegram-боту. Укажите `jsxImportSource` один раз в `tsconfig.json`:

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
import { Bold, Italic, render } from '@teleframe/view/native';

const { text, entities } = render(
    <Bold>
        Привет, <Italic>Telegram!</Italic>
    </Bold>,
);
```

### Вариант 2: Монорепозиторий / мультипроект

Если в одном репозитории находятся веб-фронтенд (React/Next.js/Solid) и бэкенд Telegram-бота, оставьте корневой `tsconfig.json` для фронтенда и настройте `apps/bot/tsconfig.json`:

```json
{
    "extends": "../../tsconfig.json",
    "compilerOptions": {
        "jsx": "react-jsx",
        "jsxImportSource": "@teleframe/view"
    },
    "include": ["src/**/*"]
}
```

### Вариант 3: Смешанные файлы (pragma на файл)

В существующем проекте, где нельзя менять `tsconfig.json`, выберите **универсальный рантайм** (`@teleframe/view/jsx-runtime`, поддерживает теги Native и Rich в одном файле) или **строгий Native-рантайм** (`@teleframe/view/native/jsx-runtime`, отклоняет Rich-теги при проверке типов):

```tsx
// Универсальный рантайм (Native + Rich теги в одном файле):
/** @jsxImportSource @teleframe/view */

// Либо строгий Native-only рантайм:
/** @jsxImportSource @teleframe/view/native */
import { Bold, render } from '@teleframe/view/native';

export const welcome = (name: string) => render(<Bold>Добро пожаловать, {name}!</Bold>);
```

### Вариант 4: Функциональный API без JSX (обычный TS/JS)

Без настройки JSX, без `.tsx`-файлов и без правок `tsconfig.json`. Каждый компонент доступен как функция в нижнем регистре:

```ts
import { bold, br, italic, link, renderHtml, user } from '@teleframe/view/native';

const message = [
    bold('Заказ #1042 обновлён'),
    br(2),
    'Клиент: ',
    user(12345678, 'Алексей'),
    br(),
    'Статус: ',
    italic('Доставлен'),
    br(2),
    link('https://example.com/orders/1042', 'Отследить заказ'),
];

const html = renderHtml(message);
```

### Вариант 5: Проекты на Deno (`deno.json`)

`@teleframe/view/native` полностью совместим с Deno 2+:

```json
{
    "compilerOptions": {
        "jsx": "react-jsx",
        "jsxImportSource": "@teleframe/view/native"
    }
}
```

```tsx
import { Bot } from 'npm:grammy';
import { Bold, Italic, render } from '@teleframe/view/native';

const bot = new Bot(Deno.env.get('TELEGRAM_BOT_TOKEN')!);

bot.command('hello', async (ctx) => {
    const { text, entities } = render(
        <Bold>
            Привет из <Italic>Deno!</Italic>
        </Bold>,
    );
    await ctx.reply(text, { entities });
});

bot.start();
```

### Смешивание строчных хелперов внутри JSX

Выбирать между JSX и функциональными хелперами не обязательно — строчные функции можно встраивать прямо в JSX-выражения там, где теги кажутся избыточными:

```tsx
import { br, emoji, mono, time, user } from '@teleframe/view/native';

const screen = (
    <>
        Привет, {user(ctx.from.id, ctx.from.first_name)}! {emoji('5368324170671202286', '👍')}
        {br(2)}
        Регистрация: {time(userRecord.createdAt, 'relative')}
        {br()}
        API-ключ: {mono('sk_live_9988776655')}
    </>
);
```

---

## Справочник компонентов и функций

Все компоненты поддерживают:

1. **Использование как JSX-тег:** `<Bold>text</Bold>`
2. **Прямой вызов функции:** `Bold('text')`
3. **Строчный функциональный хелпер:** `bold('text')`

### 1. Типографика и строчные стили

| Компонент                                                    | Строчный хелпер                        | Базовый тег                           | Описание и примеры                                                                             |
| :----------------------------------------------------------- | :------------------------------------- | :------------------------------------ | :--------------------------------------------------------------------------------------------- |
| `<Bold>`                                                     | `bold(text, tagName?)`                 | `<b>` / `<strong>`                    | Жирное начертание. Опционально `tagName="strong"`.                                             |
| `<Italic>`                                                   | `italic(text, tagName?)`               | `<i>` / `<em>`                        | Курсив. Опционально `tagName="em"`.                                                            |
| `<Underline>`                                                | `underline(text, tagName?)`            | `<u>` / `<ins>`                       | Подчёркивание. Опционально `tagName="ins"`.                                                    |
| `<Strike>` / `<Strikethrough>`                               | `strike(text, tagName?)`               | `<s>` / `<strike>` / `<del>`          | Зачёркнутый текст.                                                                             |
| `<Spoiler>`                                                  | `spoiler(text)`                        | `<tg-spoiler>`                        | Скрытый текст под спойлером.                                                                   |
| `<Code>` / `<Mono>`                                          | `code(text)` / `mono(text)`            | `<code>`                              | Строчный моноширинный фрагмент. **Внутри допустим только обычный текст**.                      |
| `<Pre language="...">`                                       | `pre(text, lang?)`                     | `<pre>`                               | Предварительно отформатированный блок.                                                         |
| `<CodeBlock language="...">`                                 | `codeblock(code, lang?)`               | `<pre><code class="language-...">`    | Многострочный блок кода с указанием языка подсветки.                                           |
| `<Blockquote expandable>`                                    | `blockquote(children, expandable?)`    | `<blockquote>`                        | Обычная или сворачиваемая цитата.                                                              |
| `<Link href="...">` или `<Link userId={...}>`                | `link(hrefOrUserId, children)`         | `<a href="...">` / `tg://user?id=...` | Гиперссылка или упоминание пользователя. `href` и `userId` взаимоисключающие.                  |
| `<User id={...}>`                                            | `user(id, children)`                   | `<a href="tg://user?id=...">`         | Упоминание пользователя Telegram по ID (`text_mention` entity).                                |
| `<Emoji id="...">`                                           | `emoji(id, fallback)`                  | `<tg-emoji emoji-id="...">`           | ID кастомного эмодзи и fallback-текст. ID проверяется на цифры, fallback-глиф не валидируется. |
| `<Time date={...} unix={...} format="..." relative weekday>` | `time(dateOrUnix, format?, fallback?)` | `<tg-time unix="..." format="...">`   | Метка времени Bot API 9.0 с локализацией на стороне клиента при поддержке.                     |

#### Форматы и алиасы времени:

- `relative` (`r`): динамическое относительное время (например, «5 минут назад», «через 2 часа»).
- `date-short` (`d`): «24/07/2024».
- `date-long` (`D`): «24 July 2024».
- `time-short` (`t`): «14:30».
- `time-long` (`T`): «14:30:45».
- `weekday` (`w`): включает день недели (например, «Monday»).
- Комбинации: `format="wDt"` -> день недели, полная дата и короткое время.

---

### 2. Переносы строк и Raw HTML

Количество переносов строк нормализуется перед повторением: нечисловые значения заменяются на `1`, дробная часть отбрасывается, значение ограничивается диапазоном `1..100`.

| Компонент                       | Строчный хелпер | Свойства                                   | Вывод и поведение                                          |
| :------------------------------ | :-------------- | :----------------------------------------- | :--------------------------------------------------------- |
| `<Br count={2} as="newline" />` | `br(count?)`    | `count?: number`, `as?: 'newline' \| 'br'` | Добавляет переносы строк; в HTML-режиме также `<br>`.      |
| `<Break />` / `<NewLine />`     | `br(count?)`    | `count?: number`, `as?: 'newline' \| 'br'` | Алиасы для `<Br />`.                                       |
| `<RawHtml html="..." />`        | `rawHtml(html)` | `html: string`                             | Вставляет предварительно очищенный HTML без экранирования. |

```tsx
import { Br, RawHtml } from '@teleframe/view/native';

<>
    Строка 1
    <Br count={2} />
    <RawHtml html="<b>trusted <i>HTML</i> markup</b>" />
</>;
```

---

### Сопоставление тегов Telegram, intrinsic JSX и компонентов

Каждый примитив форматирования можно записать как тег Telegram HTML, intrinsic-алиас в JSX, PascalCase-компонент или вызов функции в нижнем регистре:

| Тег Telegram HTML                   | Intrinsic JSX (и алиасы)                                 | JSX-компонент          | Функция                    |
| :---------------------------------- | :------------------------------------------------------- | :--------------------- | :------------------------- |
| `<b>` / `<strong>`                  | `<b>`, `<strong>`                                        | `<Bold>`               | `bold()`, `b()`            |
| `<i>` / `<em>`                      | `<i>`, `<em>`                                            | `<Italic>`             | `italic()`, `i()`          |
| `<u>` / `<ins>`                     | `<u>`, `<ins>`                                           | `<Underline>`          | `underline()`, `u()`       |
| `<s>` / `<strike>` / `<del>`        | `<s>`, `<strike>`, `<del>`                               | `<Strike>`             | `strike()`, `s()`, `del()` |
| `<tg-spoiler>`                      | `<tg-spoiler>`, `<spoiler>`, `<span class="tg-spoiler">` | `<Spoiler>`            | `spoiler()`                |
| `<a href="...">`                    | `<a href="...">`, `<link href="...">`                    | `<Link>`               | `link()`, `a()`            |
| `<a href="tg://user?id=...">`       | `<user id={...}>`, `<link userId={...}>`                 | `<User>`               | `user()`, `mention()`      |
| `<tg-emoji emoji-id="...">`         | `<tg-emoji emoji-id="...">`, `<emoji id="...">`          | `<Emoji>`              | `emoji()`                  |
| `<tg-time unix="..." format="...">` | `<tg-time unix={...}>`, `<time date={...} format="...">` | `<Time>`               | `time()`                   |
| `<code>`                            | `<code>`, `<mono>`                                       | `<Code>`, `<Mono>`     | `code()`, `mono()`         |
| `<pre><code class="language-...">`  | `<pre>`, `<codeblock language="...">`                    | `<Pre>`, `<CodeBlock>` | `pre()`, `codeblock()`     |
| `<blockquote>`                      | `<blockquote>`, `<quote>`                                | `<Blockquote>`         | `blockquote()`, `quote()`  |
| `\n` / `<br>`                       | `<br>`, `<break>`, `<newline>`                           | `<Br>`                 | `br()`                     |
| —                                   | —                                                        | `<RawHtml>`            | `rawHtml()`, `raw()`       |

```tsx
// 1. JSX-компоненты
<><Bold>Заказ #42</Bold> — <Italic>подтверждён</Italic></>

// 2. Intrinsic HTML-теги (включая алиасы без префикса)
<><strong>Заказ #42</strong> — <spoiler>секрет</spoiler> <emoji id="5368324170671202286">👍</emoji></>

// 3. Функциональные хелперы (без JSX)
[bold('Заказ #42'), ' — ', italic('подтверждён')]
```

---

### Опциональные хелперы (`@teleframe/view/native/helpers` и `helpers`)

Ядро `@teleframe/view/native` моделирует только примитивы Telegram Bot API. Удобные хелперы композиции, чанкинга, diff-сравнения и сборки payload (включая вебхуки) вынесены в `@teleframe/view/native/helpers` и доступны как объект `helpers` из `@teleframe/view/native`:

```ts
import { bold, helpers } from '@teleframe/view/native';
import {
    expandableQuote,
    isSameMessage,
    join,
    lines,
    renderChunks,
    renderHtmlChunks,
    splitRenderedMessage,
    toHtmlPayload,
    toMessagePayload,
    toWebhookHtml,
    toWebhookMessage,
} from '@teleframe/view/native/helpers';

const tree = lines(
    bold('Деплой завершён'),
    join(['Сервис:', 'api-gateway']),
    expandableQuote('Все 12 проверок прошли успешно.'),
);

// Готовые payload с проверкой длины сообщения (1..4096) по умолчанию
const entityPayload = toMessagePayload(tree); // { text, entities }
const htmlPayload = helpers.toHtmlPayload(tree); // { text, parse_mode: 'HTML' }

// Ответы для serverless / edge вебхуков (Cloudflare Workers, Hono, Elysia, Deno Deploy)
const webhookJson = toWebhookMessage(chatId, tree); // { method: 'sendMessage', chat_id, text, entities }
const webhookHtml = toWebhookHtml(chatId, tree); // { method: 'sendMessage', chat_id, text, parse_mode: 'HTML' }

// Пропуск лишних вызовов editMessageText (защита от 400 "message is not modified")
if (!isSameMessage(previousPayload, entityPayload)) {
    await bot.api.editMessageText(chatId, messageId, entityPayload.text, {
        entities: entityPayload.entities,
    });
}
```

Доступные хелперы: `lines(...items)`, `join(items, separator?)`, `expandableQuote(children)`, `mention(id, children)`, `isSameMessage(prev, next)`, `splitRenderedMessage(rendered, options?)`, `renderChunks(node, options?)`, `renderHtmlChunks(node, options?)`, `toMessagePayload(node, options?)`, `toHtmlPayload(node, options?)`, `toWebhookMessage(chatId, node, extra?)`, `toWebhookHtml(chatId, node, extra?)`.

---

## Строгие правила Telegram: что разрешено и что запрещено

Telegram Bot API предъявляет строгие требования к форматированию. Пакет проверяет вложенность поддерживаемых компонентов при рендеринге; проверка длины включается явно или через `renderMessage()`/`renderCaption()`, а содержимое `RawHtml` обходит структурную проверку.

### Матрица правил вложенности

| Родительская сущность                        | Форматирование | Ссылки / упоминания | Код / pre | Цитата | Эмодзи / время |
| :------------------------------------------- | :------------: | :-----------------: | :-------: | :----: | :------------: |
| Форматирование (`b`, `i`, `u`, `s`, spoiler) |       ✅       |         ✅          |    ❌     |   ❌   |       ✅       |
| Цитата (`blockquote`)                        |       ✅       |         ✅          |    ✅     |   ❌   |       ✅       |
| Ссылка / упоминание (`a`, `user`)            |       ✅       |         ❌          |    ❌     |   ❌   |       ❌       |
| Строчный код (`code`)                        |       ❌       |         ❌          |    ❌     |   ❌   |       ❌       |
| Атомарные (`custom_emoji`, `date_time`)      |       ❌       |         ❌          |    ❌     |   ❌   |       ❌       |

`<pre>` содержит обычный текст. Для подсветки синтаксиса в HTML допустима конструкция `<pre><code class="language-ts">…</code></pre>`; компилятор сущностей преобразует её в одну `pre`-сущность без вложения `pre` и `code`.

### Основные запреты:

1. **Запрещены вложенные цитаты (`blockquote` внутри `blockquote`):**
    ```tsx
    // ❌ ЗАПРЕЩЕНО (выбросит TelegramNestingError):
    <blockquote>
        <blockquote>Вложенная цитата</blockquote>
    </blockquote>
    ```
2. **Запрещено форматирование внутри `<code>` или `<pre>`:**
    ```tsx
    // ❌ ЗАПРЕЩЕНО (выбросит TelegramNestingError и ошибку типов TypeScript):
    <code>
        <b>жирный</b> внутри кода
    </code>
    ```
    Telegram требует, чтобы блоки кода содержали буквальный текст.
3. **Запрещены вложенные ссылки:**
    ```tsx
    // ❌ ЗАПРЕЩЕНО (выбросит TelegramNestingError):
    <Link href="https://a.com">
        Нажмите <Link href="https://b.com">сюда</Link>
    </Link>
    ```
4. **Fallback у `Emoji` и `Time` может быть только текстом:**
    ```tsx
    // ❌ ЗАПРЕЩЕНО (выбросит TelegramNestingError и ошибку типов):
    <Emoji id="123">
        <Bold>👍</Bold>
    </Emoji>
    ```

### Проверка на этапе компиляции и в runtime

- **Compile-time**: типы `children` в TypeScript отсекают часть недопустимых структур, но не моделируют все ограничения вложенности.
- **Runtime**: рендерер проверяет итоговое дерево и выбрасывает `TelegramNestingError` с описанием нарушения. Содержимое `RawHtml` не инспектируется этой проверкой.

---

## Лимиты Telegram, чанкинг и валидация

Telegram Bot API ограничивает длину текста:

| Тип сообщения                                  | Максимальная длина | Исключение при нарушении |
| :--------------------------------------------- | :----------------- | :----------------------- |
| **Обычное сообщение**                          | **4 096 символов** | `TelegramLimitError`     |
| **Подпись к медиа** (photo, video, audio, doc) | **1 024 символа**  | `TelegramLimitError`     |
| **Минимальная длина сообщения**                | **1 символ**       | `TelegramLimitError`     |
| **Минимальная длина подписи**                  | **0 символов**     | —                        |

### Как считается длина: точный подсчёт по правилам Telegram

> [!IMPORTANT]
> По [спецификации Telegram Bot API](https://core.telegram.org/bots/api#sendmessage) длина сообщения и подписи измеряется в **UTF-16 code units после парсинга сущностей или HTML**.
>
> Это означает:
>
> - HTML-теги (`<b>`, `</b>`, `<pre>`, `<blockquote expandable>` и т.д.) **не расходуют** лимит символов.
> - URL в ссылках (например, `<a href="https://example.com/very/long/url">текст</a>`) **не расходуют** лимит; учитывается только видимый текст ссылки.
> - HTML-сущности (например, `&amp;`) считаются как **1 символ** (`&`), а не 5.
>
> При передаче `validate: 'message'` или `validate: 'caption'` в `renderToString()` или `render()` (а также при вызове `renderMessage()`, `renderCaption()`, `renderChecked()`) проверяется итоговая длина текста. HTML-режим использует облегчённый разбор тегов и сущностей, а не полноценный HTML-парсер. Используйте `RawHtml` только для доверенного корректного Telegram HTML.

### Включение pre-flight валидации:

```tsx
import {
    render,
    renderCaption,
    renderChecked,
    renderMessage,
    renderToString,
} from '@teleframe/view/native';

// 1. Строгие хелперы с включённой проверкой длины по умолчанию:
const { text, entities } = renderMessage(screen); // проверяет 'message' (1..4096)
const { text: caption, entities: caption_entities } = renderCaption(captionTree); // проверяет 'caption' (0..1024)
const checked = renderChecked(screen, 'message');

// 2. Явная опция в render() / renderToString():
const { text: t2, entities: e2 } = render(screen, { validate: 'message' });
const html = renderToString(screen, { validate: 'message' });
```

> [!NOTE]
> Пакет никогда не обрезает текст автоматически. `renderMessage()`, `renderCaption()` и `renderChecked()` включают проверку длины по умолчанию; `render()` и `renderToString()` сохраняют её opt-in для обратной совместимости. При переполнении или пустом сообщении выбрасывается `TelegramLimitError` с измеренной длиной и количеством лишних символов.

### Разбиение длинных сообщений (`renderChunks`, `renderHtmlChunks`, `splitRenderedMessage`)

Если сообщение может превысить `4 096` UTF-16 code units (или `1 024` для подписи), разбивайте его на чанки вместо обрезки. Чанкер никогда не режет суррогатные пары (эмодзи), атомарные сущности (`custom_emoji`, `date_time`) и корректно пересчитывает смещения:

```tsx
import {
    Bold,
    Br,
    render,
    renderChunks,
    renderHtmlChunks,
    splitRenderedMessage,
} from '@teleframe/view/native';

// 1. Компиляция и разбиение сразу в чанки MessageEntity[]
const chunks = renderChunks(
    <>
        <Bold>Отчёт</Bold>
        <Br count={2} />
        {longReport}
    </>,
    { maxLength: 4096, preferBoundaries: true }, // target: 'message' | 'caption'
);
for (const { text, entities } of chunks) {
    await bot.api.sendMessage(chatId, text, { entities });
}

// 2. Компиляция и разбиение сразу в чанки Telegram HTML
const htmlChunks = renderHtmlChunks(longTree, { target: 'message' });

// 3. Либо разбиение уже скомпилированного RenderResult
const compiled = render(longTree);
const preSplit = splitRenderedMessage(compiled, { maxLength: 1024, target: 'caption' });
```

---

## Модель безопасности и белый список URL-схем

Все ошибки наследуются от `TeleframeError` и используют изолированные кросс-realm бренды `Symbol.for` (`ERROR_BRAND`), поэтому проверки `err instanceof ...` не пересекаются между подклассами и работают даже при нескольких копиях модуля:

- `TelegramSecurityError` — запрещённые URL-схемы (`javascript:`, `data:`, `vbscript:`) или небезопасные user ID.
- `TelegramValidationError` — отсутствующие/некорректные пропсы компонентов, async-компоненты или неверные опции чанкинга.
- `TelegramNestingError` — запрещённая вложенность тегов Telegram или Rich-теги в Native-движке.
- `TelegramLimitError` — длина текста в UTF-16 вне диапазона `1..4096` (сообщение) или `0..1024` (подпись).

1. **Автоматическое экранирование HTML-сущностей**:
   Все динамические выражения, текстовые узлы и атрибуты экранируются автоматически:
    - `&` -> `&amp;`
    - `<` -> `&lt;`
    - `>` -> `&gt;`
    - `"` -> `&quot;`
      Необработанные строки от пользователя со `<script>` или незакрытыми скобками не сломают парсер Telegram и не приведут к инъекции разметки.

2. **Строгий белый список URL-схем**:
   `<Link href="...">` разрешает только безопасные схемы:
    - `https://`
    - `http://`
    - `tg://`
    - `mailto:`
    - `tel:`

    Попытка передать `javascript:`, `data:` или `vbscript:` сразу выбрасывает ошибку безопасности.

3. **Явный escape hatch для Raw HTML (`<RawHtml>` / `rawHtml`)**:
   Если нужно вставить заранее отрендеренный или доверенный HTML, используйте `<RawHtml html="..." />`.

    > [!WARNING]
    > **Поведение `RawHtml` в двух режимах:**
    >
    > - В **HTML-режиме** (`renderToString` / `renderHtml`) содержимое `RawHtml` вставляется в итоговую строку как есть без экранирования.
    > - В **Entity-режиме** (`render`) HTML-теги удаляются регулярным выражением (`<[^>]*>`) для сохранения целостности текстового потока, но закодированные сущности (вроде `&amp;` или `&quot;`) **не декодируются**.
    > - Поэтому `RawHtml` рассчитан в первую очередь на `parse_mode: 'HTML'`. Для одинакового результата в обоих режимах используйте нативные JSX-компоненты (`<Bold>`, `<Italic>`, `<Link>` и т.д.) или функциональные хелперы (`bold()`, `italic()`, `link()`).

---

## Ограничения платформы и контекста (Telegram Bot API)

Часть возможностей зависит от прав бота и настроек приватности пользователя:

| Возможность          | Элемент API                             | Ограничение Telegram Bot API                                                                                                                                                                                                      | Ссылка                                                                      |
| :------------------- | :-------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------- |
| **Упоминание по ID** | `<User id={123}>` / `user(123, 'Name')` | Работает только если пользователь ранее писал боту, имеет открытые настройки приватности или состоит в том же групповом чате. Иначе Telegram рендерит обычную ссылку или игнорирует упоминание.                                   | [Formatting Options](https://core.telegram.org/bots/api#formatting-options) |
| **Кастомные эмодзи** | `<Emoji id="...">` / `emoji(...)`       | Доступны ботам с купленными дополнительными юзернеймами на [Fragment](https://fragment.com) или при наличии подписки Telegram Premium у владельца бота. В `children` обязательно должен быть передан стандартный fallback-эмодзи. | [Formatting Options](https://core.telegram.org/bots/api#formatting-options) |
| **Вложенные цитаты** | `<blockquote>`                          | Telegram Bot API запрещает вкладывать `<blockquote>` внутрь другого `<blockquote>`. Ловится локально до отправки в `@teleframe/view/native`.                                                                                      | [Formatting Options](https://core.telegram.org/bots/api#formatting-options) |

---

## Границы пакета и архитектура

`@teleframe/view/native` спроектирован как **сфокусированный движок разметки и форматирования без runtime-зависимостей**:

- **Что он делает:**
    - Компилирует декларативные JSX/TSX и функциональные деревья в HTML-строки Telegram (`parse_mode: 'HTML'`).
    - Компилирует декларативные деревья в массивы `MessageEntity[]` (`{ text, entities }`) с точными смещениями в UTF-16 code units.
    - Проверяет правила вложенности и поддерживает проверку длины сообщений/подписей.
- **Чего он НЕ делает (осознанно):**
    - **Не** выполняет HTTP-запросы и не оборачивает методы Bot API (`sendMessage`, `sendPhoto`).
    - **Не** строит клавиатуры (`InlineKeyboardMarkup`, `ReplyKeyboardMarkup`).
    - **Не** управляет вебхуками или long-polling.

Поскольку движок не привязан к конкретному фреймворку, его можно использовать с **grammY, Telegraf, Puregram, node-telegram-bot-api или чистым `fetch`**.

---

## Примеры интеграции с фреймворками

### Использование с grammY

```tsx
import { Bot } from 'grammy';
import { Bold, Italic, Link, render, renderToString } from '@teleframe/view/native';

const bot = new Bot(process.env.BOT_TOKEN!);

// Способ A: Нативные MessageEntity (без парсинга HTML на стороне Telegram)
bot.command('start', async (ctx) => {
    const { text, entities } = render(
        <Bold>
            Добро пожаловать, <Italic>{ctx.from?.first_name}</Italic>!
        </Bold>,
    );
    await ctx.reply(text, { entities });
});

// Способ B: Экранированный HTML
bot.command('help', async (ctx) => {
    const html = renderToString(
        <Bold>
            Нужна помощь? Откройте <Link href="https://example.com">Документацию</Link>
        </Bold>,
    );
    await ctx.reply(html, { parse_mode: 'HTML' });
});

bot.start();
```

### Использование с Telegraf

```tsx
import { Telegraf } from 'telegraf';
import { Bold, render, renderToString } from '@teleframe/view/native';

const bot = new Telegraf(process.env.BOT_TOKEN!);

// Нативные entities
bot.command('profile', async (ctx) => {
    const { text, entities } = render(<Bold>Профиль</Bold>);
    await ctx.reply(text, { entities });
});

// Режим HTML
bot.command('about', async (ctx) => {
    const html = renderToString(<Bold>О боте</Bold>);
    await ctx.reply(html, { parse_mode: 'HTML' });
});

bot.launch();
```

---

## Лицензия

MIT © [naylour](https://github.com/naylour)
