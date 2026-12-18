/** @jsxImportSource @teleframe/view/rich */
/**
 * @fileoverview Recipe 04 — Flagship Bot API 10.5 Rich Release Report
 *
 * Demonstrates:
 * - Structured `<Table>` with `<Caption>`, `bordered`, `striped`, `compact`, and column `align`
 * - Collapsible `<Details>` / `<Summary>` disclosure section
 * - `<Checkbox>` release verification checklist
 * - `<MathBlock>` SLO reliability formula
 * - `<ButtonRow>` action buttons
 * - Deduplicated `fileId` media inside `<Collage>` + `<Figure>` compiled with `renderHtml()`
 *
 * Run:
 *   bun run example/recipes/04-rich-release-report.tsx
 */

import {
    Bold,
    Button,
    ButtonRow,
    Caption,
    Checkbox,
    Code,
    Collage,
    Details,
    Figcaption,
    Figure,
    Footer,
    H1,
    H3,
    Hr,
    Img,
    Italic,
    MathBlock,
    P,
    Summary,
    Table,
    Td,
    Th,
    Tr,
    render,
    renderHtml,
    type InputRichMessage,
    type RichHtmlResult,
} from '@teleframe/view/rich';

export interface ReleaseReportProps {
    version: string;
    commitSha: string;
    diagramFileId: string;
    screenshotFileId: string;
}

export const RichReleaseReport = ({
    version,
    commitSha,
    diagramFileId,
    screenshotFileId,
}: ReleaseReportProps) => (
    <>
        <H1>🚀 Release Report — {version}</H1>
        <P>
            Commit <Code>{commitSha}</Code> passed canary verification across all regions and is
            ready for global rollout.
        </P>

        <Table bordered striped compact>
            <Caption>Canary Telemetry vs Previous Release</Caption>
            <Tr>
                <Th align="left">Metric</Th>
                <Th align="right">Baseline</Th>
                <Th align="right">Canary</Th>
                <Th align="center">Status</Th>
            </Tr>
            <Tr>
                <Td align="left">p95 Latency</Td>
                <Td align="right">42 ms</Td>
                <Td align="right">36 ms</Td>
                <Td align="center">Improved</Td>
            </Tr>
            <Tr>
                <Td align="left">Error Rate</Td>
                <Td align="right">0.05%</Td>
                <Td align="right">0.02%</Td>
                <Td align="center">Nominal</Td>
            </Tr>
            <Tr>
                <Td align="left">Memory Footprint</Td>
                <Td align="right">184 MB</Td>
                <Td align="right">176 MB</Td>
                <Td align="center">Nominal</Td>
            </Tr>
        </Table>

        <Hr />
        <H3>Release Checklist</H3>
        <Checkbox checked>All unit, cross-runtime, and smoke tests passing</Checkbox>
        <Checkbox checked>Database migrations verified on staging snapshot</Checkbox>
        <Checkbox>Promote traffic from 10% canary to 100% production</Checkbox>

        <H3>SLO Error Budget Formula</H3>
        <MathBlock>{'B_{\\text{rem}} = 1 - \\frac{E_{\\text{obs}}}{1 - \\text{SLO}}'}</MathBlock>

        <H3>Visual Artifacts (Deduplicated fileId Media)</H3>
        {/* Reusing `diagramFileId` twice demonstrates automatic media[] deduplication in renderHtml(). */}
        <Collage>
            <Img fileId={diagramFileId} />
            <Img fileId={screenshotFileId} />
        </Collage>
        <Figure>
            <Img fileId={diagramFileId} />
            <Figcaption>Architecture snapshot (reuses the same Telegram fileId)</Figcaption>
        </Figure>

        <Details>
            <Summary>
                <Bold>Rollback Procedure</Bold>
            </Summary>
            <P>
                Run <Code>deploy rollback --to previous</Code> if 5xx errors exceed 0.5% for two
                consecutive minutes. No destructive schema changes were included in {version}.
            </P>
        </Details>

        <ButtonRow align="center">
            <Button type="callback_data" style="success" data={`release:promote:${version}`}>
                ✅ Promote to 100%
            </Button>
            <Button type="callback_data" style="danger" data={`release:rollback:${version}`}>
                ↩️ Rollback
            </Button>
        </ButtonRow>
        <ButtonRow align="center">
            <Button
                type="url"
                style="link"
                url={`https://github.com/teleframe/view/releases/tag/${version}`}
            >
                View Changelog
            </Button>
        </ButtonRow>

        <Footer>
            <Italic>Compiled with @teleframe/view/rich · Bot API 10.5 Rich Message</Italic>
        </Footer>
    </>
);

export const buildReleaseReportPayloads = (
    props: ReleaseReportProps,
): { blocks: InputRichMessage; html: RichHtmlResult } => {
    const tree = <RichReleaseReport {...props} />;
    return {
        blocks: render(tree),
        html: renderHtml(tree),
    };
};

if (import.meta.main) {
    const { blocks, html } = buildReleaseReportPayloads({
        version: 'v2.4.0',
        commitSha: '9f4c2e1',
        diagramFileId: 'AgACAgIAAxkBAA_DIAGRAM_ID',
        screenshotFileId: 'AgACAgIAAxkBAA_SCREENSHOT_ID',
    });

    console.log('Blocks count:', blocks.blocks?.length ?? 0);
    console.log('RichHTML length:', html.html.length);
    console.log('Deduplicated media entries:', html.media?.length ?? 0);
}
