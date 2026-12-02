# Дорожная карта (Roadmap)

🌐 [English](./ROADMAP.md) | **Русский**

`@teleframe/view` развивается как набор zero-dependency движков разметки для Telegram Bot API внутри одного пакета.

## Статус модулей

| Модуль            | Импорт                      | Статус              | Назначение                                                                                                                                                                    |
| :---------------- | :-------------------------- | :------------------ | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Core**          | внутренний (`@core`)        | ✅ Готово           | Экранирование, проверка URL, нормализация времени, `TeleframeError`, `resolveTree`, типы `MessageEntity`                                                                      |
| **Native**        | `@teleframe/view/native`    | ✅ Production Ready | Классический `sendMessage` (`MessageEntity[]` со смещениями UTF-16 и экранированный Telegram HTML)                                                                            |
| **Rich Messages** | `@teleframe/view/rich`      | ✅ Готово           | Bot API 10.1/10.2 `InputRichMessage` (`blocks[]` и Rich HTML), таблицы, формулы, коллажи, кнопки, черновики                                                                   |
| **Keyboards**     | `@teleframe/view/keyboards` | 🚧 Следующий        | Декларативные **Inline** и **Reply** клавиатуры на JSX/функциях с сеточным `<InlineKeyboard>`, типизацией `callback_data` и diff-патчингом                                    |
| **HTML Widgets**  | `@teleframe/view/widgets`   | ⏳ В планах         | **Telegram Bot API 10.4 HTML Widgets** (интерактивные сайты внутри сообщений) со своим компилятором, агрессивным минификатором (`<= 4096B deflate`) и `--tg-theme-*` UI-китом |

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

Отдельный движок для **Telegram HTML Widgets (Interactive Bubbles)** — интерактивных мини-сайтов прямо внутри сообщений Telegram, с переносом и развитием компилятора и минификаторов из `@ipsadt/tg-widgets` в единую архитектуру `@teleframe/view`:

1. **Zero-Runtime TSX-компилятор и агрессивный минификатор:** преобразует JSX-дерево в компактный HTML со встроенным CSS и сжимает HTML/CSS/JS так, чтобы укладываться в жёсткий лимит Telegram **`deflate level 9 <= 4096 байт`** (`inspectWidgetSize`).
2. **UI-кит с поддержкой тем Telegram:** набор готовых компонентов (`WidgetLayout`, `Card`, `Button`, `Stepper`, `Switch`, `Checkbox`, `Radio`, `Table`, `Accordion`, `Alert`, `ProgressBar`) на нативных CSS-переменных `--tg-theme-*`.
3. **Типизированная клиентская гидратация:** `<Script fn={...} args={[...]} />` сериализует типизированные TypeScript-функции в компактные IIFE для `window.TelegramWidget`.
