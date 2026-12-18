# Overview & Philosophy

`@teleframe/view/rich` is a declarative TypeScript/JSX and zero-JSX compiler for **Telegram Bot API Rich Messages** (`sendRichMessage` and `sendRichMessageDraft`, targeting Bot API 10.5).

---

## Why `@teleframe/view/rich`?

Rich Messages introduce structured layouts (headings, tables with `colspan`/`rowspan`, collapsible `<details>`, LaTeX math, media collages, maps, inline button rows, and streaming `<tg-thinking>` drafts), along with strict payload limits and nesting rules.

`@teleframe/view/rich` compiles one component tree into either target:

```tsx
/** @jsxImportSource @teleframe/view/rich */
import {
    Bold,
    Button,
    ButtonRow,
    H1,
    P,
    Table,
    Td,
    Th,
    Tr,
    render,
    renderHtml,
} from '@teleframe/view/rich';

function DeploymentReport({ version, latencyMs }: { version: string; latencyMs: number }) {
    return (
        <>
            <H1>Deployment {version}</H1>
            <P>
                Status: <Bold>Healthy</Bold>
            </P>
            <Table bordered striped>
                <Tr>
                    <Th>Metric</Th>
                    <Th align="right">Value</Th>
                </Tr>
                <Tr>
                    <Td>p95 Latency</Td>
                    <Td align="right">{latencyMs} ms</Td>
                </Tr>
            </Table>
            <ButtonRow align="center">
                <Button type="url" style="primary" url="https://status.example.com">
                    Open Dashboard
                </Button>
            </ButtonRow>
        </>
    );
}

// 1. Structured InputRichMessage (blocks[]) for direct Bot API JSON:
const payload = render(<DeploymentReport version="v2.4.0" latencyMs={14} />);

// 2. Rich HTML + deduplicated media[] attachments:
const { html, media } = renderHtml(<DeploymentReport version="v2.4.0" latencyMs={14} />);
```

### Core Design Principles

- **Single-pass Rich IR**: Functional components are evaluated once and compiled into `RichIR`, then emitted as either `InputRichMessage` (`blocks[]`) or Rich HTML (`{ html, media? }`).
- **Three Authoring Styles**: Use JSX components (`<H1>`, `<Button>`), typed lowercase intrinsic tags (`<h1>`, `<tg-button>`, `<button>`), or zero-JSX functional helpers (`h1()`, `button()`).
- **Pre-flight Validation**: Enforces UTF-8 byte limits (`32,768`), block counts (`500`), nesting depth (`16`), media attachments (`50`), table columns (`20`), button rules, map bounds, and safe URL schemes before any network call.
- **Zero Runtime Dependencies**: Runs on Bun, Node.js, and Deno.
