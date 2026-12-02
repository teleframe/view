# `@teleframe/view/rich`

🌐 [English](./README.md) | **Русский**

[![npm version](https://img.shields.io/npm/v/@teleframe/view.svg)](https://www.npmjs.com/package/@teleframe/view)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

Декларативный JSX/TSX и функциональный движок разметки для **Telegram Bot API Rich Messages** (`sendRichMessage`, `sendRichMessageDraft`, `InputRichMessage`) без внешних runtime-зависимостей.

<!-- МЕСТО ДЛЯ СКРИНКАСТА / DEMO GIF: замените путь к файлу на свою запись -->

> [!NOTE]
> **Демо-скринкаст:**
>
> ![Rich Messages Demo](../../assets/rich-demo.gif)

---

## Зачем нужен `@teleframe/view/rich`?

В Telegram Rich Messages появились структурированные блоки (заголовки, таблицы с `colspan`/`rowspan`, раскрывающиеся `<details>`, LaTeX-формулы, медиа-коллажи, карты, ряды встроенных кнопок и потоковые черновики `<tg-thinking>`) со своими лимитами и правилами вложенности.

`@teleframe/view/rich` компилирует дерево за один проход через **Rich IR**:

- **Два формата на выходе из одного дерева:**
    - `render(tree, options?)` -> `InputRichMessage` (`blocks[]`) для прямой отправки в Bot API без серверного парсинга HTML.
    - `renderHtml(tree, options?)` -> `{ html, media? }` с автоматической дедупликацией `fileId` (`tg://<type>?id=<index>`).
    - `renderToString(tree, options?)` -> строка `html` (выбрасывает `RichValidationError`, если есть вложения с `fileId`).
- **Три стиля написания:** JSX-компоненты (`<H1>`, `<Button>`), типизированные строчные теги (`<h1>`, `<tg-button>`, а также короткие алиасы `<button>`, `<thinking>`) и чистые функции без JSX (`h1()`, `button()`).
- **Локальная pre-flight валидация:** заранее перехватывает неверную вложенность, ошибки режима `draft`, небезопасные URL и превышение лимитов (`32 768` байт UTF-8, `500` блоков, `16` уровней вложенности, `50` медиа, `20` колонок таблицы).

---

## Быстрый старт

```tsx
/** @jsxImportSource @teleframe/view/rich */
import { Bold, Button, ButtonRow, H1, P, Thinking, render, renderHtml } from '@teleframe/view/rich';

const draftView = (
    <>
        <Thinking>
            <P>Проверяю наличие и считаю итог...</P>
        </Thinking>
        <H1>Заказ #1042</H1>
        <P>
            Статус: <Bold>Подтверждён</Bold>
        </P>
        <ButtonRow align="center">
            <Button type="url" style="primary" url="https://t.me">
                Открыть Telegram
            </Button>
        </ButtonRow>
    </>
);

// Потоковый черновик (блок Thinking разрешён только при draft: true)
const draftPayload = render(draftView, { draft: true });

// Rich HTML + media[]
const htmlPayload = renderHtml(draftView, { draft: true });
```

### Строчные intrinsic-теги без компонентов-обёрток

Все теги Rich Messages (включая короткие алиасы без префикса `tg-`) типизированы в `JSX.IntrinsicElements`:

```tsx
/** @jsxImportSource @teleframe/view/rich */
import { renderHtml } from '@teleframe/view/rich';

const { html } = renderHtml(
    <>
        <h1>Отчёт</h1>
        <p>
            Формула: H<sub>2</sub>O, выделение: <mark>99.9%</mark>
        </p>
        <table bordered>
            <caption>Метрики</caption>
            <tr>
                <th>Метрика</th>
                <th>Значение</th>
            </tr>
            <tr>
                <td>Задержка</td>
                <td>12 ms</td>
            </tr>
        </table>
        <button-row align="right">
            <button type="callback_data" data="refresh" style="primary">
                Обновить
            </button>
        </button-row>
    </>,
);
```

---

## Справочник компонентов

| Категория              | Компоненты                                                                                                                       | Функции                                                                                                                                                                      | Intrinsic-теги                                                                                                                                                                                               |
| :--------------------- | :------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Заголовки и текст**  | `H1`–`H6`, `P`, `Hr`, `Footer`, `Blockquote`, `Aside`, `Cite`, `Ul`, `Ol`, `Li`, `Mark`, `Sub`, `Sup`                            | `h1`–`h6`, `p`, `hr`, `footer`, `blockquote`, `aside`, `cite`, `ul`, `ol`, `li`, `mark`, `sub`, `sup`                                                                        | `<h1>`–`<h6>`, `<p>`, `<hr>`, `<footer>`, `<blockquote>`, `<aside>`, `<cite>`, `<ul>`, `<ol>`, `<li>`, `<mark>`, `<sub>`, `<sup>`                                                                            |
| **Базовые инлайн**     | `Bold`, `Italic`, `Underline`, `Strike`, `Spoiler`, `Code`, `Pre`, `CodeBlock`, `Emoji`, `Time`, `User`, `Link`, `Br`, `RawHtml` | `bold`/`b`, `italic`/`i`, `underline`/`u`, `strike`/`s`/`del`, `spoiler`, `code`, `pre`, `codeBlock`/`codeblock`, `emoji`, `time`, `user`, `link`/`a`, `br`, `rawHtml`/`raw` | `<b>`, `<i>`, `<u>`, `<s>`, `<tg-spoiler>`/`<spoiler>`, `<code>`, `<pre>`, `<tg-emoji>`/`<emoji>`, `<tg-time>`/`<time>`, `<a>`, `<br>`                                                                       |
| **Медиа**              | `Img`, `Video`, `Audio`, `Voice`, `Animation`, `Document`, `Figure`, `Figcaption`                                                | `img`, `video`, `audio`, `voice`, `animation`, `tgDocument`, `figure`, `figcaption`                                                                                          | `<img>`, `<video>`, `<audio>`, `<tg-voice>`/`<voice>`, `<tg-animation>`/`<animation>`, `<tg-document>`/`<document>`, `<figure>`, `<figcaption>`                                                              |
| **Кнопки и черновики** | `ButtonRow`, `Button`, `Thinking`                                                                                                | `buttonRow`, `button`, `thinking`                                                                                                                                            | `<tg-button-row>`/`<button-row>`, `<tg-button>`/`<button>`, `<tg-thinking>`/`<thinking>`                                                                                                                     |
| **Таблицы**            | `Table`, `Tr`, `Th`, `Td`, `Caption`                                                                                             | `table`, `tr`, `th`, `td`, `caption`                                                                                                                                         | `<table>`, `<tr>`, `<th>`, `<td>`, `<caption>`                                                                                                                                                               |
| **Расширенные**        | `Details`, `Summary`, `Math`, `MathBlock`, `Collage`, `Slideshow`, `Map`, `Anchor`, `Reference`                                  | `details`, `summary`, `math`, `mathBlock`, `collage`, `slideshow`, `map`, `anchor`, `reference`                                                                              | `<details>`, `<summary>`, `<tg-math>`/`<math>`, `<tg-math-block>`/`<math-block>`, `<tg-collage>`/`<collage>`, `<tg-slideshow>`/`<slideshow>`, `<tg-map>`/`<map>`, `<a name>`, `<tg-reference>`/`<reference>` |

### Сопоставление тегов Telegram (`tg-*`), коротких алиасов и компонентов

Для каждого тега `tg-*` в JSX доступен короткий intrinsic-алиас без префикса `tg-`:

| Тег Telegram      | Короткий алиас в JSX | Компонент     | Функция        |
| :---------------- | :------------------- | :------------ | :------------- |
| `<tg-button-row>` | `<button-row>`       | `<ButtonRow>` | `buttonRow()`  |
| `<tg-button>`     | `<button>`           | `<Button>`    | `button()`     |
| `<tg-thinking>`   | `<thinking>`         | `<Thinking>`  | `thinking()`   |
| `<tg-spoiler>`    | `<spoiler>`          | `<Spoiler>`   | `spoiler()`    |
| `<tg-emoji>`      | `<emoji>`            | `<Emoji>`     | `emoji()`      |
| `<tg-time>`       | `<time>`             | `<Time>`      | `time()`       |
| `<tg-voice>`      | `<voice>`            | `<Voice>`     | `voice()`      |
| `<tg-animation>`  | `<animation>`        | `<Animation>` | `animation()`  |
| `<tg-document>`   | `<document>`         | `<Document>`  | `tgDocument()` |
| `<tg-math>`       | `<math>`             | `<Math>`      | `math()`       |
| `<tg-math-block>` | `<math-block>`       | `<MathBlock>` | `mathBlock()`  |
| `<tg-collage>`    | `<collage>`          | `<Collage>`   | `collage()`    |
| `<tg-slideshow>`  | `<slideshow>`        | `<Slideshow>` | `slideshow()`  |
| `<tg-map>`        | `<map>`              | `<Map>`       | `map()`        |
| `<tg-reference>`  | `<reference>`        | `<Reference>` | `reference()`  |

```tsx
// 1. JSX-компоненты
<ButtonRow align="center">
    <Button type="callback_data" data="ok" style="success">Подтвердить</Button>
</ButtonRow>

// 2. Теги Telegram (tg-*)
<tg-button-row align="center">
    <tg-button type="callback_data" data="ok" style="success">Подтвердить</tg-button>
</tg-button-row>

// 3. Короткие intrinsic-алиасы без tg-
<button-row align="center">
    <button type="callback_data" data="ok" style="success">Подтвердить</button>
</button-row>
```

---

## Лимиты и валидация

| Лимит               | Значение                                                  | Ошибка                             |
| :------------------ | :-------------------------------------------------------- | :--------------------------------- |
| Размер UTF-8        | `32 768` байт                                             | `RichLimitError` (`utf8_bytes`)    |
| Количество блоков   | `500` блоков                                              | `RichLimitError` (`blocks`)        |
| Глубина вложенности | `16` уровней                                              | `RichLimitError` (`nesting`)       |
| Медиавложения       | `50` элементов (`url` + уникальные `(mediaType, fileId)`) | `RichLimitError` (`media`)         |
| Колонки таблицы     | `20` колонок (с учётом `colspan` и `rowspan`)             | `RichLimitError` (`table_columns`) |

- **`RawHtml`:** поддерживается в `renderHtml()` / `renderToString()` (длина учитывается в `32 768` байтах). В `render()` (`blocks`) запрещён и выбрасывает `RichValidationError`.
- **`Thinking`:** разрешён только на верхнем уровне при `draft: true`.
- **URL:** `<Link>` разрешает `http:`, `https:`, `tg:`, `mailto:`, `tel:` и `#anchor`; `javascript:`, `data:`, `vbscript:` вызывают `RichValidationError`. Медиа `url` принимает только `http:` и `https:`.
