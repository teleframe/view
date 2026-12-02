<div align="center">
  <img src="https://raw.githubusercontent.com/teleframe/.github/main/assets/logo.svg" alt="TeleFrame" width="84" height="84" />
  <h1>Teleframe View</h1>
</div>

[English](./README.md) | **Русский**

[![npm version](https://img.shields.io/npm/v/@teleframe/view.svg)](https://www.npmjs.com/package/@teleframe/view)
[![JSR](https://jsr.io/badges/@teleframe/view)](https://jsr.io/@teleframe/view)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Bun](https://img.shields.io/badge/Bun-1.4+-black.svg)](https://bun.sh)
[![Tests](https://img.shields.io/badge/Tests-Passing-brightgreen.svg)](https://github.com/teleframe/view)

JSX/TSX и функциональный движок разметки для Telegram-ботов. Вы описываете сообщение как дерево компонентов, а библиотека компилирует его в `MessageEntity[]`, экранированный HTML или **Rich Messages** (`InputRichMessage` / Rich HTML) без внешних runtime-зависимостей.

---

## Зачем нужен `@teleframe/view`?

Ручная сборка форматирования в Telegram Bot API часто ломается на деталях:

- **Сдвиг UTF-16 смещений:** Telegram считает `offset` и `length` сущностей в UTF-16 code units, поэтому эмодзи и суррогатные пары сбивают ручную нарезку строк.
- **Ошибки парсинга HTML:** неэкранированные `<`, `>` или `&` в пользовательских данных приводят к `400 Bad Request: can't parse entities`.
- **Нарушения лимитов:** Telegram отклоняет сообщения длиннее 4 096 UTF-16 символов (или 32 768 UTF-8 байт, 500 блоков и 20 колонок таблицы в Rich Messages) и запрещённую вложенность тегов.

`@teleframe/view` проверяет эти ограничения локально до отправки запроса:

1. **Два движка в одном пакете:**
    - `@teleframe/view` / `@teleframe/view/native`: классический `sendMessage` (`MessageEntity[]` и Telegram HTML).
    - `@teleframe/view/rich`: **Rich Messages** из Bot API 10.1/10.2 (`sendRichMessage`, `sendRichMessageDraft`: заголовки, таблицы, коллажи, формулы, кнопки, раскрывающиеся блоки `<Details>`, потоковые черновики `<Thinking>`).
2. **JSX, строчные теги или функции без JSX:** пишите `<Bold>`, `<b>` или `bold(...)` и свободно комбинируйте их.
3. **Локальная валидация и экранирование:** текст, атрибуты и схемы URL (`http:`, `https:`, `tg:`, `mailto:`, `tel:`) проверяются заранее.
4. **Zero runtime dependencies:** работает в Bun, Node.js и Deno.

---

## Модули

| Модуль          | Импорт                                         | Назначение                                                                               | Документация                                        |
| :-------------- | :--------------------------------------------- | :--------------------------------------------------------------------------------------- | :-------------------------------------------------- |
| **`native`**    | `@teleframe/view` или `@teleframe/view/native` | Классические `MessageEntity[]` и Telegram HTML                                           | [Native Docs](./packages/native/README.md)          |
| **`rich`**      | `@teleframe/view/rich`                         | Структурированные `InputRichMessage` блоки и Rich HTML                                   | [Rich Docs](./packages/rich/README.md)              |
| **`keyboards`** | `@teleframe/view/keyboards`                    | 🚧 _В планах:_ декларативные Inline и Reply клавиатуры с авто-сеткой и типизацией данных | [Keyboards Docs](./packages/keyboards/README.ru.md) |
| **`widgets`**   | `@teleframe/view/widgets`                      | 🚧 _В планах:_ интерактивные HTML-виджеты Bot API 10.4 (`<= 4096B deflate`)              | [Widgets Docs](./packages/widgets/README.ru.md)     |

Подробный план развития смотрите в [ROADMAP.md](./ROADMAP.md).

Оба модуля можно импортировать рядом без конфликта имён:

```tsx
import { Native, Rich } from '@teleframe/view';
```

---

## Быстрый старт

### 1. Установка

```bash
# Bun
bun add @teleframe/view

# npm
npm install @teleframe/view

# Deno / JSR
deno add jsr:@teleframe/view
```

### 2. Настройка JSX (по желанию)

Для TypeScript JSX/TSX укажите `jsxImportSource` в `tsconfig.json` (или в начале файла через `/** @jsxImportSource @teleframe/view/rich */`):

```json
{
    "compilerOptions": {
        "jsx": "react-jsx",
        "jsxImportSource": "@teleframe/view"
    }
}
```

> Не используете JSX? Вызывайте функции в нижнем регистре (`bold()`, `link()`, `p()`, `button()`) напрямую в `.ts` или `.js` без настройки компилятора.

---

## Примеры использования

### Обычные сообщения (`@teleframe/view/native`)

```tsx
import { Blockquote, Bold, Br, Code, Link, render, renderToString } from '@teleframe/view/native';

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

// 1. Прямой MessageEntity[] (без parse_mode)
const { text, entities } = render(message);
await bot.api.sendMessage(chatId, text, { entities });

// 2. Экранированный Telegram HTML
const html = renderToString(message);
await bot.api.sendMessage(chatId, html, { parse_mode: 'HTML' });
```

### Rich Messages (`@teleframe/view/rich`)

```tsx
/** @jsxImportSource @teleframe/view/rich */
import {
    Bold,
    Button,
    ButtonRow,
    Caption,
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

const richPage = (
    <>
        <H1>Отчёт о релизе</H1>
        <P>
            Сборка <Bold>#482</Bold> готова к выкладке.
        </P>
        <Table bordered striped>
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
            <Summary>Список изменений</Summary>
            <P>Добавлен однопроходный компилятор Rich IR и локальная валидация.</P>
        </Details>
        <ButtonRow align="center">
            <Button type="url" style="primary" url="https://example.com/release/482">
                Открыть релиз
            </Button>
        </ButtonRow>
    </>
);

// Вариант A: структурированный InputRichMessage (blocks[])
const payload = render(richPage);

// Вариант B: Rich HTML + дедуплицированный массив media[]
const { html, media } = renderHtml(richPage);
```

### Строчные intrinsic-теги без компонентов-обёрток

В `native` и `rich` все теги типизированы в `JSX.IntrinsicElements`. Для Rich-тегов поддерживаются как имена Telegram (`<tg-button>`), так и короткие алиасы без `tg-` (`<button>`, `<thinking>`, `<math>`):

```tsx
/** @jsxImportSource @teleframe/view/rich */
import { render } from '@teleframe/view/rich';

const payload = render(
    <>
        <h1>Заголовок</h1>
        <p>
            <b>Жирный</b> и <mark>выделенный</mark> текст.
        </p>
        <button-row align="center">
            <button type="callback_data" data="ack" style="success">
                OK
            </button>
        </button-row>
    </>,
);
```

---

### Интерактивные HTML-виджеты (`@teleframe/view/widgets`, В планах)

```tsx
/** @jsxImportSource @teleframe/view/widgets */
import { Button, Card, Script, WidgetLayout } from '@teleframe/view/widgets';

const onMount = ({ count }: { count: number }) => {
    document.getElementById('inc')?.addEventListener('click', () => {
        window.TelegramWidget?.request('increment').then((res) => {
            const el = document.getElementById('val');
            if (res?.result && el) el.textContent = String(JSON.parse(res.result).count);
        });
    });
};

export const CounterWidget = ({ count }: { count: number }) => (
    <WidgetLayout>
        <Card>
            <div>
                Счётчик: <strong id="val">{count}</strong>
            </div>
            <Button id="inc" variant="primary">
                Увеличить +1
            </Button>
        </Card>
        <Script fn={onMount} args={[{ count }]} />
    </WidgetLayout>
);
```

Подробнее о режимах экранов, UI-ките на `--tg-theme-*` и проверке лимита `4096` байт читайте в [packages/widgets/README.ru.md](./packages/widgets/README.ru.md).

---

## Разработка

```bash
bun install
bun test              # Запуск всех тестов
bun run check         # Проверка TypeScript
bun run fmt:check     # Проверка форматирования
bun run build         # Сборка dist/ (Node + Bun + .d.ts)
bun run verify:release
```

## Лицензия

[MIT](./LICENSE)
