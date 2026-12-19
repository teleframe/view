# `@teleframe/view` Benchmark Suite

**English** | [Русский](./README.ru.md)

Reproducible multi-round benchmark workspace (`@teleframe/view-bench`) measuring:

1. **A/B Regression & Speedup vs `v0.4.1`** (`bench:ab`) — previous release compiled from `git archive v0.4.1` vs current `HEAD` `dist/`, side-by-side in the same process.
2. **JS/TS Ecosystem Comparison** (`bench:compare`) — dynamic per-request workloads against `@grammyjs/parse-mode`, `@gramio/format`, `telegraf/format`, `react-dom/server`, and a raw template literal + `escapeHtml` baseline.
3. **Python 3.14 Cross-Ecosystem Comparison** (`bench:python`) — the exact same 4 workloads against `aiogram.utils.formatting`, autoescaped `Jinja2`, and Python stdlib `html.escape`.
4. **Internal Engine Deep-Dive** (`bench:view`) — `renderChunks` / `renderHtmlChunks` (20k-char log), `isSameMessage` / `isSameRichMessage`, Rich media `fileId` deduplication, and `utf8ByteLength` vs `TextEncoder`.

---

## Quick Start

```bash
bun run bench          # Run all 4 suites sequentially
bun run bench:ab       # A/B comparison: v0.4.1 vs current HEAD
bun run bench:compare  # JS/TS ecosystem comparison (W1–W4)
bun run bench:view     # Internal engine microbenchmarks
bun run bench:python   # Python 3.14 comparison (aiogram, Jinja2, stdlib)
```

> `bun run bench:ab` automatically extracts and builds `v0.4.1` into gitignored `bench/.cache/v0.4.1/` on first run. `bun run bench:python` uses `bench/.cache/py-venv/bin/python` when available (gracefully falling back to system `python3` and stdlib `html.escape`).

---

## Methodology & Fairness Controls

- **Environment:** Bun `1.4.4`, Linux x64, Python `3.14.10` (`aiogram 3.34.0`, `jinja2 3.1.6`), React `19`, `@grammyjs/parse-mode`, `@gramio/format`, `telegraf 4.16.3`.
- **Measurement:** Warmup (`min(floor(iterations / 4), 1500)`), explicit `Bun.gc(true)` before each scenario, **7 independent rounds**, reporting **median `μs/op`**, **median `ops/s`**, and `min..max` range.
- **Anti-DCE (Dead-Code Elimination):** Every callback returns its compiled string / payload, which is folded into an exported volatile accumulator (`benchSink`).
- **Pre-timing Correctness Assertions:** Every library is checked before timing to confirm unsafe input (`"John & Co <Dev> \"VIP\""`) is properly escaped (HTML mode) or preserved verbatim with non-empty UTF-16 entity ranges (`ENTITIES` mode), and astral emojis (`🚀`) are handled cleanly.
- **Dynamic Per-Request Workloads:** `bench:compare` and `bench:python` construct templates/trees **inside** the timed loop on every iteration, mirroring real Telegram bot update handlers.
- **Caveat:** Network latency to `api.telegram.org` (~30–150 ms) dominates single bot requests. Formatting throughput matters for high-fanout broadcasts, streaming LLM drafts, busy webhook servers, and keeping CPU/GC overhead near zero on edge/serverless runtimes.

---

## 1. A/B Speedup: `v0.4.1` vs Current `HEAD`

Geometric mean speedup across all 24 pairs: **`2.46×` overall** (**`3.38×`** `ENTITIES`, **`3.13×`** `HTML`, **`1.55×`** `BLOCKS`, **`1.26×`** `RICH_HTML`).

