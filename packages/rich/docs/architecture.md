# Architecture

`@teleframe/view/rich` compiles JSX and functional trees through a single-pass **Rich Intermediate Representation (`RichIR`)** shared by both output targets.

---

## 1. Compilation Pipeline

```text
JSX / functional values
        ↓
  resolve & normalize (single pass)
        ↓
  RichIR { blocks[], htmlFragments[], media[], flags }
     ├── render()         → InputRichMessage { blocks, is_rtl?, skip_entity_detection? }
     ├── renderHtml()     → { html, media?, is_rtl?, skip_entity_detection? }
     └── renderToString() → html string (rejects fileId media attachments)
```

- **Single evaluation**: Functional components are executed once during `buildRichIR()`.
- **Media deduplication**: `fileId` attachments are deduplicated by `(mediaType, fileId)` composite key. In `renderHtml()`, each unique attachment is emitted in `media[]` and referenced in HTML as `tg://<type>?id=<index>`.
- **Output parity**: `isRtl` (`is_rtl`) and `skipEntityDetection` (`skip_entity_detection`) options are preserved across both `render()` and `renderHtml()`.

---

## 2. Public Entrypoints & Modules

- `packages/rich/lib/index.ts` — Main public barrel (`render`, `renderHtml`, `renderToString`, `buildRichIR`, components, error classes, limit constants, and types).
- `packages/rich/lib/components/` — Component modules (`text/`, `table/`, `media/`, `buttons/`, `advanced/`).
- `packages/rich/lib/ir/` — Single-pass IR builder (`buildRichIR`) and block/container normalizers.
- `packages/rich/lib/validation/` — Pre-flight validators for limits, nesting, buttons, maps, tables, and URLs.
- `packages/rich/lib/types/` — TypeScript contracts for Bot API 10.5 `InputRichMessage` and all 24 `InputRichBlock` discriminators.
