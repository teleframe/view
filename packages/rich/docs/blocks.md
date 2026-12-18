# Rich Blocks & Components Guide

`@teleframe/view/rich` provides typed JSX components, lowercase functional helpers, and `JSX.IntrinsicElements` definitions for all Telegram Rich Message blocks and inline elements.

---

## 1. Headings, Text & Lists

```tsx
/** @jsxImportSource @teleframe/view/rich */
import {
    Aside,
    Blockquote,
    Checkbox,
    Cite,
    Footer,
    H1,
    Hr,
    Li,
    Ol,
    P,
    Ul,
} from '@teleframe/view/rich';

<>
    <H1>Quarterly Summary</H1>
    <P>Key operational highlights for Q4.</P>
    <Blockquote expandable>Detailed audit log collapsed by default.</Blockquote>
    <Aside>
        Uptime reached 99.98%.
        <Cite>SRE Team</Cite>
    </Aside>
    <Ul>
        <Li>API gateway migrated</Li>
        <Li>Zero-downtime rollout</Li>
    </Ul>
    <Ol start={1}>
        <Li>Build</Li>
        <Li>Verify</Li>
    </Ol>
    <Checkbox checked>All checks passed</Checkbox>
    <Checkbox>Publish release notes</Checkbox>
    <Hr />
    <Footer>Generated automatically</Footer>
</>;
```

Note: `<Checkbox>` is a standalone block-level item (never nested inside `<Ul>`, `<Ol>`, or `<Li>`). Consecutive `<Checkbox>` items compile into a single `InputRichBlockList` (`has_checkbox: true`) and `<ul><li><input type="checkbox">...</li></ul>` in Rich HTML.

---

## 2. Tables & Collapsible Details

```tsx
/** @jsxImportSource @teleframe/view/rich */
import { Caption, Details, Summary, Table, Td, Th, Tr } from '@teleframe/view/rich';

<>
    <Table bordered striped compact>
        <Caption>Regional Latency</Caption>
        <Tr>
            <Th>Region</Th>
            <Th align="right">p95</Th>
        </Tr>
        <Tr>
            <Td>EU-Central</Td>
            <Td align="right">11 ms</Td>
        </Tr>
    </Table>

    <Details open>
        <Summary>Raw Diagnostics</Summary>
        <p>All 12 healthchecks succeeded.</p>
    </Details>
</>;
```

Tables enforce up to `20` columns (accounting for `colspan` and active `rowspan`). `<Caption>` is normalized to the first child in HTML and mapped to `caption` in `blocks[]`.

---

## 3. Media, Collages, Slideshows & Maps

```tsx
/** @jsxImportSource @teleframe/view/rich */
import { Collage, Document, Figcaption, Figure, Img, Map, Slideshow } from '@teleframe/view/rich';

<>
    <Figure>
        <Img fileId="AgACAgIAAxkBAA..." alt="Architecture diagram" />
        <Figcaption>System topology</Figcaption>
    </Figure>

    <Collage>
        <Img url="https://example.com/a.jpg" />
        <Img url="https://example.com/b.jpg" />
    </Collage>

    <Slideshow>
        <Img fileId="AgACAgIAAxkBAA_1" />
        <Img fileId="AgACAgIAAxkBAA_2" />
    </Slideshow>

    <Document fileId="BQACAgIAAxkBAA..." caption="Release artifact" />

    <Figure>
        <Map lat={52.52} long={13.405} zoom={12} width={600} height={400} />
        <Figcaption>Berlin Office</Figcaption>
    </Figure>
</>;
```

---

## 4. Math, Anchors, Buttons & Streaming Drafts

```tsx
/** @jsxImportSource @teleframe/view/rich */
import { Anchor, Button, ButtonRow, Math, MathBlock, Reference, Thinking, render } from '@teleframe/view/rich';

const draft = (
    <>
        <Thinking>
            <p>Analyzing query parameters...</p>
        </Thinking>
        <Anchor name="summary" />
        <p>
            Inline formula: <Math>E = mc^2</Math>
        </p>
        <MathBlock>\int_0^\infty e^{{-x^2}} dx = \frac{{\sqrt{{\pi}}}}{{2}}</MathBlock>
        <p>
            Jump to <Reference anchor="summary">Summary</Reference>.
        </p>
        <ButtonRow align="center">
            <Button type="callback_data" data="approve:1042" style="primary">
                Approve
            </Button>
            <Button type="copy_text" text="1042">
                Copy ID
            </Button>
        </ButtonRow>
    </>
);

const draftPayload = render(draft, { draft: true });
```
