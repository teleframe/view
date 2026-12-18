# Components Guide

`@teleframe/view/native` provides TypeScript components and functional helpers for text formatting and message layout. TypeScript catches some invalid child combinations; runtime validation remains authoritative.

---

## 1. Typography & Formatting

```tsx
import {
  Bold, Italic, Underline, Strike, Spoiler,
  Link, User, Emoji, Mono, Code, CodeBlock, Pre, Blockquote
} from '@teleframe/view/native';

// Standard formatting:
<Bold>Bold</Bold>
<Italic>Italic</Italic>
<Underline>Underlined</Underline>
<Strike>Strikethrough</Strike>
<Spoiler>Hidden Spoiler</Spoiler>

// Links & User Mentions:
<Link href="https://t.me/example">Channel</Link>
<Link userId={123456789}>Alice</Link>
<User id={123456789}>Alice</User>

// Custom Animated Emoji (Telegram Premium):
<Emoji id="5368324170671202286">👍</Emoji>

// Monospace & Syntax Highlighted Code:
<Mono>token</Mono>
<Code>npm i @teleframe/view/native</Code>
<CodeBlock language="typescript">
  const greeting = "Hello Telegram";
</CodeBlock>

// Quotes (including expandable Telegram quotes):
<Blockquote expandable>
  Tap to expand long terms and conditions.
</Blockquote>
```

---

## 2. Line Breaks & Raw HTML

Line break counts are normalized before repetition: non-finite values fall back to `1`, fractions are truncated, and values are clamped to `1..100`.

### Line Breaks (`<Br />`)

```tsx
import { Br } from '@teleframe/view/native';

<Br />          // 1 line break: '\n'
<Br count={2} /> // 2 line breaks: '\n\n'
<Br count={3} as="br" /> // 3 Telegram HTML breaks: '<br><br><br>'
```

### Raw HTML (`<RawHtml />`)

```tsx
import { RawHtml } from '@teleframe/view/native';

<RawHtml html="<b>trusted <i>HTML</i> markup</b>" />;
```
