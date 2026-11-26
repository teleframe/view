# Поддержка Telegram Rich Messages (`@teleframe/view/rich`) и выделение `packages/core`

- **Author:** naylour
- **Status:** Draft
- **Date:** 2026-11-28

---

## Overview

Дизайн описывает добавление поддержки **Telegram Bot API Rich Messages** ([документация Bot API 10.1/10.2](https://core.telegram.org/bots/api#rich-messages): `sendRichMessage`, `sendRichMessageDraft`, `InputRichMessage`) в пакет `@teleframe/view/rich` (`packages/rich`), выделение общей формат-независимой логики во внутренний модуль `packages/core` и удаление из `packages/native` виртуальных компонентов (`P`/`Paragraph`, `List`/`Ul`/`Ol`/`Li`, `Divider`/`Hr`, `ProgressBar`, `Each`, `Show`), оставляя только нативные теги Telegram и их прямые алиасы (`User`, `Mono`, `CodeBlock`, `Br`).

Оба модуля (`packages/native` и `packages/rich`) имеют `"private": true`, сохраняют нулевые внешние runtime-зависимости, поддерживают JSX/TSX и функциональный API без JSX, и поставляются через единый публикуемый корневой пакет `@teleframe/view` для npm и JSR/Deno (подпути `./native`, `./rich`, а также пространства имён `Native`/`native`, `Rich`/`rich`).

## The Problem

1. **Отсутствие поддержки Rich Messages**: в Telegram Bot API 10.1/10.2 появился отдельный формат сообщений `InputRichMessage` с заголовками, параграфами, списками (включая чекбоксы), таблицами, формулами, медиаблоками, коллажами, встроенными кнопками и потоковыми черновиками (`tg-thinking`). Текущий `@teleframe/view` покрывает только обычные `sendMessage` (`MessageEntity[]` и Telegram HTML с лимитом 4096 UTF-16).
2. **Конфликт виртуальных компонентов в `native` с нативными Rich-тегами**: в `packages/native` компоненты `Paragraph`/`P`, `List`/`Ul`/`Ol`/`Li`, `Divider`/`Hr`, `ProgressBar`, `Each` и `Show` не соответствуют тегам Telegram (эмулируются текстовыми символами `\n\n`, `• `, `—`, `▓░` или реализуют UI-обёртки). При переходе к Rich Messages, где `<p>`, `<ul>`, `<ol>`, `<li>`, `<hr/>` являются нативными тегами и блоками Telegram, наличие таких виртуальных компонентов в `native` создаёт коллизию имён и неоднозначность.
3. **Дублирование базовой логики**: работа с датами (`normalizeTimestamp`, `normalizeTimeFormat`), экранирование (`escapeHtml`, `escapeAttr`, `isValidUrl`), обход дерева элементов (`resolveTree`), базовые классы ошибок и чистые фабрики элементов нужны и в `native`, и в `rich`. Без общего `core`-слоя код придётся дублировать либо создавать зависимость `rich` на `native`.

## Goals

- Выделить общий внутренний zero-dependency слой `packages/core` (`"private": true`, без публикации и без экспорта `./core`; используется внутри `native` и `rich` для общих фабрик элементов, дат, экранирования, URL-валидации, `resolveTree` и базовых классов ошибок TeleFrame).
- Удалить из `packages/native` виртуальные компоненты (`P`/`Paragraph`, `List`/`Ul`/`Ol`/`Li`, `Divider`/`Hr`, `ProgressBar`, `Each`, `Show`), оставив только нативные теги Telegram и их прямые алиасы (`User`, `Mono`, `CodeBlock`, `Br`).
- Реализовать `@teleframe/view/rich` (`packages/rich`) с двумя таргетами из единого промежуточного представления (**Rich IR**):
    - `render()` -> `InputRichMessage` с массивом `blocks: InputRichBlock[]`;
    - `renderHtml()` -> `{ html: string, media?: InputRichMessageMedia[] }`, `renderToString()` -> `string`.
- Поддержать `RawHtml` в HTML-режиме (`renderHtml()` / `renderToString()`), а в `render()` (`blocks`) отклонять его с `RichValidationError`, направляя на `renderHtml()` или JSX-компоненты.
- Поддержать потоковые черновики (`sendRichMessageDraft`, `<TgThinking>` / `<tg-thinking>`) через явный флаг режима (`draft?: boolean`, по умолчанию `false`) без скрытых таймеров.
- Реализовать локальную валидацию лимитов и матрицы правил по спецификации Telegram Bot API 10.1/10.2 для поддерживаемых блоков (`32 768` байт UTF-8, `500` блоков, `16` уровней вложенности, `50` медиа, `20` колонок таблицы с учётом `colspan`/`rowspan`) через собственные ограничители пакета `rich` (без разбора содержимого `RawHtml` в HTML-режиме).
- Обеспечить сборку и публикацию единого пакета `@teleframe/view` в npm и JSR/Deno с подпутями `./native` и `./rich` без коллизий типов (`TS2308`).
- Разбить внедрение на 2 этапа: Этап 1 (ядро, очистка `native`, базовые Rich-блоки, текст, медиа через `url`/`fileId`, кнопки, `tg-thinking`, `RawHtml`, базовая валидация) и Этап 2 (таблицы, формулы, коллажи/слайдшоу/карты, `details`, якоря/`TgReference`, чекбоксы и атрибуты списков, матрица вложенности).

## Non-Goals

- Поддержка Telegraph (`telegra.ph`).
- Внешние inline-клавиатуры (`reply_markup`), роутеры коллбэков и интерактивная пагинация (будущие подпакеты `@teleframe/view/widgets` и `@teleframe/view/keyboards`).
- Генерация Rich Markdown на выходе (только `blocks` и `html` + `media`).
- Обратная совместимость для удаляемых виртуальных компонентов `native` (`P`, `List`, `Divider`, `ProgressBar`, `Each`, `Show`).
- Поддержка пропа `attach` (локальные файлы / буферы `Blob` / `Uint8Array`) для медиа — откладывается на последующую итерацию; в рамках этого дизайна разрешены только `url` и `fileId`.

## Open Questions

Открытых вопросов нет (способы подсчёта лимитов UTF-8 и политика `RawHtml` зафиксированы в `Technical Plan (Architecture)`).

## Critical User Journeys (CUJs)

### CUJ 1: Отправка структурированной статьи через `blocks` (`render()`)

- **Given**: Разработчик настроил `jsxImportSource: "@teleframe/view/rich"` (или использует функциональные хелперы из `Rich`).
- **When**: Вызывается `render(<><H1>Заголовок</H1><P>Текст</P><Blockquote>Цитата<Cite>Автор</Cite></Blockquote><TgButtonRow><TgButton type="url" url="https://t.me">Открыть</TgButton></TgButtonRow></>)` в пределах 32 768 байт UTF-8 и 500 блоков.
- **Then**: `render()` за один проход строит Rich IR, проверяет лимиты и вложенность, и возвращает объект `InputRichMessage` (`{ blocks: [...] }`) для передачи в `sendRichMessage` без серверного HTML-парсинга.

### CUJ 2: Отправка Rich HTML с медиа по `fileId` и дедупликацией (`renderHtml()`)

- **Given**: Дерево содержит два блока `<Img fileId="AgAC..." />`, ссылающихся на один и тот же `file_id`, и один `<Video url="https://..." />`.
- **When**: Вызывается `renderHtml(tree)`.
- **Then**: Возвращается `{ html, media }`, где одинаковый `file_id` дедуплицирован в одну запись `InputRichMessageMedia` (не тратя лишний слот из лимита 50), а `html` содержит ссылку `tg://photo?id=0`. При вызове `renderToString(tree)` с `fileId` выбрасывается `RichValidationError`, так как строковый результат не содержит поле `media`.

### CUJ 3: Стриминг черновика (`sendRichMessageDraft`) с `<TgThinking>`

- **Given**: Бот стримит ответ пользователю и оборачивает промежуточные рассуждения в `<TgThinking>`.
- **When**: Вызывается `render(tree, { draft: true })`.
- **Then**: Валидатор разрешает `<tg-thinking>` и возвращает `InputRichMessage`. Если то же дерево передать в `render(tree)` (где `draft` по умолчанию `false`), валидатор выбрасывает `RichValidationError` до отправки в Telegram API.

### CUJ 4: Совместное использование `Native` и `Rich` в одном проекте

- **Given**: В одном боте обычные короткие ответы рендерятся через `Native.render()`, а статьи — через `Rich.render()`.
- **When**: Разработчик импортирует `{ Native, Rich } from '@teleframe/view'` (или из подпутей `@teleframe/view/native` и `@teleframe/view/rich`).
- **Then**: Оба модуля работают без конфликта имён и `JSX`-пространств; общие примитивы (`Bold`, `Code`, `Time`, `User`, `Link`) из `core` работают в обоих генераторах по правилам своего таргета, а виртуальные компоненты (`P`, `Divider`, `List`, `ProgressBar`, `Each`, `Show`) отсутствуют.

## Technical Plan (Architecture)

### 1. Модульная структура и границы зависимостей

Архитектура разделяется на три модуля с однонаправленными зависимостями и нулевыми внешними runtime-зависимостями:

```mermaid
flowchart TD
    Root["@teleframe/view (src/index.ts: Native, Rich, default native)"]
    Native["@teleframe/view-native (packages/native)"]
    Rich["@teleframe/view-rich (packages/rich)"]
    Core["internal core (packages/core)"]

    Root --> Native
    Root --> Rich
    Native --> Core
    Rich --> Core
```

- **`packages/core` (внутренний модуль, `"private": true`)**: никогда не публикуется на npm или JSR, без публичного экспорта `./core`; исключается из `discoverPackages()` в `scripts/build/packages.ts` и инлайнится в JS-бандлы при сборке каждого entrypoint (`dist/index.js`, `dist/native/index.js`, `dist/rich/index.js`). Для `.d.ts` деклараций `declarations.ts` копирует типы `core` в `dist/_core/`, переписывая импорты `@core` через `relative(fileDir, target)`. Содержит формат-независимые контракты без таргет-валидации:
    - `TeleframeError` (базовый класс ошибок с маркером `Symbol.for('teleframe.error')` и `static [Symbol.hasInstance]` для корректной работы `instanceof` между копиями/бандлами) и `TelegramSecurityError`;
    - HTML/атрибутное экранирование и проверка схем URL (`escapeHtml`, `escapeAttr`, `isValidUrl(url, { allowFragment? })`, `ALLOWED_URL_SCHEMES`, `normalizeInteger`);
    - утилиты времени (`normalizeTimestamp`, `normalizeTimeFormat`, `TIME_FORMAT_ALIASES`);
    - общий резолвер дерева `resolveTree(node, { propKeys?, maxDepth? })` (обходит `children` и указанные JSX-пропсы вроде `summary`, `caption`, с защитой от бесконечной рекурсии `maxDepth = 64` по умолчанию, отдельной от 16-уровневого лимита Telegram);
    - общий интерфейс/контракт ограничителей и типы элементов (`TeleframeElement`, `RAW_HTML_TYPE = Symbol.for('teleframe.raw_html')`), а также чистые фабрики общих примитивов (`Bold`, `Italic`, `Underline`, `Strike`, `Spoiler`, `Code`, `Pre`, `CodeBlock`, `Emoji`, `Time`, `User`, `Link`, `RawHtml`, `Br`). Ограничения и константы (`4096` UTF-16, запрет `#anchor` в `Link` для `native`; `32 768` UTF-8 байт, `allowFragment: true` для `rich`) реализуются и проверяются локально внутри генераторов и валидаторов каждого пакета (`render()`, `renderHtml()`, `renderToString()`).
- **`packages/native` (`"private": true`)**: удаляются виртуальные компоненты (`components/paragraph`, `components/list`, `components/divider`, `components/progress`, `components/each`, `components/show`) и соответствующие ветки в `render-html.ts` / `entities/compiler.ts`. Остаются только нативные теги Telegram и их прямые алиасы (`User`, `Mono`, `CodeBlock`, `Br`), импортируемые из `packages/core`. Генератор и валидатор `native` применяют классические правила Telegram (`4096` UTF-16, запрет `#anchor` в `Link`). Поставляется через `@teleframe/view/native` (и корневой `@teleframe/view`).
- **`packages/rich` (`"private": true`)**: имеет собственный `jsx-runtime.ts`, `jsx-dev-runtime.ts` и `JSX.IntrinsicElements` (`@teleframe/view/rich/jsx-runtime`), чтобы типы тегов `p`, `hr`, `ul`, `ol`, `li`, `table`, `tg-button`, `tg-thinking` не конфликтовали с `native`. Зависимости `Rich -> Native` нет: совместимые примитивы (`Bold`, `Italic`, `Underline`, `Strike`, `Spoiler`, `Code`, `Pre`, `CodeBlock`, `Emoji`, `Time`, `User`, `Link`, `RawHtml`, `Br`) реэкспортируются из `packages/core`, а генератор и валидатор `rich` применяют собственные константы и правила Rich Messages (включая `allowFragment: true` для `Link`). Поставляется через `@teleframe/view/rich` (и пространство имён `Rich` в `@teleframe/view`).

### 2. Единое промежуточное представление (Rich IR) и два таргета

Чтобы функциональные компоненты вычислялись ровно один раз, `packages/rich` компилирует дерево в **Rich IR** за один проход:

```text
JSX / Functional Tree
   │
   ▼  resolveTree() (однократное вычисление компонентов и пропсов, maxDepth = 64)
   │
   ▼  buildRichIR() + RichValidator (лимиты, глубина, матрица вложенности, draft-режим)
   │
   ├──► toInputRichMessage(ir)  ──► InputRichMessage { blocks: InputRichBlock[], is_rtl?, skip_entity_detection? }
   │
   └──► toRichHtml(ir)          ──► { html: string, media?: InputRichMessageMedia[] }
                                    (renderToString() возвращает string и падает, если media не пуст)
```

- **`render(node, options?)`**: возвращает `InputRichMessage` с массивом `blocks` (типы Telegram Bot API 10.1/10.2: `InputRichBlockParagraph`, `InputRichBlockSectionHeading`, `InputRichBlockPreformatted`, `InputRichBlockFooter`, `InputRichBlockDivider`, `InputRichBlockList`, `InputRichBlockBlockQuotation`, `InputRichBlockExpandableBlockQuotation`, `InputRichBlockPullQuotation` от `<Aside>`, `InputRichBlockButtons`, `InputRichBlockPhoto`/`Video`/`Audio`/`Document`/`VoiceNote`/`Animation`, `InputRichBlockThinking`, а на Этапе 2 — `InputRichBlockTable`, `InputRichBlockMathematicalExpression`, `InputRichBlockCollage`, `InputRichBlockSlideshow`, `InputRichBlockDetails`, `InputRichBlockMap`, `InputRichBlockAnchor`; инлайн-тег `TgReference` маппится в `RichTextReference`, а не в отдельный блок). На Этапе 1 поддерживает медиа через `url` и `fileId`; любой `attach` на Этапе 1 отклоняется с `RichValidationError` (поддержка локальных загрузок `attach` откладывается на следующий шаг). Поля `isRtl` (`is_rtl`) и `skipEntityDetection` (`skip_entity_detection`) передаются в `InputRichMessage` как опциональные флаги (по умолчанию `undefined`).
- **`renderHtml(node, options?)`**: возвращает `{ html: string, media?: InputRichMessageMedia[] }`. Если медиа переданы только через HTTP/HTTPS URL, поле `media` опускается.
- **`renderToString(node, options?)`**: обёртка над `renderHtml()`, возвращающая `string`. Если в дереве присутствуют медиа с `fileId` (или `attach`), выбрасывает `RichValidationError` с указанием использовать `renderHtml()`.
- **Опция `draft?: boolean`** (по умолчанию `false`): поддерживается в `render()` и `renderHtml()`/`renderToString()` без скрытых таймеров и состояния. При `draft !== true` наличие `<TgThinking>` / `<tg-thinking>` вызывает `RichValidationError`; при `draft: true` блок `<TgThinking>` разрешён только на верхнем уровне и не может содержать вложенный `<TgThinking>`.

### 3. Медиа, дедупликация и `RawHtml`

- **Раздельные пропы медиа**: компоненты `<Img>`, `<Video>`, `<Audio>`, `<Voice>`, `<Animation>`, `<Document>` (lowercase-хелпер `tgDocument`, чтобы не конфликтовать с глобальным `document` в DOM/браузере) принимают взаимоисключающие пропы источника: `url` (проверка схемы `http:` / `https:`) или `fileId` (строковый `file_id` Telegram) на Этапе 1; проп `attach` (локальные файлы / буферы) на Этапе 1 отклоняется с `RichValidationError` и переносится в следующий этап. Общий проп `src` не используется, чтобы невалидные URL не маскировались под `file_id`.
- **Дедупликация `media[]` и учёт лимита**: при сборке `RichIR` вложения с `fileId` дедуплицируются по составному ключу `(mediaType, fileId)` (подставляется `tg://<type>?id=<index>` с индексом элемента в `media[]`), регистрируясь в `InputRichMessageMedia[]` один раз. В общий лимит `50` медиавложений входят все медиа в документе: и `url`-вложения, и уникальные `fileId` после дедупликации.
- **`RawHtml`**: поддерживается в `renderHtml()` / `renderToString()` как trusted escape hatch (строка пропускается напрямую с учётом её длины в локальном лимите `32 768` байт UTF-8). В `render()` (`blocks`-режим) `RawHtml` запрещён и выбрасывает `RichValidationError` с указанием использовать `renderHtml()` или JSX-компоненты, чтобы не встраивать HTML-парсер в zero-dependency ядро.

### 4. Валидатор Rich Messages и иерархия ошибок

По аналогии с `packages/native/lib/validation/`, модуль `packages/rich/lib/validation/` реализует собственные ограничители и матрицу правил из [Telegram Bot API Rich Messages](https://core.telegram.org/bots/api#rich-messages):

- **Лимиты**:
    - `32 768` байт UTF-8 (`TextEncoder().encode(...).length`): в `renderHtml()` считается по итоговой HTML-строке (включая `RawHtml`), а в `render()` (`blocks`) — как сумма UTF-8 байт текста всех текстовых блоков, заголовков, подписей, ячеек таблиц, `alt`-текста `tg-emoji` и исходника формул;
    - `500` блоков: суммарно все блоки верхнего уровня + контейнеры (`ul`, `ol`, `table`, `blockquote`, `details`, `collage`, `slideshow`) + вложенные элементы (`li`, строки `tr`, дочерние блоки внутри цитат и `details`);
    - `16` уровней вложенности блоков и форматирования;
    - `50` медиавложений (все `url`-вложения + уникальные `(mediaType, fileId)` после дедупликации);
    - `20` колонок в таблице (с расчётом `colspan` и активных `rowspan`).
- **Ошибки**: `RichLimitError` и `RichValidationError` наследуются от `TeleframeError` (из `packages/core`). `RichLimitError` несёт поля `limitType` (`'utf8_bytes' | 'blocks' | 'nesting' | 'media' | 'table_columns'`), `actual`, `limit`, `blockIndex`, `mediaIndex`, `tagPath`; `RichValidationError` несёт контекст нарушения (`blockIndex`, `mediaIndex`, `tagPath`).

### 5. Сборка, экспорты и пространства имён

- **Корневой `package.json` и `deno.json`**: добавляются `exports` для `./rich`, `./rich/jsx-runtime`, `./rich/jsx-dev-runtime` (наравне с `./native` и корнем), а корневой `deno.json` включает `packages/core/lib` и `packages/rich/lib` в `publish.include` и `imports`. Внутренние `packages/core`, `packages/native` и `packages/rich` остаются с `"private": true` и отдельно на npm/JSR не публикуются.
- **`src/index.ts` и `scripts/build/declarations.ts`**: `src/index.ts` сохраняет плоский `export * from '../packages/native/lib'` для обратной совместимости и экспортирует пространства имён `native`/`Native` и `rich`/`Rich`. `declarations.ts` перестаёт генерировать слепой `export *` для каждого пакета из `packages/*` (чтобы не вызывать `TS2308` при пересечении `render` / `renderToString` между `native` и `rich`), копирует `.d.ts` `core` в `dist/_core/` (инлайня JS и не публикуя `core`), и переписывает `@core` через `relative()`.
- **Нейминг**: в `README.md` упоминание `@teleframe/view/richtext` заменяется на `@teleframe/view/rich`.

## Alternatives Considered

### Alternative A: Использовать `jsx-runtime.ts` и `render-html.ts` из `packages/native` напрямую

- **Pros**: Не нужно создавать `packages/core` и отдельный `jsx-runtime` для `packages/rich`.
- **Cons**: `packages/native` ограничен классическими лимитами `4096` UTF-16, 17 тегами (`TELEGRAM_ALLOWED_TAGS`) и трансформациями вроде `<user>` / `<mono>`. Совмещение `native` и `rich` в одном `JSX.IntrinsicElements` ломает типизацию общих имён тегов (`<p>`, `<hr>`, `<ul>`, `<table>`).
- **Trade-off & Decision**: Общие формат-независимые примитивы выносятся во внутренний `packages/core`, а `packages/rich` получает изолированный `jsx-runtime` и собственный валидатор.

### Alternative B: Поддерживать только один таргет вывода (только `InputRichBlock[]` или только Rich HTML)

- **Pros**: Сокращает объём компилятора и тестов за счёт отказа от второго таргета.
- **Cons**: Проекты на Telegram Bot API используют как прямой AST `blocks` (для программной сборки и кэширования без серверного HTML-парсинга), так и `html` + `media[]` (для шаблонов и `RawHtml`), поэтому отказ от одного из таргетов делает библиотеку неполной.
- **Trade-off & Decision**: Поддерживаются оба таргета, а дублирование логики и повторный вызов компонентов устраняются через однопроходный `Rich IR`.

### Alternative C: Плоский реэкспорт символов `rich` из корня `@teleframe/view`

- **Pros**: Позволяет импортировать всё из одного корневого модуля.
- **Cons**: Символы `render`, `renderToString`, `renderHtml`, `Blockquote` конфликтуют с `native`, вызывая ошибку `TS2308` при генерации деклараций.
- **Trade-off & Decision**: В корневом `src/index.ts` сохраняется плоский экспорт `native` и добавляются пространства имён `Native` и `Rich`, а прямой плоский импорт Rich доступен через `@teleframe/view/rich`.

### Alternative D: Сохранить виртуальные компоненты (`P`, `List`, `Divider`, `ProgressBar`, `Each`, `Show`) в `packages/native`

- **Pros**: Не требует удаления существующих компонентов в `packages/native`.
- **Cons**: Одноимённые компоненты (`P`, `Ul`, `Ol`, `Hr`) в `native` эмулируются текстом (`\n\n`, `• `, `—`), а в `rich` являются нативными тегами Telegram, а `Each`/`Show` дублируют стандартные `.map()` и тернарные операторы JS/TSX.
- **Trade-off & Decision**: `packages/native` очищается от виртуальных компонентов и отражает только нативные теги Telegram и их прямые алиасы (`User`, `Mono`, `CodeBlock`, `Br`).

---

## Non-Functional Requirements

- **Zero Runtime Dependencies**: `packages/core`, `packages/native` и `packages/rich` не имеют внешних runtime-зависимостей (совместимость с Bun, Node.js, Deno).
- **Security & URL Whitelisting**: В `packages/core`, `packages/native` и `packages/rich` сохраняется белый список URL-схем (`http:`, `https:`, `tg:`, `mailto:`, `tel:` — плюс `#anchor` для внутренних ссылок в Rich), блокирующий `javascript:`, `data:` и `vbscript:` через `TelegramSecurityError`. Для медиа с `url` разрешены только `http:` и `https:`.
- **Performance (Draft Streaming)**: В режиме `draft: true` для `sendRichMessageDraft` рендеринг остаётся синхронным и stateless за один проход дерева без скрытых таймеров.
- **Release & Version Parity**: Версии в `package.json`, `deno.json`, `packages/native/package.json`, `packages/rich/package.json` и `.release-please-manifest.json` проверяются в `scripts/verify-release.ts` (сам bump версии выполняется через `release-please` и вручную не правится).

---

## Risks & Mitigations

- **Breaking change в `packages/native`**: удаление `Paragraph`/`P`, `List`/`Ul`/`Ol`/`Li`, `Divider`/`Hr`, `ProgressBar`, `Each`, `Show` ломает существующих пользователей этих компонентов и примеры в `example/`. **Митигация**: фиксация breaking change в commit history (Conventional Commits `feat!:` / `BREAKING CHANGE:` для автоматического bump через `release-please`), обновление `example/` и `tests/deno.test.tsx`.
- **Ограничения `RawHtml` в `renderHtml()`**: прямой проброс строки HTML не проверяет внутренние теги/ссылки. **Митигация**: явное документирование `RawHtml` как trusted escape hatch в `renderHtml()`/`renderToString()` с учётом длины в лимите `32 768` байт UTF-8 и строгий запрет `RawHtml` в `render()` (`blocks`-режим, выброс `RichValidationError`).
- **Эволюция Telegram Bot API 10.x**: добавление новых полей или изменение лимитов в будущих версиях API. **Митигация**: изоляция схемы блоков и матрицы правил в `packages/rich/lib/types.ts` и `packages/rich/lib/validation/`.

---

## Detailed Implementation Plan

### Target Files to Create / Modify / Delete

#### Блок A: Выделение внутреннего `packages/core` (Этап 1)

1.  `packages/core/package.json` (Create) — Внутренний манифест (`"name": "@teleframe/view-core"`, `"private": true`, zero runtime dependencies).
2.  `packages/core/tsconfig.json` (Create) — Конфигурация TypeScript, наследующая корневой `tsconfig.json`.
3.  `packages/core/lib/errors.ts` (Create) — Новый базовый класс `TeleframeError` (с маркером `Symbol.for('teleframe.error')` и `static [Symbol.hasInstance]`) и `TelegramSecurityError` (перенесено из `packages/native/lib/sanitizer/escape.ts`).
4.  `packages/core/lib/sanitizer.ts` (Create) — `escapeHtml`, `escapeAttr`, `normalizeInteger`, `ALLOWED_URL_SCHEMES`, `isValidUrl(url, { allowFragment? })` (перенесено из `packages/native/lib/sanitizer/escape.ts`).
5.  `packages/core/lib/time.ts` (Create) — `TIME_FORMAT_ALIASES`, `TELEGRAM_TIME_FORMAT_REGEX`, `normalizeTimeFormat`, `normalizeTimestamp` (перенесено из `packages/native/lib/tags/time.ts`).
6.  `packages/core/lib/tree.ts` (Create) — `RAW_HTML_TYPE = Symbol.for('teleframe.raw_html')`, интерфейс `TeleframeElement { $$typeof?: symbol; type: string | symbol | Function; props: Record<string, unknown> }`, тип `ResolvedNode = string | number | boolean | null | undefined | TeleframeElement | ResolvedNode[]` и `resolveTree(node: unknown, options?: { propKeys?: string[]; maxDepth?: number }): ResolvedNode` (вызывает функциональные компоненты, обходит `children` и указанные JSX-пропсы вроде `summary`, `caption`; при `depth > maxDepth`, где по умолчанию `maxDepth = 64`, выбрасывает `TeleframeError`).
7.  `packages/core/lib/primitives/` (Create) — Формат-независимые фабрики `TeleframeElement` без таргет-валидации (`Bold`, `Italic`, `Underline`, `Strike`, `Spoiler`, `Code`, `Pre` `{ language?, children }`, `CodeBlock` `{ language?, code?, children? }`, `Emoji` `{ emojiId, children }`, `Time` `{ unix, format?, children? }`, `User` `{ id, children? }`, `Link` `{ url, name?, children? }`, `RawHtml` `{ html } | { children }`, `Br` `{ count? }`).
    7a. `packages/core/lib/entities.ts` (Create) — Базовые типы `MessageEntityType` и `MessageEntity` (перенесено из `packages/native/lib/entities/types.ts`, чтобы и `native`, и `rich` использовали единый контракт без зависимости `rich -> native`).
8.  `packages/core/lib/index.ts` (Create) — Реэкспорт всех публичных символов `core`.
    8a. `packages/core/tests/` (Create) — Юнит-тесты `errors.test.ts` (`Symbol.hasInstance`), `sanitizer.test.ts` (`isValidUrl` с `allowFragment`), `time.test.ts`, `tree.test.ts` (`resolveTree` с `propKeys` и ошибкой при `depth > maxDepth`).

#### Блок B: Очистка `packages/native` от виртуальных компонентов и обновление потребителей (Этап 1)

9.  `packages/native/lib/components/paragraph/` (Delete) — Удаление виртуальной эмуляции `Paragraph` / `P`.
10. `packages/native/lib/components/list/` (Delete) — Удаление виртуальной эмуляции `List` / `Ul` / `Ol` / `Li`.
11. `packages/native/lib/components/divider/` (Delete) — Удаление виртуальной эмуляции `Divider` / `Hr`.
12. `packages/native/lib/components/progress/` (Delete) — Удаление виртуального `ProgressBar`.
13. `packages/native/lib/components/each/` & `packages/native/lib/components/show/` (Delete) — Удаление виртуальных компонентов `Each` и `Show`.
14. `packages/native/package.json` (Verify) — Сохраняет `"private": true` (пакет поставляется через `@teleframe/view` и `@teleframe/view/native`, без самостоятельной публикации на npm/JSR).
15. `packages/native/lib/components/index.ts`, `packages/native/lib/index.ts`, `packages/native/lib/tags/index.ts` (Modify) — Удаление экспортов и реэкспортов типов удалённых виртуальных компонентов (`divider/types`, `list/types`, `paragraph/types`, `progress/types`, `each/types`, `show/types`), реэкспорт перенесённых примитивов из `@core`.
16. `packages/native/lib/jsx-types.ts`, `packages/native/lib/tags/structural.ts`, `packages/native/lib/render-html.ts`, `packages/native/lib/entities/compiler.ts`, `packages/native/lib/entities/types.ts`, `packages/native/lib/validation/rules.ts`, `packages/native/lib/sanitizer/escape.ts`, `packages/native/lib/tags/time.ts`, `packages/native/lib/tree.ts`, `packages/native/lib/components/raw-html/raw-html.ts`, `packages/native/lib/components/time/` (Modify) — Удаление веток обработки `p`, `hr`, `ul`, `ol`, `li` (`NativeHrTagProps`, `NativeLiTagProps`, `NativeParagraphTagProps`); переключение импортов (включая `MessageEntity`) на `@core`; проверка URL в `Link` через `isValidUrl(url, { allowFragment: false })` вызывается в `packages/native/lib/render-html.ts` и `packages/native/lib/entities/compiler.ts` (с выбросом `TelegramSecurityError` при рендеринге).
17. `packages/native/tests/` (Delete / Modify):
    - Delete: `list.test.tsx`, `list-props.test.tsx`, `progress.test.tsx`, `each-show.test.tsx`.
    - Modify: `components.test.tsx`, `entities-advanced.test.tsx`, `raw-html-composition.test.tsx`, `security.test.tsx`, `security-resilience.test.tsx`, `intrinsic.test.tsx`, `functional-api.test.ts`, `eval-and-validation.test.tsx` (удаление импортов и проверок `Each`, `Show`, `<hr>`, `<p>`, `divider`, `paragraph`, `ul`, `li`).
18. `tests/deno.test.tsx`, `example/tsconfig.json` & `example/src/` (Modify) — Замена удалённых `Paragraph`, `Divider`, `ProgressBar`, `Ul`, `Ol`, `Li`, `Each`, `Show` на `<Br />`, `.map()`, тернарные выражения, явные текстовые разделители (`—`) и текстовый прогресс (`[████░░] 60%`) в `tests/deno.test.tsx` и `example/src/` (`pages/lists.tsx`, `pages/limits.tsx`, `pages/entities.tsx`, `pages/dates.tsx`, `pages/widgets.tsx`, `pages/topics-hub.tsx`, `pages/start.tsx`, `pages/safety.tsx`, `pages/profile.tsx`, `pages/manifesto.tsx`, `pages/typography.tsx`, `pages/functional.ts`, `pages/live-progress.tsx`, `live/suite-report.tsx`, `live/suite-cases.tsx`, `live/benchmarks.tsx`, `benchmark/scenarios-nested.tsx`, `benchmark/scenarios-flat.tsx`, `benchmark/scenarios-edge.tsx`, `smoke/cases.tsx`); добавление `@core` и `@core/*` в `example/tsconfig.json`.

#### Блок C: Конфигурация монорепозитория и сборки (Этап 1)

19. `package.json` (Modify) — Добавление `exports` для `./rich`, `./rich/jsx-runtime`, `./rich/jsx-dev-runtime` (`packages/core` остаётся внутренним модулем без публичного экспорта `./core`; версию не меняем вручную — управляется `release-please`).
20. `tsconfig.json` & `packages/native/tsconfig.json` (Modify) — Добавление `paths`: `@core`, `@core/*`, `@rich`, `@rich/*`, `@teleframe/view/rich`, `@teleframe/view/rich/*`, `@teleframe/view/rich/jsx-runtime`, `@teleframe/view/rich/jsx-dev-runtime` в корневой `tsconfig.json`, а также `@core` и `@core/*` в `packages/native/tsconfig.json` (так как он переопределяет `paths` родителя для `tsc --noEmit`). `tsconfig.build.json` уже включает `packages/**/*` и правки не требует.
21. `deno.json` (Modify) — Добавление `./rich`, `./rich/jsx-runtime`, `./rich/jsx-dev-runtime` в `exports` и `imports`; добавление bare- и prefix-алиасов `"@core": "./packages/core/lib/index.ts"`, `"@core/": "./packages/core/lib/"`, `"@rich": "./packages/rich/lib/index.ts"`, `"@rich/": "./packages/rich/lib/"` в `imports`; добавление `packages/core/lib` и `packages/rich/lib` в `publish.include` и `packages/core/lib/index.ts` + `packages/rich/lib/index.ts` в `tasks.check`.
22. `build.ts`, `scripts/build/packages.ts` & `scripts/build/declarations.ts` (Modify):
    - в `packages.ts`: в `discoverPackages()` явно исключать `pkgName === 'core'`, чтобы `core` инлайнился в JS-бандлы (`dist/index.js`, `dist/native/index.js`, `dist/rich/index.js`);
    - в `declarations.ts`: перед `rm -rf ${distDir}/packages ${distDir}/src` рекурсивно копировать `${distDir}/packages/core/lib/.` в `${distDir}/_core/`; заменить цикл генерации `${distDir}/index.d.ts` с `export *` для каждого пакета на явный шаблон (`export * from './native/index.js'; import * as native from './native/index.js'; import * as rich from './rich/index.js'; export { native, native as Native, rich, rich as Rich };`); в `normalizeDeclarations()` переписывать `@core`/`@core/*` через `relative(fileDir, '${distDir}/_core')` и `@rich`/`@rich/*` через `relative(fileDir, '${distDir}/rich')`;
    - в `build.ts`: при зеркалировании `${distDir}/${pkg.name}` в `packages/${pkg.name}/dist/` копировать `${distDir}/_core` в `packages/${pkg.name}/dist/_core` и пересчитывать относительные импорты `_core` во всех вложенных `.d.ts` через `relative(fileDir, pkgCoreDir)`.
23. `scripts/verify-release.ts` (Modify) — Добавить проверку версии `packages/rich/package.json` и smoke-импорт `@teleframe/view/rich` и `@teleframe/view/rich/jsx-runtime` из упакованного tarball.
24. `src/rich.ts` (Create) & `src/index.ts` (Modify) — В `src/rich.ts` реэкспорт `export * from '../packages/rich/lib'` (аналог `src/native.ts`); в `src/index.ts` сохранить корневой `export * from '../packages/native/lib'`, добавить `import * as rich from '../packages/rich/lib'; export { native, native as Native, rich, rich as Rich };`.
25. `README.md` (Modify) — Замена `@teleframe/view/richtext` на `@teleframe/view/rich`.

#### Блок D: Ядро `packages/rich` — Этап 1 (базовые блоки, медиа, кнопки, черновики, IR)

26. `packages/rich/package.json` & `packages/rich/tsconfig.json` (Create / Modify) — Манифест `packages/rich/package.json`: `"name": "@teleframe/view-rich"`, `"version"` синхронизирована с корневым `package.json` (`"0.2.4"`), `"private": true`, `"exports"` (`.`, `./jsx-runtime`, `./jsx-dev-runtime` по аналогии с `packages/native/package.json`), `"peerDependencies": { "typescript": ">=5.0.0" }`, `"scripts": { "build": "bun ../../build.ts", "check": "tsc --noEmit", "check:deno": "deno check lib/index.ts", "test": "bun test" }`; `tsconfig.json` наследует `../../tsconfig.json` и добавляет `@core`, `@core/*`, `@rich`, `@rich/*` в `paths`.
27. `packages/rich/lib/types.ts` (Create) — Контракты Rich Messages (Этап 1 + union Этапа 2), использующие `MessageEntity` из `@core`:
    - `RichTextEntity`: `MessageEntity` (из `@core`) + Rich-сущности `{ type: 'mark' | 'subscript' | 'superscript' | 'reference'; offset: number; length: number; name?: string }`;
    - `RichText`: `{ text: string; entities?: RichTextEntity[] }`;
    - `InputRichMessageMedia`: `{ type: 'photo' | 'video' | 'audio' | 'document' | 'voice' | 'animation'; media: string }`;
    - `InputRichBlock` (дискриминатор `type`): Этап 1 — `paragraph` (`text: RichText`), `section_heading` (`level: 1..6`, `text: RichText`), `preformatted` (`text: string`, `language?: string`), `footer` (`text: RichText`), `divider` (`{}`), `list` (`ordered: boolean`, `items: InputRichBlockListItem[]`, `start?`, `type?`, `reversed?`), `block_quotation` (`text: RichText` / `blocks`, `cite?: RichText`), `expandable_block_quotation` (`text: RichText` / `blocks`, `cite?: RichText`), `pull_quotation` (`text: RichText` / `blocks`, `cite?: RichText`), `buttons` (`rows: InputRichButton[][]`), `photo`/`video`/`audio`/`document`/`voice_note`/`animation` (`media: string`, `caption?: RichText`, `has_spoiler?: boolean`), `thinking` (`blocks: InputRichBlock[]`); Этап 2 — `table` (`rows`, `caption?: RichText`, `bordered?`, `striped?`, `compact?`), `mathematical_expression` (`expression: string`), `collage` (`media: InputRichBlockMedia[]`), `slideshow` (`media: InputRichBlockMedia[]`), `details` (`open?: boolean`, `summary?: RichText`, `blocks: InputRichBlock[]`), `map` (`latitude: number`, `longitude: number`, `zoom?: number`), `anchor` (`name: string`);
    - `InputRichMessage`: `{ blocks: InputRichBlock[]; is_rtl?: boolean; skip_entity_detection?: boolean }`, `RichRenderOptions`: `{ draft?: boolean; isRtl?: boolean; skipEntityDetection?: boolean }`, `RichHtmlResult`: `{ html: string; media?: InputRichMessageMedia[] }`.
28. `packages/rich/lib/errors.ts` (Create) — `RichLimitError` (поля `limitType`, `actual`, `limit`, `blockIndex`, `mediaIndex`, `tagPath`) и `RichValidationError` (`blockIndex`, `mediaIndex`, `tagPath`), оба наследуются от `TeleframeError`.
29. `packages/rich/lib/jsx-types.ts`, `packages/rich/lib/jsx-runtime.ts`, `packages/rich/lib/jsx-dev-runtime.ts` (Create) — Изолированный JSX-рантайм Rich с `JSX.IntrinsicElements` для Rich-тегов Этапа 1 и атрибутами тегов Telegram Bot API (`expandable`, `type`, `style`, `url`, `data`, `query`, `text`, `forward-text`, `request-write-access`, `allow-*-chats`, `tg-spoiler`, `emoji-id`, `unix`, `format`), совместимый с inline-элементами `core`.
30. `packages/rich/lib/ir.ts` (Create) — Однопроходный построитель **Rich IR**: разворачивает дерево через `resolveTree` и строит структуру `RichIR { blocks: RichIRBlock[]; media: InputRichMessageMedia[]; hasRawHtml: boolean; draft: boolean; isRtl?: boolean; skipEntityDetection?: boolean }`. Дедуплицирует `fileId` по составному ключу `(mediaType, fileId)` в `tg://<type>?id=<index>`; на Этапе 1 отклоняет как проп `attach`, так и схему `attach://` в `url` с `RichValidationError`; сохраняет `RawHtml` только для HTML-таргета и отклоняет `RawHtml` в `blocks`-режиме с `RichValidationError`.
31. `packages/rich/lib/validation/` (`limits.ts`, `nesting.ts`, `rules.ts`, `index.ts`) (Create) — Ограничители и матрица правил:
    - **Лимит `32 768` байт UTF-8**: в `renderHtml()` считается по итоговой HTML-строке; в `render()` (`blocks`) — сумма UTF-8 байт текста всех текстовых блоков, заголовков, подписей (`Figcaption`, `Caption`), `Summary`, `Footer`, `Cite`, `TgThinking`, текста кнопок `TgButton`, ячеек `Th`/`Td`, `alt`-текста `Emoji` и исходника `TgMath`/`TgMathBlock`.
    - **Лимит `50` медиа**: учитывается каждый медиа-элемент с `url` (без дедупликации) плюс каждая уникальная пара `(mediaType, fileId)` после дедупликации.
    - **Глубина `16` уровней**: корень документа имеет `depth = 0`; каждый блок или узел inline-форматирования увеличивает `depth + 1`; при `depth > 16` выбрасывается `RichLimitError('nesting')`.
    - **Матрица вложенности (Этап 1)**: верхний уровень разрешает `H1`–`H6`, `P`, `Hr`, `Footer`, `Blockquote`, `Aside`, `Ul`, `Ol`, `Pre`/`CodeBlock`, `Figure`, медиа-блоки, `TgButtonRow`, а `TgThinking` — только на верхнем уровне и при `draft: true` (при `draft !== true` или вложенном `<TgThinking>` выбрасывается `RichValidationError`); `Blockquote`/`Aside` разрешают `P`, `Ul`, `Ol`, `Pre`/`CodeBlock`, `Hr` и inline-форматирование (запрещены вложенные `Blockquote`, `Aside`, `TgThinking`, `TgButtonRow`); `Ul`/`Ol` разрешают только `Li`; `Li` разрешает inline-форматирование и вложенные `Ul`/`Ol`/`P`; `Footer`/`Figcaption` разрешают только inline-форматирование и `Cite`; `Figure` разрешает 1 медиа-элемент + опциональный `Figcaption`; `TgButtonRow` разрешает только `TgButton`; внутри `Code`/`Pre`/`CodeBlock` запрещены любые теги форматирования (`Bold`, `Italic`, `Underline`, `Strike`, `Spoiler`, `Link`, `Emoji`, `Time`, `Mark`, `Sub`, `Sup`).
    - **URL**: для `Link` — `isValidUrl(url, { allowFragment: true })`; для медиа с `url` — только `http:` / `https:`.
32. `packages/rich/lib/render.ts` & `packages/rich/lib/render-html.ts` (Create) — Проекции поверх Rich IR по единому маппингу:
    - `H1`–`H6` -> `section_heading` / `<h1>`–`<h6>`, `P` -> `paragraph` / `<p>`, `Hr` -> `divider` / `<hr>`, `Footer` -> `footer` / `<footer>`, `Blockquote` (`expandable`) -> `block_quotation` / `expandable_block_quotation` / `<blockquote [expandable]>`, `Aside` -> `pull_quotation` / `<aside>`, `Cite` -> поле `cite?: RichText` (в `Blockquote`/`Aside`) или текст в `Footer` / `<cite>`, `Ul`/`Ol`/`Li` -> `list` / `<ul>`/`<ol>`/`<li>`, `Mark`/`Sub`/`Sup` -> сущности `'mark'`/`'subscript'`/`'superscript'` в `RichText.entities` / `<mark>`/`<sub>`/`<sup>`, `Figure` + `Figcaption` -> соответствующий медиа-блок с полем `caption?: RichText` / `<figure>...<figcaption>...</figcaption></figure>`, `Img`/`Video`/`Audio`/`Voice`/`Animation`/`Document` (`spoiler`) -> одноимённый блок (`has_spoiler`) / `<img|video|audio|tg-voice|tg-animation|tg-document [tg-spoiler]>`, `TgButtonRow` -> `buttons` / `<tg-button-row [align]>`, `TgButton` (`forwardText` -> `forward-text`, `requestWriteAccess` -> `request-write-access`, `allow*Chats` -> `allow-*-chats`, `style`, `type: 'disabled'`) -> `<tg-button ...>`, `TgThinking` -> `thinking` / `<tg-thinking>`.
    - На пустом/пробельном дереве `render()` возвращает `{ blocks: [] }`, `renderHtml()` возвращает `{ html: '' }`, `renderToString()` возвращает `''` (и выбрасывает `RichValidationError`, если есть `fileId`).
33. `packages/rich/lib/components/` (Create) — Каталог, разделённый по категориям (`text.ts`, `media.ts`, `buttons.ts`, `index.ts`), с парными JSX-компонентами и lowercase-хелперами Этапа 1 и реэкспортом совместимых примитивов из `@core` (`Bold`, `Italic`, `Underline`, `Strike`, `Spoiler`, `Code`, `Pre`, `CodeBlock`, `Emoji`, `Time`, `User`, `Link`, `RawHtml`, `Br`).
34. `packages/rich/lib/index.ts` (Modify) — Удаление заглушки `console.log`, экспорт публичного API `packages/rich`.
35. `packages/rich/tests/` (Create) — Юнит-тесты Этапа 1: `ir.test.tsx`, `render-blocks.test.tsx`, `render-html.test.tsx`, `limits.test.tsx`, `nesting.test.tsx`, `draft.test.tsx` (граничные кейсы: ровно `32 768` vs `32 769` UTF-8 байт на многобайтовых символах; одинаковый `fileId` для `photo` и `document` как 2 слота в `media[]` и лимите `50`; `renderToString` с `url`-медиа vs `fileId`-медиа; отказ на `attach` и `attach://`; запрет `RawHtml` в `blocks`; `draft: false`/`undefined` с `<TgThinking>` -> `RichValidationError`, `draft: true` -> успех; пустое дерево; `500` блоков и `16` уровней).

**Checkpoint Этапа 1:** Перед началом Блока E (Этап 2) выполняются `bun run fmt:check && bun run check && bun test && bun run build && bun run check:deno && bun run test:deno`.

#### Блок E: Расширенные Rich-блоки — Этап 2

35a. `packages/rich/lib/types.ts`, `packages/rich/lib/jsx-types.ts`, `packages/rich/lib/ir.ts`, `packages/rich/lib/render.ts`, `packages/rich/lib/render-html.ts` (Modify) — Расширение `RichIR`, `JSX.IntrinsicElements` и обоих рендереров для блоков и атрибутов Этапа 2 (`Table`, `Details`, `TgMath`/`TgMathBlock`, `TgCollage`, `TgSlideshow`, `TgMap`, `TgReference`, `Anchor`, `Ol`/`Li`). 36. `packages/rich/lib/components/` (`table.ts`, `advanced.ts`, `index.ts`) (Modify) — Добавление компонентов и lowercase-хелперов Этапа 2: * таблицы: `Table`/`table` (`bordered?`, `striped?`, `compact?`, `caption?`), `Tr`/`tr`, `Th`/`th` (`colspan?`, `rowspan?`, `align?`, `valign?`), `Td`/`td` (`colspan?`, `rowspan?`, `align?`, `valign?`), `Caption`/`caption` — в HTML `<caption>` всегда выводится первым дочерним тегом внутри `<table>` (`<table><caption>...</caption><tr>...</tr></table>`), а в `blocks` сохраняется в `InputRichBlockTable.caption`; при передаче и пропа `caption`, и `<Caption>`, при >1 `<Caption>` или при `<Caption>` вне `<Table>` выбрасывается `RichValidationError`; * раскрывающиеся блоки: `Details`/`details` (`open?`, `summary?`), `Summary`/`summary` — в HTML `<summary>` всегда выводится первым дочерним тегом внутри `<details>`, а в `blocks` сохраняется в `InputRichBlockDetails.summary`; при передаче и пропа `summary`, и `<Summary>`, при >1 `<Summary>` или при `<Summary>` вне `<Details>` выбрасывается `RichValidationError`; * формулы, медиа-группы, карты, сноски и списки: `TgMath`/`tgMath` (инлайн `<tg-math>`), `TgMathBlock`/`tgMathBlock` (блок `<tg-math-block>` -> `mathematical_expression`), `TgCollage`/`tgCollage` (`<tg-collage>` -> `collage`), `TgSlideshow`/`tgSlideshow` (`<tg-slideshow>` -> `slideshow`), `TgMap`/`tgMap` (`lat: [-90..90]`, `long: [-180..180]`, `zoom?: [1..20]`, `<tg-map>` -> `map`), `TgReference`/`tgReference` (`name` -> `RichTextReference` / `<tg-reference name="...">`), `Anchor`/`anchor` (`name` -> `InputRichBlockAnchor` / `<a name="...">`, для ссылок `<Link url="#...">`), `Ol` (`start?: number`, `type?: '1' | 'a' | 'A' | 'i' | 'I'`, `reversed?: boolean`), `Li` (`value?: number`, `type?: string`, `checked?: boolean`). 37. `packages/rich/lib/validation/table.ts` & `packages/rich/lib/validation/rules.ts` (Modify) — Валидация таблиц (`Table` допускает только 0..1 `Caption` и `Tr`; `Tr` допускает только `Th`/`Td`; `Th`/`Td` допускают только inline-элементы без блочных тегов вроде `Tr`, `Table`, `P`, `Ul`, `Ol`, `Blockquote`, `Aside`, `Hr`, `Details`, `Figure`, `TgButtonRow`; расчёт ширины с учётом `colspan > 0` и активных `rowspan > 0`, лимит `20` колонок, `RichValidationError` при `colspan`/`rowspan <= 0` или выходе `rowspan` за число строк таблицы), валидация диапазонов `TgMap`, а также матрица вложенности Этапа 2 (`Details` допускает 0..1 `Summary` + блоки, кроме `TgThinking`; `TgCollage` и `TgSlideshow` допускают только медиа-элементы `Img`/`Video`/`Animation` или `Figure`; внутри `TgMath`/`TgMathBlock` запрещены теги форматирования). 38. `packages/rich/tests/` (Modify) — Тесты Этапа 2: `table.test.tsx`, `stage2-blocks.test.tsx` (граничные кейсы: ширина таблицы `20` vs `21` с `colspan`/`rowspan`, выход `rowspan` за пределы строк, конфликт `caption`+`<Caption>` и `summary`+`<Summary>`, позиция `<caption>` первым внутри `<table>`, границы координат `TgMap`, `TgCollage`/`TgSlideshow`, `Anchor` и `TgReference`).

### Verification Plan

- **Compilation / Build**: `bun run build` (проверка сборки `dist/`, `packages/*/dist/` и генерации `.d.ts` без ошибок `TS2308`).
- **Static Analysis & Typecheck**: `bun run check`, `bun run check:deno`, `bun run fmt:check`.
- **Unit & Integration Tests**: `bun test`, `bun run test:deno` (тесты `packages/core`, `packages/native` и обоих этапов `packages/rich`).
- **Release Verification**: `bun run verify:release` (проверка паритета версий, `npm pack` и импорта `@teleframe/view`, `@teleframe/view/native`, `@teleframe/view/rich`, `@teleframe/view/rich/jsx-runtime` из упакованного tarball).
