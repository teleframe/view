/** @jsxImportSource @teleframe/view/rich */
/**
 * @fileoverview Rich IR & Payload Inspector + Multi-Variant Interaction showcase
 * @module example/src/pages/rich-inspector
 */

import {
    Bold,
    Code,
    CodeBlock,
    Details,
    Footer,
    H2,
    H3,
    Italic,
    P,
    Summary,
    Table,
    Td,
    Button,
    ButtonRow,
    Th,
    Tr,
    render,
    renderHtml,
    type InputRichMessage,
    type RichHtmlResult,
} from '@teleframe/view/rich';

export type RichInspectorTarget = 'overview' | 'tables' | 'media_math' | 'buttons' | 'functional';
export type RichInspectorMode = 'blocks' | 'html';

export interface RichInspectorProps {
    target: RichInspectorTarget;
    mode: RichInspectorMode;
    compiledBlocks: InputRichMessage;
    compiledHtml: RichHtmlResult;
}

const truncatePreview = (raw: string, maxChars = 1800): string => {
    if (raw.length <= maxChars) return raw;
    return `${raw.slice(0, maxChars)}\n... [truncated ${raw.length - maxChars} chars]`;
};

/**
 * Interactive inspector allowing users to switch between Rich screens and inspect
 * both compilation targets (`render()` JSON blocks vs `renderHtml()` HTML + media)
 * side by side.
 */
export const RichInspectorPage = ({
    target,
    mode,
    compiledBlocks,
    compiledHtml,
}: RichInspectorProps) => {
    const blockTypes = (compiledBlocks.blocks ?? []).map((b) => b.type);
    const jsonPreview = truncatePreview(JSON.stringify(compiledBlocks, null, 2));
    const htmlPreview = truncatePreview(compiledHtml.html);
    const mediaCount = compiledHtml.media?.length ?? 0;

    return (
        <>
            <H2>🔍 Rich IR &amp; Payload Inspector</H2>
            <P>
                Target screen: <Bold>{target}</Bold> | View mode:{' '}
                <Bold>{mode === 'blocks' ? 'JSON Blocks (render)' : 'Rich HTML (renderHtml)'}</Bold>
            </P>
            <Table bordered compact>
                <Tr>
                    <Th align="left">Metric</Th>
                    <Th align="right">Value</Th>
                </Tr>
                <Tr>
                    <Td>Compiled Top-Level Blocks</Td>
                    <Td align="right">{blockTypes.length}</Td>
                </Tr>
                <Tr>
                    <Td>HTML UTF-8 Bytes</Td>
                    <Td align="right">{new TextEncoder().encode(compiledHtml.html).length}</Td>
                </Tr>
                <Tr>
                    <Td>Deduplicated Media Slots</Td>
                    <Td align="right">{mediaCount}</Td>
                </Tr>
            </Table>
            <Details open>
                <Summary>
                    <Bold>Block Pipeline ({blockTypes.length} blocks)</Bold>
                </Summary>
                <P>
                    <Code>{blockTypes.join(' → ') || '(empty)'}</Code>
                </P>
            </Details>
            <H3>{mode === 'blocks' ? 'Compiled InputRichMessage JSON:' : 'Compiled Rich HTML:'}</H3>
            <CodeBlock language={mode === 'blocks' ? 'json' : 'html'}>
                {mode === 'blocks' ? jsonPreview : htmlPreview}
            </CodeBlock>
            <ButtonRow align="center">
                <Button
                    type="callback_data"
                    style={mode === 'blocks' ? 'success' : 'link'}
                    data={`rinsp:${target}:blocks`}
                >
                    📦 Blocks JSON
                </Button>
                <Button
                    type="callback_data"
                    style={mode === 'html' ? 'success' : 'link'}
                    data={`rinsp:${target}:html`}
                >
                    🌐 Rich HTML
                </Button>
            </ButtonRow>
            <ButtonRow align="center">
                <Button
                    type="callback_data"
                    style={target === 'overview' ? 'primary' : 'link'}
                    data={`rinsp:overview:${mode}`}
                >
                    Overview
                </Button>
                <Button
                    type="callback_data"
                    style={target === 'tables' ? 'primary' : 'link'}
                    data={`rinsp:tables:${mode}`}
                >
                    Tables
                </Button>
                <Button
                    type="callback_data"
                    style={target === 'media_math' ? 'primary' : 'link'}
                    data={`rinsp:media_math:${mode}`}
                >
                    Media/Math
                </Button>
                <Button
                    type="callback_data"
                    style={target === 'buttons' ? 'primary' : 'link'}
                    data={`rinsp:buttons:${mode}`}
                >
                    Buttons
                </Button>
                <Button
                    type="callback_data"
                    style={target === 'functional' ? 'primary' : 'link'}
                    data={`rinsp:functional:${mode}`}
                >
                    No-JSX
                </Button>
            </ButtonRow>
            <ButtonRow align="center">
                <Button type="callback_data" style="primary" data="rich_overview">
                    ⬅️ Back to Rich Overview
                </Button>
            </ButtonRow>
            <Footer>
                <Italic>Single-pass Rich IR • Zero external runtime dependencies</Italic>
            </Footer>
        </>
    );
};

export const compileRichInspectorBlocks = (props: RichInspectorProps): InputRichMessage =>
    render(<RichInspectorPage {...props} />);

export const compileRichInspectorHtml = (props: RichInspectorProps): RichHtmlResult =>
    renderHtml(<RichInspectorPage {...props} />);

export default RichInspectorPage;