| Scenario                                                | `v0.4.1` μs/op | `HEAD` μs/op | `v0.4.1` ops/s | `HEAD` ops/s | Speedup                  |
| :------------------------------------------------------ | -------------: | -----------: | -------------: | -----------: | :----------------------- |
| Simple Flat (3 entities, dynamic) `[ENTITIES]`          |     `1.309 μs` |   `0.736 μs` |      `764,082` |  `1,359,402` | **1.78× faster** (-44%)  |
| Simple Flat (3 entities, dynamic) `[HTML]`              |     `3.666 μs` |   `1.175 μs` |      `272,742` |    `851,232` | **3.12× faster** (-68%)  |
| Simple Flat (3 entities, `jsx` factory) `[ENTITIES]`    |     `1.496 μs` |   `0.917 μs` |      `668,647` |  `1,091,028` | **1.63× faster** (-39%)  |
| Simple Flat (3 entities, `jsx` factory) `[HTML]`        |     `4.402 μs` |   `1.397 μs` |      `227,151` |    `715,696` | **3.15× faster** (-68%)  |
| Medium Flat (60 entities, dynamic) `[ENTITIES]`         |     `24.88 μs` |   `12.05 μs` |       `40,188` |     `83,021` | **2.07× faster** (-52%)  |
| Medium Flat (60 entities, dynamic) `[HTML]`             |     `50.26 μs` |   `20.97 μs` |       `19,898` |     `47,687` | **2.40× faster** (-58%)  |
| Dense Flat (160 entities, static) `[ENTITIES]`          |     `45.34 μs` |   `15.91 μs` |       `22,054` |     `62,872` | **2.85× faster** (-65%)  |
| Dense Flat (160 entities, static) `[HTML]`              |     `84.69 μs` |   `17.87 μs` |       `11,807` |     `55,948` | **4.74× faster** (-79%)  |
| Deep Nesting (16 levels) `[ENTITIES]`                   |     `15.28 μs` |   `1.480 μs` |       `65,462` |    `675,780` | **10.32× faster** (-90%) |
| Deep Nesting (16 levels) `[HTML]`                       |     `9.154 μs` |   `1.860 μs` |      `109,237` |    `537,655` | **4.92× faster** (-80%)  |
| Deep Nesting (32 levels) `[ENTITIES]`                   |     `37.66 μs` |   `3.165 μs` |       `26,550` |    `315,947` | **11.90× faster** (-92%) |
| Deep Nesting (32 levels) `[HTML]`                       |     `24.85 μs` |   `2.858 μs` |       `40,246` |    `349,880` | **8.69× faster** (-88%)  |
| Compound Dashboard (`validate: message`) `[ENTITIES]`   |     `10.71 μs` |   `6.659 μs` |       `93,378` |    `150,171` | **1.61× faster** (-38%)  |
| Compound Dashboard (`validate: message`) `[HTML]`       |     `21.17 μs` |   `10.49 μs` |       `47,226` |     `95,305` | **2.02× faster** (-50%)  |
| Exact 4,096 UTF-16 Limit (`validate`) `[ENTITIES]`      |     `2.323 μs` |   `0.455 μs` |      `430,503` |  `2,196,837` | **5.10× faster** (-80%)  |
| Exact 4,096 UTF-16 Limit (`validate`) `[HTML]`          |     `13.70 μs` |   `14.40 μs` |       `72,999` |     `69,445` | 1.05× slower (+5%)       |
| Release Report (`table`+`details`+`btns`) `[BLOCKS]`    |     `47.80 μs` |   `36.01 μs` |       `20,921` |     `27,771` | **1.33× faster** (-25%)  |
| Release Report (`table`+`details`+`btns`) `[RICH_HTML]` |     `50.81 μs` |   `37.94 μs` |       `19,680` |     `26,360` | **1.34× faster** (-25%)  |
| 20-Column Wide Table (5×20) `[BLOCKS]`                  |    `136.96 μs` |   `67.84 μs` |        `7,301` |     `14,740` | **2.02× faster** (-50%)  |
| 20-Column Wide Table (5×20) `[RICH_HTML]`               |    `106.07 μs` |   `72.40 μs` |        `9,427` |     `13,813` | **1.47× faster** (-32%)  |
| `<Thinking>` Draft (`draft: true`) `[BLOCKS]`           |     `7.403 μs` |   `4.560 μs` |      `135,085` |    `219,294` | **1.62× faster** (-38%)  |
| `<Thinking>` Draft (`draft: true`) `[RICH_HTML]`        |     `7.058 μs` |   `5.857 μs` |      `141,673` |    `170,736` | **1.21× faster** (-17%)  |
| `<Thinking>` Final (`renderFinal`) `[BLOCKS]`           |     `4.131 μs` |   `3.140 μs` |      `242,049` |    `318,481` | **1.32× faster** (-24%)  |
| `<Thinking>` Final (`renderFinalHtml`) `[RICH_HTML]`    |     `4.730 μs` |   `4.397 μs` |      `211,438` |    `227,409` | **1.08× faster** (-7%)   |

