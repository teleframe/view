# Teleframe View

[English](./README.md) · **Русский**

**Собирайте сообщения Telegram из переиспользуемых компонентов, а не склейкой строк.**

Teleframe View превращает вызовы JavaScript-функций или JSX в данные для Telegram Bot API. Библиотека отвечает за представление, а маршрутизация, состояние и отправка остаются в вашем боте на grammY, Telegraf или другом клиенте. Для JSX не нужен React.

## Попробовать без бота

```sh
npm install @teleframe/view
```

Сохраните пример как `preview.mjs` и запустите `node preview.mjs`. Токен не нужен: запросов к Telegram нет.

```js
import { bold, render, renderToString } from '@teleframe/view';

const view = bold('A & B 👋');
console.log(render(view)); // { text: 'A & B 👋', entities: [{ type: 'bold', offset: 0, length: 8 }] }
console.log(renderToString(view)); // <b>A &amp; B 👋</b>
```

Смещения сущностей считаются в UTF-16, как требует Telegram. При генерации HTML обычный текст экранируется: `A & B` не превращается в разметку. У библиотеки нет зависимостей времени выполнения.

## Отправить сообщение через grammY

Установите `npm install grammy`. Сохраните пример как `bot.mjs`, задайте `BOT_TOKEN` в окружении, запустите `node bot.mjs` и отправьте боту `/start`. Не сохраняйте токен в репозитории.

```js
import { Bot } from 'grammy';
import { bold, render } from '@teleframe/view';

const token = process.env.BOT_TOKEN;
if (!token) throw new Error('Set BOT_TOKEN before starting the bot.');
const bot = new Bot(token);

bot.command('start', (ctx) => {
    const { text, entities } = render(bold('Hello, Telegram!'));
    return ctx.reply(text, { entities });
});

bot.start();
```

## Использовать JSX

Установите `"jsx": "react-jsx"` в настройках TypeScript. Директива в начале файла выбирает нужный JSX-рантайм Teleframe.

```tsx
/** @jsxImportSource @teleframe/view/native */
import { Bold, render } from '@teleframe/view/native';

const message = render(<Bold>Hello, Telegram!</Bold>);
```

Для **Rich Messages** отдельная точка входа формирует структурированные блоки вместо обычных текстовых сущностей:

```tsx
/** @jsxImportSource @teleframe/view/rich */
import { P, render } from '@teleframe/view/rich';

const payload = render(<P>Release notes are ready.</P>);
```

Для отправки нужна версия Bot API и клиента с поддержкой Rich Messages. В [справочнике Rich](./packages/rich/README.ru.md) описаны варианты рендера и отправки.

## Документация

| Задача                                        | Куда смотреть                                                                               |
| --------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Оформить обычное сообщение или подпись        | [Справочник Native](./packages/native/README.ru.md)                                         |
| Использовать Rich Messages, таблицы или медиа | [Справочник Rich](./packages/rich/README.ru.md)                                             |
| Запустить более полный пример на grammY       | [Демонстрационный бот](./example/README.md)                                                 |
| Понять принципы и планы проекта               | [Философия](./PHILOSOPHY.ru.md) · [Дорожная карта](./ROADMAP.ru.md)                         |
| Сообщить об ошибке или предложить изменение   | [GitHub Issues](https://github.com/teleframe/view/issues) · [Как помочь](./CONTRIBUTING.md) |

Пакет доступен в [npm](https://www.npmjs.com/package/@teleframe/view) и [JSR](https://jsr.io/@teleframe/view). Сверяйте доступность нужных функций с версией в выбранном реестре. [Лицензия MIT](./LICENSE).
