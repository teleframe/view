# @teleframe/view

[English](./README.md) | **Русский**

[![npm version](https://img.shields.io/npm/v/@teleframe/view.svg)](https://www.npmjs.com/package/@teleframe/view)
[![JSR](https://jsr.io/badges/@teleframe/view)](https://jsr.io/@teleframe/view)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Bun](https://img.shields.io/badge/Bun-1.4+-black.svg)](https://bun.sh)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-0-brightgreen.svg)](./package.json)

**Zero-dependency компилятор JSX/TSX и функциональной разметки для Telegram-ботов.** Компилируйте классические `MessageEntity[]`, экранированный HTML и **Rich Messages** Bot API 10.5 через единый универсальный рантайм — в Bun, Node.js и Deno.

---

<!-- DEMO_SLOT: docs/assets/hero-rich-message.gif -->

> [!NOTE]
> **Скоро превью:** `docs/assets/hero-rich-message.gif` — Rich Message Bot API 10.5 с `<Table>`, раскрывающимся `<Details>`, чеклистом `<Checkbox>` и рядом кнопок `<ButtonRow>`.

## Хватит ловить баги форматирования в Telegram

Ручная склейка строк ломается в продакшне одними и теми же тремя способами:

```ts
// ❌ Хрупкие ручные строки
const text = `<b>${user.name}</b> 🚀 Заказ #${id}\n${longReport}`;
// 1. user.name = "John & Co <Dev>"  → 400 Bad Request: can't parse entities
// 2. "🚀" — 2 UTF-16 code units     → Ручные offset'ы сущностей сдвигаются и ломают стили
// 3. longReport > 4 096 символов    → Отказ Bot API или обрезка прямо посреди эмодзи
```

```tsx
// ✅ @teleframe/view — типобезопасно, экранировано, точно по UTF-16, с нарезкой на чанки
import { Bold, Br, renderChunks } from '@teleframe/view/native';

const chunks = renderChunks(
    <>
        <Bold>{user.name}</Bold> 🚀 Заказ #{id}
        <Br count={2} />
        {longReport}
    </>,
);
for (const { text, entities } of chunks) {
    await bot.api.sendMessage(chatId, text, { entities });
}
```

Каждый текстовый узел, атрибут, URL-схема, правило вложенности и лимит Bot API проверяются локально **до** отправки HTTP-запроса.

---

## Быстрый старт за 60 секунд

### 1. Установка

```bash
bun add @teleframe/view      # Bun
npm install @teleframe/view  # Node.js
deno add jsr:@teleframe/view # Deno / JSR
```

### 2. Подключите универсальный JSX-рантайм

Одна настройка в `tsconfig.json` включает **сразу** теги Native и Rich — **без pragma в каждом файле**:

```json
{
    "compilerOptions": {
        "jsx": "react-jsx",
        "jsxImportSource": "@teleframe/view"
    }
}
```

> **Без JSX?** Пропустите `tsconfig.json` и вызывайте функции в нижнем регистре (`bold()`, `link()`, `p()`, `button()`) в обычных `.ts` или `.js` файлах.

### 3. Импортируйте неймспейсы или подмодули

```tsx
import { Native, Rich } from '@teleframe/view';
// Либо напрямую из '@teleframe/view/native' и '@teleframe/view/rich'
```

---

## Модули

| Модуль          | Импорт                                         | Статус и назначение                                                                                      | Документация                                  |
| :-------------- | :--------------------------------------------- | :------------------------------------------------------------------------------------------------------- | :-------------------------------------------- |
| **`native`**    | `@teleframe/view` или `@teleframe/view/native` | Production-ready: классические `MessageEntity[]`, экранированный HTML, UTF-16 чанкинг                    | [Native Docs](./packages/native/README.ru.md) |
| **`rich`**      | `@teleframe/view/rich`                         | Bot API 10.5: `InputRichMessage` (`blocks[]`), Rich HTML, дедупликация `media[]`, черновики `<Thinking>` | [Rich Docs](./packages/rich/README.ru.md)     |
| **`keyboards`** | `@teleframe/view/keyboards`                    | 🚧 _В планах:_ сеточные Inline и Reply клавиатуры с типизированным `callback_data`                       | [Roadmap](./ROADMAP.ru.md)                    |
| **`widgets`**   | `@teleframe/view/widgets`                      | 🚧 _В планах:_ HTML-виджеты Bot API 10.4 (`<= 4096B deflate`)                                            | [Roadmap](./ROADMAP.ru.md)                    |

---

## Ключевые возможности

### 1. Нативные `MessageEntity[]` и HTML

Компилируйте одно дерево в точные UTF-16 `MessageEntity[]` или экранированный `parse_mode: 'HTML'` с проверкой длины (`1..4096` для сообщений, `0..1024` для подписей):

```tsx
import {
    Blockquote,
    Bold,
    Br,
    Code,
    Link,
    renderCaption,
    renderMessage,
} from '@teleframe/view/native';
import { toMessagePayload } from '@teleframe/view/native/helpers';

const message = (
    <>
        <Bold>Деплой завершён</Bold>
        <Br count={2} />
        Сервис: <Code>api-gateway</Code>
        <Br />
        <Blockquote expandable>Все 12 проверок прошли за 1.4с.</Blockquote>
        <Br />
        <Link href="https://status.example.com">Открыть дашборд</Link>
    </>
);

const { text, entities } = renderMessage(message); // проверяет 1..4096 UTF-16
const caption = renderCaption(<Bold>Релиз #482</Bold>); // проверяет 0..1024 UTF-16
const payload = toMessagePayload(message); // готово для sendMessage / editMessageText
```

### 2. Умное разбиение длинных сообщений на чанки

Разбивайте любые длинные деревья на чанки `<= 4096` UTF-16 без разрезания эмодзи (суррогатных пар), атомарных сущностей (`custom_emoji`, `date_time`) и границ форматирования:

```tsx
import { Bold, Br, renderChunks, renderHtmlChunks } from '@teleframe/view/native';

const chunks = renderChunks(
    <>
        <Bold>Журнал аудита</Bold>
        <Br count={2} />
        {veryLongMarkdownFreeText}
    </>,
    { maxLength: 4096, preferBoundaries: true },
);

// Или сразу в чанки Telegram HTML:
const htmlChunks = renderHtmlChunks(veryLongTree, { target: 'message' });
```

### 3. Rich Messages Bot API 10.5

При `"jsxImportSource": "@teleframe/view"` pragma не нужна. Собирайте структурированный `InputRichMessage` (`blocks[]`) или Rich HTML с автоматической дедупликацией `fileId` в `media[]`:

```tsx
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

const page = (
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
            <Checkbox checked>Pre-flight проверки схемы пройдены</Checkbox>
            <Checkbox>Уведомить канал релизов</Checkbox>
        </Details>
        <ButtonRow align="center">
            <Button type="url" style="primary" url="https://example.com/release/482">
                Открыть релиз
            </Button>
        </ButtonRow>
    </>
);

const rich_message = render(page); // { blocks: [...] } — без парсинга HTML на стороне Telegram
const { html, media } = renderHtml(page); // { html, media? } — дедупликация fileId
```

### 4. Потоковые AI / LLM-черновики с `<Thinking>`

Стримьте шаги рассуждения в `sendRichMessageDraft` с автоматическим троттлингом и diff-сравнением, а затем финализируйте тот же шаблон с автоматическим удалением `<Thinking>`:

<!-- DEMO_SLOT: docs/assets/ai-draft-streaming.gif -->

> [!NOTE]
> **Скоро превью:** `docs/assets/ai-draft-streaming.gif` — потоковый LLM-черновик с `<Thinking>`, плавно переходящий в финальное Rich Message.

```tsx
import { P, Thinking, renderFinal } from '@teleframe/view/rich';
import { createRichDraftStream } from '@teleframe/view/rich/helpers';

const stream = createRichDraftStream({
    minIntervalMs: 700,
    sendDraft: (draft_id, rich_message) =>
        bot.api.raw.sendRichMessageDraft({ chat_id: chatId, draft_id, rich_message }),
    sendFinal: (rich_message) => bot.api.raw.sendRichMessage({ chat_id: chatId, rich_message }),
});

const view = (answer: string) => (
    <>
        <Thinking>
            <P>Проверяем остатки и стоимость доставки...</P>
        </Thinking>
        <P>{answer}</P>
    </>
);

await stream.update(view('Формирую ответ...'));
await stream.complete(view('В наличии 3 позиции, готовы к отправке.'));
// Либо вызывайте renderFinal(view('...')) напрямую без контроллера потока.
```

### 5. Serverless и Edge-вебхуки

Возвращайте JSON-ответ для Telegram webhook прямо из Cloudflare Workers, Hono, Elysia или Deno Deploy без лишних клиентов:

```tsx
import { Bold } from '@teleframe/view/native';
import { toWebhookMessage } from '@teleframe/view/native/helpers';
import { H1, P } from '@teleframe/view/rich';
import { toRichWebhookMessage } from '@teleframe/view/rich/helpers';

// Ответ для классического sendMessage
export const handlePing = (chatId: number) =>
    Response.json(toWebhookMessage(chatId, <Bold>Понг!</Bold>));

// Ответ для sendRichMessage (Bot API 10.5)
export const handleStatus = (chatId: number) =>
    Response.json(
        toRichWebhookMessage(
            chatId,
            <>
                <H1>Статус системы</H1>
                <P>Все регионы работают штатно.</P>
            </>,
        ),
    );
```

<!-- DEMO_SLOT: docs/assets/in-place-page-nav.gif -->

> [!NOTE]
> **Скоро превью:** `docs/assets/in-place-page-nav.gif` — in-place навигация «Каждое сообщение — это страница» с `isSameMessage` / `isSameRichMessage`.

### 6. Pre-flight безопасность и типизированная иерархия ошибок

Все ошибки наследуются от `TeleframeError` с диагностическим контекстом (`scope`, `code`, `tagPath`, `actual`, `limit`) и кросс-realm брендами `Symbol.for`, поэтому проверки `instanceof` остаются изолированными и надёжными даже при нескольких копиях модуля:

```
TeleframeError
├── TelegramSecurityError   // запрещённые URL-схемы (javascript:, data:, vbscript:), небезопасные user ID, XSS-теги (<script>, <iframe>, <style>, ...)
├── TelegramValidationError // некорректные/отсутствующие пропсы, async-компоненты, неверные опции чанкинга
├── TelegramLimitError      // лимиты native UTF-16: сообщение (1..4096) или подпись (0..1024)
├── TelegramNestingError    // запрещённая вложенность (blockquote в blockquote, стили в code, Rich-теги в native)
├── RichLimitError          // 32 768 байт UTF-8, 500 блоков, глубина 16, 50 медиа, 20 колонок таблицы
└── RichValidationError     // неизвестные теги, неверная вложенность, <Thinking> без draft, RawHtml в режиме blocks
```

```tsx
import {
    Link,
    TelegramLimitError,
    TelegramNestingError,
    TelegramSecurityError,
    renderMessage,
} from '@teleframe/view/native';

try {
    renderMessage(<Link href="javascript:alert(1)">Нажми</Link>);
} catch (err) {
    if (err instanceof TelegramSecurityError) {
        console.error(err.code, err.tagPath); // 'SECURITY', 'a'
    } else if (err instanceof TelegramLimitError) {
        console.error(err.actual, err.limit);
    } else if (err instanceof TelegramNestingError) {
        console.error(err.message);
    }
}
```

---

## Производительность

Нулевые runtime-зависимости, однопроходная компиляция, bitmask-валидация вложенности без аллокаций в `native` и специализированный `emitMode` в `rich` (`render()` полностью пропускает генерацию HTML-строк).

<!-- BENCHMARK_TABLE_START -->

Измерено на Bun `1.4.4` (Linux x64), 5 независимых раундов, медианные значения (включён volatile sink против удаления мёртвого кода JIT):

| Сценарий                                       | Режим                |    Пропускная способность |     Латентность (медиана) |
| :--------------------------------------------- | :------------------- | ------------------------: | ------------------------: |
| Простой плоский (3 entity, dynamic JSX)        | `HTML`               |         `1,001,982 ops/s` |              `1.00 μs/op` |
| Простой плоский (3 entity, dynamic JSX)        | `ENTITIES`           |           `984,376 ops/s` |              `1.02 μs/op` |
| Простой плоский (сырой шаблон + `escapeHtml`)  | `BASELINE`           |        `12,894,507 ops/s` |              `0.08 μs/op` |
| Средний плоский (60 entity, dynamic JSX)       | `ENTITIES`           |            `40,314 ops/s` |             `24.81 μs/op` |
| Составной дашборд (dynamic JSX)                | `ENTITIES`           |           `162,311 ops/s` |              `6.16 μs/op` |
| Составной дашборд (dynamic JSX)                | `HTML`               |           `120,552 ops/s` |              `8.30 μs/op` |
| Ровно 4 096 UTF-16 символов (сообщение)        | `ENTITIES`           |         `1,736,271 ops/s` |              `0.58 μs/op` |
| Ровно 1 024 UTF-16 символа (подпись)           | `ENTITIES`           |         `2,768,526 ops/s` |              `0.36 μs/op` |
| Rich `<Thinking>` черновик (`draft: true`)     | `RICH_DRAFT`         |           `147,105 ops/s` |              `6.80 μs/op` |
| Rich `<Thinking>` финал (`renderFinal`)        | `RICH_FINAL`         |           `189,884 ops/s` |              `5.27 μs/op` |
| Rich медиа-галерея (дедупликация `fileId`)     | `RICH_HTML`          |            `58,314 ops/s` |             `17.15 μs/op` |
| Rich отчёт о релизе (таблица, details, кнопки) | `RICH` / `RICH_HTML` | `25,559` / `25,707 ops/s` |   `39.12` / `38.90 μs/op` |
| Rich таблица на 20 колонок                     | `RICH` / `RICH_HTML` |   `9,856` / `8,976 ops/s` | `101.47` / `111.41 μs/op` |

_Запустите `bun run benchmark`, чтобы измерить пропускную способность локально._
<!-- BENCHMARK_TABLE_END -->

---

## Дополнительно

- **Примеры и рецепты:** [`example/README.md`](./example/README.md) · [`example/recipes/`](./example/recipes/)
- **Документация Native:** [English](./packages/native/README.md) · [Русский](./packages/native/README.ru.md)
- **Документация Rich:** [English](./packages/rich/README.md) · [Русский](./packages/rich/README.ru.md)
- **Философия («Каждое сообщение — это страница»):** [English](./PHILOSOPHY.md) · [Русский](./PHILOSOPHY.ru.md)
- **Дорожная карта (`keyboards`, `widgets`):** [English](./ROADMAP.md) · [Русский](./ROADMAP.ru.md)

---

## Совместимость и разработка

- **`@teleframe/view/native`** — стабильный фундамент для `MessageEntity[]` и `parse_mode: 'HTML'`. В `render()` проверка длины opt-in; `renderMessage()`, `renderCaption()` и `renderChecked()` проверяют лимиты по умолчанию.
- **`@teleframe/view/rich`** — ориентирован на **Telegram Bot API 10.5** (`InputRichMessage` и Rich HTML), проверен schema-contract тестами.
- **Рантаймы** — чистый ESM без внешних runtime-зависимостей; протестировано в Bun, Node.js и Deno.

```bash
bun install
bun test               # Unit-тесты и проверка паритета экспортов в доках
bun run check          # Проверка TypeScript
bun run fmt:check      # Проверка форматирования
bun run build          # Сборка dist/ (чистый ESM + .d.ts)
bun run verify:release # Полный pre-release конвейер
```

## Лицензия

[MIT](./LICENSE)