### Why It Got Faster

1. **Single-pass zero-clone `native` compiler:** Eliminated separate `resolveTree` full-tree cloning, `validateNesting` array/string path allocation, `{ entity, depth }` wrappers, `.sort()`, and redundant `validateEntitiesOverlap` passes. Entities are written directly into pre-reserved slots in canonical `(offset ASC, length DESC, depth ASC)` order.
2. **Zero-allocation bitmask nesting validation:** Ancestor constraints are tracked in a single numeric bitmask; human-readable tag paths are constructed only on the error cold path (hence **10–12× speedups** on 16–32 level nesting).
3. **Zero-allocation `escapeHtml` / `escapeAttr` fast-path:** Strings without `&`, `<`, `>`, or `"` return immediately without running regexes.
4. **Mode-specialized `rich` IR (`emitMode: 'blocks' | 'html'`):** `Rich.render()` skips HTML escaping/fragment concatenation completely; `renderHtml()` skips unused block allocation overhead, and `<Thinking>` stripping happens inline instead of cloning the resolved tree.

---

## 2. JS/TS Ecosystem Comparison (`bench:compare`)

All workloads construct dynamic inputs per iteration with unsafe text (`"John & Co <Dev> \"VIP\""`) and astral emoji (`🚀`).

### W1 — Simple Notification (3 entities)

| Library / Engine                 | Mode       |   Median μs/op |          Median ops/s | vs Fastest (same mode) |
| :------------------------------- | :--------- | -------------: | --------------------: | :--------------------- |
| **`@teleframe/view` Functional** | `ENTITIES` | **`0.768 μs`** | **`1,302,850 ops/s`** | **fastest in mode**    |
| `@teleframe/view` JSX            | `ENTITIES` |     `0.945 μs` |     `1,058,646 ops/s` | 1.23× slower           |
| `telegraf/format`                | `ENTITIES` |     `1.647 μs` |       `607,064 ops/s` | 2.15× slower           |
| `@grammyjs/parse-mode`           | `ENTITIES` |     `2.272 μs` |       `440,224 ops/s` | 2.96× slower           |
| `@gramio/format`                 | `ENTITIES` |     `2.329 μs` |       `429,348 ops/s` | 3.03× slower           |
| Raw Template + `escapeHtml`      | `HTML`     |     `0.316 μs` |     `3,161,271 ops/s` | fastest in mode        |
| `@teleframe/view` JSX            | `HTML`     |     `1.688 μs` |       `592,405 ops/s` | 5.34× slower           |
| `react-dom/server`               | `HTML`     |     `9.923 μs` |       `100,778 ops/s` | 31.37× slower          |

### W2 — Production Deploy Card (~12 entities)

| Library / Engine                 | Mode       |   Median μs/op |        Median ops/s | vs Fastest (same mode) |
| :------------------------------- | :--------- | -------------: | ------------------: | :--------------------- |
| `telegraf/format`                | `ENTITIES` |     `4.029 μs` |     `248,170 ops/s` | fastest in mode        |
| **`@teleframe/view` Functional** | `ENTITIES` | **`4.377 μs`** | **`228,443 ops/s`** | 1.09× slower           |
| `@teleframe/view` JSX            | `ENTITIES` |     `5.256 μs` |     `190,253 ops/s` | 1.30× slower           |
| `@gramio/format`                 | `ENTITIES` |     `5.687 μs` |     `175,830 ops/s` | 1.41× slower           |
| `@grammyjs/parse-mode`           | `ENTITIES` |     `9.450 μs` |     `105,826 ops/s` | 2.35× slower           |
| Raw Template + `escapeHtml`      | `HTML`     |     `0.617 μs` |   `1,620,567 ops/s` | fastest in mode        |
| `@teleframe/view` JSX            | `HTML`     |     `8.700 μs` |     `114,945 ops/s` | 14.10× slower          |
| `react-dom/server`               | `HTML`     |     `24.84 μs` |      `40,262 ops/s` | 40.25× slower          |

### W3 — 50-Item Dynamic List (150 entities)

