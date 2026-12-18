# Дорожная карта (Roadmap)

🌐 [English](./ROADMAP.md) | **Русский**

`@teleframe/view` развивается как набор zero-dependency движков разметки для Telegram Bot API внутри одного пакета.

## Статус модулей

| Модуль            | Импорт                      | Статус              | Назначение                                                                                                                                                                    |
| :---------------- | :-------------------------- | :------------------ | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Core**          | внутренний (`@core`)        | ✅ Готово           | Экранирование, проверка URL, нормализация времени, кросс-realm иерархия `TeleframeError`, `resolveTree`, универсальные примитивы JSX, типы `MessageEntity`                    |
| **Native**        | `@teleframe/view/native`    | ✅ Production Ready | Классический `sendMessage` (`MessageEntity[]` со смещениями UTF-16 и HTML), bitmask-валидация, UTF-16 чанкинг (`renderChunks`), `isSameMessage`, вебхуки                      |
| **Rich Messages** | `@teleframe/view/rich`      | ✅ Готово           | Bot API 10.5 `InputRichMessage` (`blocks[]` и Rich HTML), специализированный `emitMode`, строгий allowlist тегов, `createRichDraftStream`, `isSameRichMessage`, вебхуки       |
| **Keyboards**     | `@teleframe/view/keyboards` | 🚧 Следующий        | Декларативные **Inline** и **Reply** клавиатуры на JSX/функциях с сеточным `<InlineKeyboard>`, типизацией `callback_data` и diff-патчингом                                    |
| **HTML Widgets**  | `@teleframe/view/widgets`   | ⏳ В планах         | **Telegram Bot API 10.4 HTML Widgets** (интерактивные сайты внутри сообщений) со своим компилятором, агрессивным минификатором (`<= 4096B deflate`) и `--tg-theme-*` UI-китом |

## Недавно завершённые этапы

- **Универсальный JSX-рантайм (`@teleframe/view/jsx-runtime`)**: единый `"jsxImportSource": "@teleframe/view"` поддерживает теги Native и Rich без pragma в каждом файле; строгие рантаймы `@teleframe/view/native` и `@teleframe/view/rich` также сохранены.
- **Защита и кросс-realm ошибки**: изолированные бренды `Symbol.for` (`ERROR_BRAND`) для `TeleframeError`, `TelegramSecurityError`, `TelegramValidationError`, `TelegramLimitError`, `TelegramNestingError`, `RichLimitError` и `RichValidationError`, а также строгий allowlist XSS-тегов в Rich.
- **UTF-16 чанкинг и diff-сравнение**: `renderChunks`, `renderHtmlChunks`, `splitRenderedMessage`, `isSameMessage` и `isSameRichMessage`.
- **Потоковые черновики и serverless-вебхуки**: `createRichDraftStream` (троттлинг + diff для `<Thinking>` черновиков), `toWebhookMessage`, `toWebhookHtml` и `toRichWebhookMessage`.
- **Специализированный Rich IR**: `emitMode: 'blocks' | 'html'` пропускает генерацию HTML в `render()`.

---

## Следующий шаг: `@teleframe/view/keyboards`

Подробное описание запланировано в [packages/keyboards/README.ru.md](./packages/keyboards/README.ru.md).

Основные цели для `keyboards`:

1. **Единый JSX и функциональный API** для `InlineKeyboardMarkup`, `ReplyKeyboardMarkup`, `ReplyKeyboardRemove` и `ForceReply`.
2. **Сеточный `<InlineKeyboard>` по умолчанию** (`columns`, `maxCharsPerRow` и `<Button span={n}>`), чтобы не писать вручную однотипные `.row()`.
3. **Типизированные контракты `callback_data`** (`defineCallback`) с проверкой типов на этапе сборки и контролем лимита 64 байта UTF-8.
4. **Контролы состояния и diff-патчинг** (`<Toggle>`, `<RadioGroup>`, `<CheckboxGroup>`, `<Paginator>`), пропускающие лишние вызовы `editMessageReplyMarkup`.
5. **Pre-flight валидация лимитов Bot API** (максимум 100 кнопок, 8 в ряду, 64 байта `callback_data`, HTTPS для `web_app`, 256 символов для `copy_text`).

---

## В планах: `@teleframe/view/widgets` (Telegram Bot API 10.4 HTML Widgets)

Отдельный движок для **Telegram HTML Widgets (Interactive Bubbles)** — интерактивных мини-страниц внутри сообщений Telegram, с переносом компилятора и минификаторов из `@ipsadt/tg-widgets` в `@teleframe/view`:

1. **Zero-Runtime TSX-компилятор и минификатор:** преобразует JSX-дерево в компактный HTML со встроенным CSS и сжимает HTML/CSS/JS под лимит Telegram **`deflate level 9 <= 4096 байт`** (`inspectWidgetSize`).
2. **UI-кит с поддержкой тем Telegram:** набор готовых компонентов (`WidgetLayout`, `Card`, `Button`, `Stepper`, `Switch`, `Checkbox`, `Radio`, `Table`, `Accordion`, `Alert`, `ProgressBar`) на нативных CSS-переменных `--tg-theme-*`.
3. **Типизированная клиентская гидратация:** `<Script fn={...} args={[...]} />` сериализует типизированные TypeScript-функции в компактные IIFE для `window.TelegramWidget`.
