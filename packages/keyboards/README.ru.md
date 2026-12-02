# `@teleframe/view/keyboards` (В планах)

🌐 [English](./README.md) | **Русский**

Декларативный JSX/TSX и функциональный движок клавиатур для Telegram: **Inline-клавиатуры** (`InlineKeyboardMarkup`) и **Reply-клавиатуры** (`ReplyKeyboardMarkup`, `ReplyKeyboardRemove`, `ForceReply`), без внешних runtime-зависимостей.

> [!NOTE]
> Этот модуль — следующий в [Дорожной карте](../../ROADMAP.ru.md) после `@teleframe/view/rich`.

---

## Зачем нужен `@teleframe/view/keyboards`?

Обычные библиотеки клавиатур строятся императивно (`keyboard.text(...).row().text(...)`). Когда бот вырастает из пары статических кнопок, возникают типичные проблемы:

- Ручной подсчёт `.row()` и громоздкие `if`-ветвления при условном отображении кнопок.
- Нетипизированные строки `callback_data` (`"page:2:filter:active"`), которые легко превышают лимит Telegram в **64 байта UTF-8** (`BUTTON_DATA_INVALID`).
- Повторные вызовы `editMessageReplyMarkup`, падающие с ошибкой `400 Bad Request: message is not modified`.

`@teleframe/view/keyboards` описывает клавиатуру как декларативное дерево с локальной проверкой ограничений.

---

## Что планируется и чем будет выделяться

### 1. Inline и Reply клавиатуры в одном пакете

- **Inline (`<InlineKeyboard>`):** `url`, `callback_data`, `web_app`, `login_url`, `switch_inline_query`, `switch_inline_query_current_chat`, `switch_inline_query_chosen_chat`, `copy_text`, `pay`, а также стили кнопок Bot API (`primary`, `success`, `danger`) и `icon_custom_emoji_id`.
- **Reply (`<ReplyKeyboard>`):** `resize`, `oneTime`, `persistent`, `selective`, `placeholder`, `<ContactButton>`, `<LocationButton>`, `<PollButton>`, `<UserRequestButton>`, `<ChatRequestButton>`, `<WebAppButton>`, `<ReplyRemove />`, `<ForceReply />`.

### 2. Сеточный `<InlineKeyboard>` по умолчанию и `<Button span={n}>`

`<InlineKeyboard>` работает как адаптивная сетка по умолчанию — без лишнего тега `<Grid>`. Атрибуты `columns` и `maxCharsPerRow` передаются прямо в `<InlineKeyboard>`, а растягивание кнопок задаётся через `span` у `<Button>`:

```tsx
/** @jsxImportSource @teleframe/view/keyboards */
import { Button, InlineKeyboard, renderInline } from '@teleframe/view/keyboards';

const markup = renderInline(
    <InlineKeyboard columns={3} maxCharsPerRow={28}>
        <Button span={3} style="primary" data="confirm">
            Подтвердить заказ
        </Button>
        <Button data="edit:qty">Количество</Button>
        <Button data="edit:addr">Адрес</Button>
        <Button style="danger" data="cancel">
            Отмена
        </Button>
    </InlineKeyboard>,
);
```

- Автоматический перенос строк по `columns` или по суммарной длине текста `maxCharsPerRow` (удобно при локализации на разные языки).
- Поддержка `span={n}` у `<Button>` для растягивания ключевых кнопок на несколько колонок или весь ряд (а при необходимости явного разрыва доступен `<Row>`).

### 3. Типизированные контракты `callback_data` (`defineCallback`)

Вы описываете структуру данных один раз и получаете строгую типизацию TypeScript + локальную проверку лимита 64 байта UTF-8:

```tsx
const SetPage = defineCallback<{ page: number; sort: 'asc' | 'desc' }>('pg');

// Генерирует компактную строку и проверяет <= 64 байт UTF-8 локально
<Button callback={SetPage({ page: 2, sort: 'asc' })}>Следующая</Button>;

// В обработчике бота:
const parsed = SetPage.parse(ctx.callbackQuery.data); // { page: 2, sort: 'asc' } | null
```

### 4. Готовые контролы состояния и diff-патчинг

Декларативные примитивы для типовых сценариев:

- `<Toggle checked={isMuted} on="🔔 Включить звук" off="🔕 Без звука" ... />`
- `<RadioGroup value={lang} options={[...]} columns={2} />`
- `<CheckboxGroup values={selectedFilters} options={[...]} />`
- `<Paginator page={page} totalPages={total} onPage={SetPage} />`
- **`diffReplyMarkup(prev, next)`:** сравнивает две клавиатуры локально и пропускает лишний `editMessageReplyMarkup`, если кнопки не изменились.

### 5. Pre-flight валидация Bot API

Перехватывает ошибки до отправки запроса:

- Максимум **100** inline-кнопок и **8** кнопок в одном ряду.
- Строгий лимит **64 байта UTF-8** для `callback_data` и **256 символов** для `copy_text`.
- Белый список схем URL (`http:`, `https:`, `tg:`) и обязательный `https:` для `web_app`.
- Непустые подписи кнопок и корректные `request_id` для Reply-запросов.