| Library / Engine                 | Mode       |   Median μs/op |       Median ops/s | vs Fastest (same mode) |
| :------------------------------- | :--------- | -------------: | -----------------: | :--------------------- |
| **`@teleframe/view` Functional** | `ENTITIES` | **`28.95 μs`** | **`34,537 ops/s`** | **fastest in mode**    |
| `@teleframe/view` JSX            | `ENTITIES` |     `39.53 μs` |     `25,299 ops/s` | 1.37× slower           |
| `telegraf/format`                | `ENTITIES` |     `94.76 μs` |     `10,553 ops/s` | 3.27× slower           |
| `@gramio/format`                 | `ENTITIES` |    `104.74 μs` |      `9,547 ops/s` | 3.62× slower           |
| `@grammyjs/parse-mode`           | `ENTITIES` |    `809.23 μs` |      `1,236 ops/s` | 27.95× slower          |
| Raw Template + `escapeHtml`      | `HTML`     |     `7.825 μs` |    `127,788 ops/s` | fastest in mode        |
| `@teleframe/view` JSX            | `HTML`     |     `61.27 μs` |     `16,321 ops/s` | 7.83× slower           |
| `react-dom/server`               | `HTML`     |    `307.71 μs` |      `3,250 ops/s` | 39.32× slower          |

### W4 — Heavy XSS / Escaping Stress (1,332 chars dense with `&<>"'` and emojis)

| Library / Engine                 | Mode       |   Median μs/op |          Median ops/s | vs Fastest (same mode) |
| :------------------------------- | :--------- | -------------: | --------------------: | :--------------------- |
| **`@teleframe/view` Functional** | `ENTITIES` | **`0.268 μs`** | **`3,731,782 ops/s`** | **fastest in mode**    |
| `@teleframe/view` JSX            | `ENTITIES` |     `0.384 μs` |     `2,600,831 ops/s` | 1.43× slower           |
| `telegraf/format`                | `ENTITIES` |     `0.838 μs` |     `1,193,512 ops/s` | 3.13× slower           |
| `@gramio/format`                 | `ENTITIES` |     `1.148 μs` |       `871,162 ops/s` | 4.28× slower           |
| `@grammyjs/parse-mode`           | `ENTITIES` |     `1.300 μs` |       `769,512 ops/s` | 4.85× slower           |
| Raw Template + `escapeHtml`      | `HTML`     |     `6.122 μs` |       `163,349 ops/s` | fastest in mode        |
| `@teleframe/view` JSX            | `HTML`     |     `6.911 μs` |       `144,702 ops/s` | 1.13× slower           |
| `react-dom/server`               | `HTML`     |     `17.67 μs` |        `56,578 ops/s` | 2.89× slower           |

**Key takeaway:** Raw template literals are naturally unbeatable on raw string concatenation, **but provide zero nesting validation, zero entity offset calculation, and zero Rich Messages compilation**. Among real structured `MessageEntity[]` compilers, `@teleframe/view` wins W1, W3 (**3.3×–28× faster**), and W4 (**3.1×–4.9× faster**), stays within 9% of `telegraf/format` on W2, and outperforms `react-dom/server` by **2.6×–5.9×** across every HTML workload while shipping **zero runtime dependencies**.

---

## 3. Cross-Language Comparison: Python 3.14 (`bench:python`)

Exact same W1–W4 workloads on Python `3.14.10` (`aiogram 3.34.0`, `jinja2 3.1.6`):

