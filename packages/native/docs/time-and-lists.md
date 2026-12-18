# Date/Time & Lists

## 1. Telegram Formatted Date & Time (`<Time>`)

Telegram Bot API 9.0 introduced the `<tg-time>` tag, which automatically displays timestamps in the client's local timezone and language, updating relative times (e.g. "5 minutes ago") in real time.

### The Problem

Raw Telegram time format strings are cryptic and non-intuitive:

- Relative: `'r'`
- Full date and time: `'wDT'`
- Short date and time: `'dt'`

### The Solution: Human-Friendly Aliases & Boolean Flags

The `<Time>` component accepts JavaScript `Date` objects or Unix timestamps (seconds or milliseconds), format aliases, and boolean format flags. It emits a static fallback string for clients that do not render `tg-time` interactively; it does not update text on the server:

```tsx
import { Time } from '@teleframe/view/native';

// 1. Using Human-Readable Aliases
<Time date={new Date()} format="relative" />      // "5 minutes ago"
<Time date={new Date()} format="full" />          // "Monday, 24 July 2024, 14:30:00"
<Time date={new Date()} format="date-long" />     // "24 July 2024"

// 2. Using Intuitive Boolean Flags
<Time date={new Date()} relative />
<Time date={new Date()} weekday dateLong timeShort />

// 3. Fallback for older clients
<Time date={new Date()} format="relative">
  Just now
</Time>
```

Supported Format Aliases:

- `relative`, `rel`, `ago` → `r`
- `time`, `time-short`, `short-time` → `t`; `time-long`, `long-time`, `time-seconds` → `T`
- `date`, `date-short`, `short-date` → `d`; `date-long`, `long-date`, `date-full` → `D`
- `weekday`, `day`, `day-of-week` → `w`
- `datetime`, `date-time`, `short`, `short-datetime` → `dt`
- `date-time-long`, `long-time-date` → `dT`
- `date-long-time`, `long-date-time`, `medium` → `Dt`
- `date-long-time-long`, `long-datetime` → `DT`
- `weekday-date` → `wd`; `weekday-date-long` → `wD`
- `weekday-date-time` → `wdt`; `weekday-date-long-time` → `wDt`
- `weekday-date-long-time-long`, `full` → `wDT`

Raw format strings matching Telegram’s pattern are also accepted. The package serializes the timestamp and fallback; the Telegram client decides how and whether to display it interactively.
