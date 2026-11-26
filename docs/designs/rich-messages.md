# Поддержка Rich Messages (`@teleframe/view/rich`) и выделение `core`

- **Автор:** naylour
- **Дата:** 2026-11-27

## Обзор

Пакет `@teleframe/view/rich` (`packages/rich`) добавляет декларативный JSX/TSX и функциональный API без JSX для **Telegram Bot API Rich Messages** (Bot API 10.1/10.2: `sendRichMessage`, `sendRichMessageDraft`, `InputRichMessage`). Одновременно архитектура монорепозитория упорядочивается: общая логика выносится в `core`, а `packages/native` очищается от виртуальных текстовых эмуляций (`Divider`/`Hr`, `Paragraph`/`P`, `List`/`Ul`/`Ol`/`Li`, `ProgressBar`), оставляя только нативные теги Telegram и их прямые алиасы (например, `<User>` как алиас `<a href="tg://user?id=...">`).

Из одного и того же JSX- или функционального дерева `packages/rich` поддерживает два режима компиляции через единое промежуточное представление (**Rich IR**):

1. `render()` -> объект `InputRichMessage` с `blocks: InputRichBlock[]` (без парсинга HTML на стороне Telegram).
2. `renderHtml()` / `renderToString()` -> Rich HTML (`html` + `media?: InputRichMessageMedia[]` при наличии `file_id` или загружаемых файлов).

Оба пакета (`@teleframe/view-native` и `@teleframe/view-rich`) сохраняют нулевые внешние runtime-зависимости и могут использоваться как по отдельности, так и через единый корневой пакет `@teleframe/view` (через `exports` и пространства имён `Native` и `Rich`).

## Ключевые архитектурные решения

1. **Выделение `core`-слоя (`packages/core`)**:
    - Общая логика, используемая и в `native`, и в `rich`, выносится в `core`:
        - работа с датами (`normalizeTimestamp`, `normalizeTimeFormat`);
        - экранирование и проверка URL (`escapeHtml`, `escapeAttr`, `isValidUrl`, `ALLOWED_URL_SCHEMES`);
        - резолвер дерева (`resolveTree`, включая обход JSX в пропсах);
        - базовый класс ошибок TeleFrame (от которого наследуются ошибки `native` и `rich`: `RichLimitError`, `RichValidationError`, `TelegramSecurityError`).

2. **Очистка `packages/native` от виртуальных эмуляций**:
    - Из `packages/native` полностью удаляются компоненты-эмуляции (`Paragraph`/`P`, `List`/`Ul`/`Ol`/`Li`, `Divider`/`Hr`, `ProgressBar`), которые решали задачи вёрстки текстовыми символами (`\n\n`, `• `, `—`, `▓░`).
    - В `native` остаются только нативные теги Telegram Bot API и их прямые алиасы (`User`, `Mono`, `CodeBlock`, `Br` и т.д.). Это полностью убирает конфликт между `native` и `rich`.

3. **Единый Rich IR, `RawHtml` и медиа (`url` / `fileId` / `attach`)**:
    - JSX-дерево разворачивается за один проход в **Rich IR**, из которого строятся `InputRichBlock[]` (`render()`) и `{ html, media }` (`renderHtml()`). `renderToString()` возвращает чистую строку `html` (и выдаёт ошибку, если требуются `media[]`).
    - **Медиа**: пропы источника разделяются явно (`url`, `fileId`, `attach`/`upload`) без общего двусмысленного `src`. Одинаковые `fileId` и загрузки дедуплицируются в массиве `media[]`, чтобы не тратить лимит в 50 вложений.
    - **`RawHtml`**: в HTML-режиме передаётся напрямую, а для поддержки в `blocks`-режиме (`render()`) в `/egm-draft` прорабатывается лёгкий zero-dep разбор базового подмножества безопасных тегов из `RawHtml` в узлы Rich IR.