| Workload                   | Library                         | Mode       | Median μs/op | Median ops/s | `@teleframe/view` Speedup                              |
| :------------------------- | :------------------------------ | :--------- | -----------: | -----------: | :----------------------------------------------------- |
| W1: Simple Notification    | `aiogram.utils.formatting`      | `ENTITIES` |   `21.65 μs` |     `46,195` | **28.2× faster** (vs `0.768 μs`)                       |
| W1: Simple Notification    | `jinja2` (autoescape)           | `HTML`     |   `8.466 μs` |    `118,114` | **5.0× faster** (vs `1.688 μs`)                        |
| W1: Simple Notification    | stdlib `html.escape` + f-string | `HTML`     |   `0.993 μs` |  `1,007,163` | 1.7× slower in JSX HTML (`1.29× faster` in `ENTITIES`) |
| W2: Production Deploy Card | `aiogram.utils.formatting`      | `ENTITIES` |   `67.74 μs` |     `14,763` | **15.5× faster** (vs `4.377 μs`)                       |
| W2: Production Deploy Card | `jinja2` (autoescape)           | `HTML`     |   `11.00 μs` |     `90,921` | **1.26× faster** (vs `8.700 μs`)                       |
| W2: Production Deploy Card | stdlib `html.escape` + f-string | `HTML`     |   `2.071 μs` |    `482,779` | —                                                      |
| W3: 50-Item Dynamic List   | `aiogram.utils.formatting`      | `ENTITIES` | `1,047.7 μs` |        `954` | **36.2× faster** (vs `28.95 μs`)                       |
| W3: 50-Item Dynamic List   | `jinja2` (autoescape)           | `HTML`     |  `147.93 μs` |      `6,760` | **2.4× faster** (vs `61.27 μs`)                        |
| W3: 50-Item Dynamic List   | stdlib `html.escape` + f-string | `HTML`     |   `45.55 μs` |     `21,953` | **1.57× faster** in `ENTITIES` (`28.95 μs`)            |
| W4: Heavy XSS Stress       | `aiogram.utils.formatting`      | `ENTITIES` |   `15.77 μs` |     `63,408` | **58.8× faster** (vs `0.268 μs`)                       |
| W4: Heavy XSS Stress       | `jinja2` (autoescape)           | `HTML`     |   `11.90 μs` |     `84,067` | **1.72× faster** (vs `6.911 μs`)                       |
| W4: Heavy XSS Stress       | stdlib `html.escape` + f-string | `HTML`     |   `14.00 μs` |     `71,453` | **2.03× faster** (vs `6.911 μs`)                       |

---

## 4. Internal Engine Deep-Dive (`bench:view`)

| Category   | Operation                                          | Mode        | Median μs/op | Median ops/s | Min..Max            |
| :--------- | :------------------------------------------------- | :---------- | -----------: | -----------: | :------------------ |
| Chunking   | `renderChunks` (20k+ chars → 5 chunks)             | `ENTITIES`  |  `178.20 μs` |      `5,612` | `171.73..188.59 μs` |
| Chunking   | `renderHtmlChunks` (20k+ chars → 5 chunks)         | `HTML`      |  `289.63 μs` |      `3,453` | `285.93..336.61 μs` |
| Diffing    | `isSameMessage` (equal, 80 entities)               | `DIFF`      |   `0.296 μs` |  `3,376,507` | `0.275..0.315 μs`   |
| Diffing    | `isSameMessage` (modified tail)                    | `DIFF`      |   `0.010 μs` | `97,402,091` | `0.010..0.018 μs`   |
| Diffing    | `isSameRichMessage` (equal)                        | `DIFF`      |   `2.720 μs` |    `367,601` | `2.574..3.065 μs`   |
| Diffing    | `isSameRichMessage` (modified)                     | `DIFF`      |   `1.518 μs` |    `658,957` | `1.474..1.686 μs`   |
| Rich Media | Media Gallery + `fileId` dedup (7 refs → 4 unique) | `RICH_HTML` |   `12.51 μs` |     `79,931` | `11.91..16.96 μs`   |
| UTF-8      | `utf8ByteLength` (`@core` zero-alloc loop)         | `UTF8`      |   `2.801 μs` |    `357,007` | `2.745..2.930 μs`   |
| UTF-8      | Cached `TextEncoder.encode(str).length`            | `UTF8`      |   `2.068 μs` |    `483,619` | `2.040..2.381 μs`   |
| UTF-8      | Fresh `new TextEncoder().encode(str).length`       | `UTF8`      |   `2.349 μs` |    `425,647` | `2.191..2.757 μs`   |

### Honest Trade-Offs Noted

- **Exact 4,096 UTF-16 Limit (`HTML`):** `14.40 μs` vs `13.70 μs` in `v0.4.1` (`1.05×` slower, +5%) — well inside noise, while `ENTITIES` mode improved **5.10×** (`0.455 μs`, **2.2M ops/s**).
- **`utf8ByteLength` vs `TextEncoder`:** On a single large mixed Unicode string, Bun's native SIMD `TextEncoder` is **1.35× faster** (`2.068 μs` vs `2.801 μs`), whereas `@core`'s pure-JS loop performs **zero `Uint8Array` heap allocations** and avoids GC pressure when validating hundreds of tiny text/button spans.
