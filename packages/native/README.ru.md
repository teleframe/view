# Teleframe View — Native Engine (`@teleframe/view/native`)

🌐 [English](./README.md) | **Русский**

[![npm version](https://img.shields.io/npm/v/@teleframe/view.svg)](https://www.npmjs.com/package/@teleframe/view)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Bun](https://img.shields.io/badge/Bun-1.4+-black.svg)](https://bun.sh)
[![Tests](https://img.shields.io/badge/Tests-Passing-brightgreen.svg)](https://github.com/teleframe/view)

> Модуль нативной разметки Telegram Bot API в составе `@teleframe/view`. Компилирует декларативные JSX/TSX-компоненты и функциональные деревья без JSX в структуры `MessageEntity[]` и экранированный Telegram HTML.

<!-- МЕСТО ДЛЯ СКРИНКАСТА / DEMO GIF: замените путь к файлу на свою запись -->

> [!NOTE]
> **Демо-скринкаст:**
>
> ![Native Messages Demo](../../assets/native-demo.gif)

---

## Зачем нужен Native-движок?

Форматирование сообщений в Telegram Bot API вручную часто приводит к ошибкам:

- **Сдвиг смещений `MessageEntity`:** Telegram считает `offset` и `length` в **UTF-16 code units**. Эмодзи (🚀, 👨‍💻) занимают 2 единицы в UTF-16, из-за чего ручная нарезка строк сбивает разметку.
- **Ошибки `parse_mode: 'HTML'`:** неэкранированные `<`, `>`, `&` в пользовательском вводе вызывают `400 Bad Request: can't parse entities`.
- **Запрещённая вложенность:** Telegram отклоняет форматирование внутри `<code>`, вложенные цитаты `<blockquote>` и вложенные ссылки `<a>`.
- **Превышение лимитов:** сообщения длиннее 4 096 символов (или 1 024 для подписей к медиа) отклоняются API.

`@teleframe/view/native` решает это локально:

1. **Прямой компилятор `MessageEntity[]` (`render`):** собирает `{ text, entities }` с точными UTF-16 смещениями за один проход, без генерации и парсинга HTML.
2. **Экранированный HTML (`renderToString` / `renderHtml`):** автоматически экранирует текст и атрибуты для `parse_mode: 'HTML'`.
3. **Pre-flight валидация:** проверяет правила вложенности и лимиты длины (`validate: 'message'` или `validate: 'caption'`).
4. **Два стиля кода:** JSX (`<Bold>text</Bold>`) и функции без JSX (`bold('text')`), которые можно свободно смешивать.

---

## Быстрый старт

```bash
bun add @teleframe/view
```

### JSX/TSX

```tsx
import {
    Blockquote,
    Bold,
    Br,
    Code,
    Link,
    Time,
    User,
    render,
    renderToString,
} from '@teleframe/view/native';

const message = (
    <>
        <Bold>Уведомление</Bold>
        <Br count={2} />
        Пользователь: <User id={123456789}>Алексей</User>
        <Br />
        Код: <Code>npm run build</Code>
        <Br />
        Время: <Time date={new Date()} format="relative" />
        <Br />
        <Blockquote expandable>Подробности операции...</Blockquote>
        <Br />
        <Link href="https://example.com">Подробнее</Link>
    </>
);

// Вариант 1: MessageEntity[] (без parse_mode)
const { text, entities } = render(message, { validate: 'message' });
await bot.api.sendMessage(chatId, text, { entities });

// Вариант 2: Telegram HTML
const html = renderToString(message, { validate: 'message' });
await bot.api.sendMessage(chatId, html, { parse_mode: 'HTML' });
```

### Функциональный API без JSX

```ts
import { bold, br, code, italic, link, render } from '@teleframe/view/native';

const { text, entities } = render([
    bold('Статус: '),
    italic('Готово'),
    br(),
    code('OK 200'),
    br(),
    link('https://example.com', 'Открыть'),
]);
```

---

## Справочник компонентов

| Категория               | Компоненты                                                          | Функции                                                                  | Тег Telegram                                                               |
| :---------------------- | :------------------------------------------------------------------ | :----------------------------------------------------------------------- | :------------------------------------------------------------------------- |
| **Стилизация**          | `Bold`, `Italic`, `Underline`, `Strike`, `Strikethrough`, `Spoiler` | `bold`/`b`, `italic`/`i`, `underline`/`u`, `strike`/`s`/`del`, `spoiler` | `<b>`, `<i>`, `<u>`, `<s>`, `<tg-spoiler>`                                 |
| **Код**                 | `Code`, `Mono`, `Pre`, `CodeBlock`                                  | `code`, `mono`, `pre`, `codeblock`                                       | `<code>`, `<pre>`, `<pre><code class="language-...">`                      |
| **Ссылки и медиа-теги** | `Link`, `User`, `Emoji`, `Time`                                     | `link`/`a`, `user`, `emoji`, `time`                                      | `<a href="...">`, `<a href="tg://user?id=...">`, `<tg-emoji>`, `<tg-time>` |
| **Структура и raw**     | `Blockquote`, `Br`, `Break`, `NewLine`, `RawHtml`                   | `blockquote`, `br`, `rawHtml`                                            | `<blockquote>`, `<blockquote expandable>`, `\n` / `<br>`                   |

---

## Правила и безопасность

- **Вложенность:** внутри `<code>` и `<pre>` запрещены любые теги форматирования (кроме `<code class="language-...">` внутри `<pre>`); вложенные `<blockquote>` и вложенные `<a>` запрещены.
- **Схемы URL:** `<Link>` разрешает только `http:`, `https:`, `tg:`, `mailto:`, `tel:`. Схемы `javascript:`, `data:`, `vbscript:` выбрасывают `TelegramSecurityError`.
- **`RawHtml`:** явный escape hatch для доверенного HTML без автоматического экранирования.

## Лицензия

[MIT](../../LICENSE)