4. **Потоковые черновики (`sendRichMessageDraft`) и `<tg-thinking>`**:
    - В функции рендеринга добавляется опция режима (например, `draft?: boolean`, по умолчанию `false` — обычное сообщение).
    - При `draft: false` тег `<TgThinking>` / `<tg-thinking>` отклоняется валидатором; при `draft: true` — разрешён. Пакет не создаёт скрытых таймеров: частоту отправки черновиков контролирует код бота.

5. **Полная спецификация валидации Rich Messages**:
    - По аналогии с таблицами совместимости в `packages/native`, из спецификации Telegram Bot API 10.1/10.2 (`#rich-messages`) извлекаются все правила вложенности, ограничения ячеек таблиц и лимиты (`32 768` UTF-8 символов, `500` блоков, `16` уровней вложенности, `50` медиа, `20` колонок таблицы с учётом `colspan`/`rowspan`).
    - Валидатор проверяет дерево локально до отправки в Telegram API и возвращает структурированные ошибки с указанием лимита, фактического значения и индекса блока/медиа.

6. **Сборка, экспорты и пространства имён**:
    - Стандартное имя подпакета — `@teleframe/view/rich` (убрать расхождение с `richtext` в `README.md`).
    - Корневой `package.json` экспортирует `./native`, `./rich` и соответствующие `./jsx-runtime` / `./jsx-dev-runtime`; `src/index.ts` и `scripts/build/declarations.ts` разделяют пространства имён (`Native`, `Rich`), чтобы избежать ошибок `TS2308` при генерации `.d.ts`.

## Поэтапный план реализации

### Этап 1: Ядро, очистка `native` и базовый `rich`

- Вынести общий функционал в `core` (даты, санитайзер, `resolveTree`, базовые ошибки).
- Удалить из `packages/native` виртуальные эмуляции (`P`, `List`/`Ul`/`Ol`/`Li`, `Divider`/`Hr`, `ProgressBar`), оставив прямые алиасы тегов (`User`, `Mono`, `CodeBlock`, `Br`).
- Настроить сборку и `exports` для `@teleframe/view/rich` и `@teleframe/view-rich`, исправить `scripts/build/declarations.ts`.
- Реализовать в `packages/rich` Rich IR, оба рендерера (`render()` -> `InputRichBlock[]` и `renderHtml()`/`renderToString()`), поддержку `RawHtml`, базовые блоки (`h1`–`h6`, `p`, `hr`, `footer`, `blockquote`+`cite`, `aside`, `ul`/`ol`), строчные теги (включая `mark`, `sub`, `sup`), медиа с раздельными пропами и дедупликацией, `tg-button`/`tg-button-row`, `tg-thinking` с флагом `draft`, а также базовую валидацию лимитов.

### Этап 2: Расширенные Rich-блоки и полная матрица валидации

- Таблицы (`table`, `caption`, `bordered`, `striped`, `compact`, `th`, `td` с `colspan`/`rowspan`/`align`/`valign` и проверкой 20 колонок).
- Математические формулы (`tg-math`, `tg-math-block`).
- Коллажи, слайдшоу и карты (`tg-collage`, `tg-slideshow`, `tg-map`).
- Раскрывающиеся блоки (`details`/`summary`), якоря (`<a name>`, `<a href="#...">`), сноски (`tg-reference`), чекбоксы и `start`/`type`/`reversed` у списков.
- Полная матрица допустимой вложенности по спецификации Telegram Bot API.

## Цели и не-цели

- **Входит в задачу (Goals):** `core`-пакет, очистка `native` от виртуальных эмуляций, полная поддержка Telegram Bot API Rich Messages в `packages/rich` (в два этапа) с обоими таргетами (`blocks` и `html` + `media`), полная валидация и готовность к раздельной и единой публикации.
- **Не входит в задачу (Non-Goals):** Telegraph (`telegra.ph`), внешние inline-клавиатуры и пагинация (`widgets`/`keyboards`), генерация Rich Markdown на выходе.
