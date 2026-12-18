/** @jsxImportSource @teleframe/view/rich */
/**
 * @fileoverview Rich Messages (Bot API 10.5) benchmark scenarios
 * @module example/benchmark/scenarios-rich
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
    Img,
    Italic,
    MathBlock,
    P,
    Slideshow,
    Summary,
    Table,
    Td,
    Th,
    Thinking,
    Tr,
    render,
    renderFinal,
    renderHtml,
} from '@teleframe/view/rich';
import { measureScenario } from './runner';

const releaseReportTree = (
    <>
        <H1>Release Report v2.4.0</H1>
        <P>
            Build <Code>9f4c2e1</Code> verified across EU, US, and APAC clusters.
        </P>
        <Table bordered striped compact>
            <Caption>Telemetry Comparison</Caption>
            <Tr>
                <Th align="left">Metric</Th>
                <Th align="right">Baseline</Th>
                <Th align="right">Canary</Th>
                <Th align="center">Delta</Th>
            </Tr>
            <Tr>
                <Td align="left">p95 Latency</Td>
                <Td align="right">42 ms</Td>
                <Td align="right">36 ms</Td>
                <Td align="center">-14%</Td>
            </Tr>
            <Tr>
                <Td align="left">Error Rate</Td>
                <Td align="right">0.05%</Td>
                <Td align="right">0.02%</Td>
                <Td align="center">-60%</Td>
            </Tr>
        </Table>
        <Checkbox checked>Unit &amp; integration tests passed</Checkbox>
        <Checkbox checked>Migrations validated</Checkbox>
        <Checkbox>Promote canary to 100%</Checkbox>
        <MathBlock>{'B_{\\text{rem}} = 1 - \\frac{E_{\\text{obs}}}{1 - \\text{SLO}}'}</MathBlock>
        <Details>
            <Summary>
                <Bold>Rollback Instructions</Bold>
            </Summary>
            <P>
                Execute <Code>deploy rollback</Code> if error rate exceeds 0.5%.
            </P>
        </Details>
        <ButtonRow align="center">
            <Button type="callback_data" style="success" data="promote">
                Promote
            </Button>
            <Button type="callback_data" style="danger" data="rollback">
                Rollback
            </Button>
        </ButtonRow>
        <Footer>
            <Italic>Rich Release Report Benchmark</Italic>
        </Footer>
    </>
);

const columnIndices = Array.from({ length: 20 }, (_, i) => i);
const wideTableTree = (
    <Table bordered compact>
        <Caption>20-Column Matrix (Max Bot API Width)</Caption>
        <Tr>
            {columnIndices.map((c) => (
                <Th align="center">{`C${c + 1}`}</Th>
            ))}
        </Tr>
        {Array.from({ length: 4 }, (_, r) => (
            <Tr>
                {columnIndices.map((c) => (
                    <Td align="right">{`${r}:${c}`}</Td>
                ))}
            </Tr>
        ))}
    </Table>
);

const mediaGalleryTree = (
    <>
        <H3>Deduplicated fileId Gallery</H3>
        <Collage>
            <Img fileId="AgAC_FILE_ALPHA" />
            <Img fileId="AgAC_FILE_BETA" />
            <Img fileId="AgAC_FILE_ALPHA" />
            <Img fileId="AgAC_FILE_GAMMA" />
        </Collage>
        <Slideshow>
            <Figure>
                <Img fileId="AgAC_FILE_ALPHA" />
                <Figcaption>Reused Alpha</Figcaption>
            </Figure>
            <Figure>
                <Img fileId="AgAC_FILE_BETA" />
                <Figcaption>Reused Beta</Figcaption>
            </Figure>
            <Figure>
                <Img fileId="AgAC_FILE_DELTA" />
                <Figcaption>Unique Delta</Figcaption>
            </Figure>
        </Slideshow>
    </>
);

const thinkingDraftTree = (
    <>
        <H3>AI Deployment Advisor</H3>
        <Thinking>
            <P>
                <Bold>Reasoning step 1:</Bold> Inspecting canary error budget and p95 latency...
            </P>
        </Thinking>
        <Checkbox checked>Read diff</Checkbox>
        <Checkbox>Evaluate canary</Checkbox>
        <P>Canary looks healthy across all three regions. Safe to promote.</P>
    </>
);

export function runRichScenarios(): void {
    console.log('\n📂 5. RICH MESSAGES (Bot API 10.5 Blocks, RichHTML, Media Dedup & Drafts):');
    console.log(
        '----------------------------------------------------------------------------------------------------',
    );

    measureScenario('Rich Messages', '5.1 Release Report (blocks)', 'RICH', 3000, 5, () =>
        render(releaseReportTree),
    );
    measureScenario('Rich Messages', '5.1 Release Report (RichHTML)', 'RICH_HTML', 3000, 5, () =>
        renderHtml(releaseReportTree),
    );

    measureScenario('Rich Messages', '5.2 20-Column Wide Table (blocks)', 'RICH', 2000, 5, () =>
        render(wideTableTree),
    );
    measureScenario(
        'Rich Messages',
        '5.2 20-Column Wide Table (RichHTML)',
        'RICH_HTML',
        2000,
        5,
        () => renderHtml(wideTableTree),
    );

    measureScenario(
        'Rich Messages',
        '5.3 Media Gallery + fileId dedup (RichHTML)',
        'RICH_HTML',
        3000,
        5,
        () => renderHtml(mediaGalleryTree),
    );

    measureScenario(
        'Rich Messages',
        '5.4 <Thinking> Draft (draft: true)',
        'RICH_DRAFT',
        4000,
        5,
        () => render(thinkingDraftTree, { draft: true }),
    );
    measureScenario(
        'Rich Messages',
        '5.4 <Thinking> Final (renderFinal)',
        'RICH_FINAL',
        4000,
        5,
        () => renderFinal(thinkingDraftTree),
    );
}
