/** @jsxImportSource @teleframe/view/rich */
/**
 * @fileoverview Rich Messages Stage 2 Tables, Details/Summary & Footnote References showcase
 * @module example/src/pages/rich-tables
 */

import {
    Bold,
    Caption,
    Code,
    Details,
    Footer,
    H2,
    H3,
    Hr,
    Italic,
    Link,
    P,
    Summary,
    Table,
    Td,
    Button,
    ButtonRow,
    Reference,
    Th,
    Tr,
    render,
    renderHtml,
    type InputRichMessage,
    type RichHtmlResult,
} from '@teleframe/view/rich';

/**
 * Demonstrates Stage 2 structured tables (bordered, striped, compact, colspan, rowspan, alignment),
 * collapsible <Details>/<Summary> blocks, and <Reference> footnotes.
 */
export const RichTablesPage = () => {
    return (
        <>
            <H2>📊 Rich Tables, Details &amp; Footnotes</H2>
            <P>
                Native Telegram tables support up to <Bold>20 columns</Bold> (accounting for{' '}
                <Code>colspan</Code> and <Code>rowspan</Code>), cell alignment, and built-in visual
                modifiers.
            </P>
            <Table bordered striped compact>
                <Caption>Engine Capabilities Comparison</Caption>
                <Tr>
                    <Th align="left">Feature</Th>
                    <Th align="center">Native HTML</Th>
                    <Th align="center">Rich Messages</Th>
                </Tr>
                <Tr>
                    <Td align="left">
                        Payload Limit <Link href="#fn-limit">[1]</Link>
                    </Td>
                    <Td align="center">4,096 UTF-16</Td>
                    <Td align="center">32,768 UTF-8</Td>
                </Tr>
                <Tr>
                    <Td align="left">Structured Tables</Td>
                    <Td align="center">—</Td>
                    <Td align="center">Up to 20 cols</Td>
                </Tr>
                <Tr>
                    <Td rowspan={2} valign="middle" align="left">
                        Rich Media
                    </Td>
                    <Td align="center">1 attachment</Td>
                    <Td align="center">50 attachments</Td>
                </Tr>
                <Tr>
                    <Td colspan={2} align="center">
                        Automatic fileId deduplication &amp; Collage/Slideshow
                    </Td>
                </Tr>
            </Table>
            <Hr />
            <H3>Collapsible Disclosure Blocks (&lt;Details&gt;)</H3>
            <Details open>
                <Summary>
                    <Bold>Open by default: Pre-flight Table Validation Rules</Bold>
                </Summary>
                <P>
                    The compiler tracks active <Code>rowspan</Code> occupancy across every row.
                    Exceeding 20 logical columns throws <Code>RichLimitError</Code>, while a{' '}
                    <Code>rowspan</Code> overflowing the bottom of the table throws{' '}
                    <Code>RichValidationError</Code>.
                </P>
            </Details>
            <Details>
                <Summary>Collapsed by default: Inspect Compiled JSON Structure</Summary>
                <P>
                    Each <Code>Table</Code> compiles to <Code>type: &apos;table&apos;</Code> with{' '}
                    <Code>bordered</Code>, <Code>striped</Code>, <Code>compact</Code>, and
                    normalized <Code>rows[].cells[]</Code>.
                </P>
            </Details>
            <P>
                <Reference name="fn-limit">
                    [1] Rich Messages allow 32,768 UTF-8 bytes, 500 blocks, and 16 levels of
                    nesting.
                </Reference>
            </P>
            <ButtonRow align="center">
                <Button type="callback_data" style="primary" data="rich_overview">
                    ⬅️ Rich Overview
                </Button>
                <Button type="callback_data" style="success" data="rich_media_math">
                    Next: Media &amp; Math ➡️
                </Button>
            </ButtonRow>
            <Footer>
                <Italic>Stage 2 Table, Details &amp; Reference Showcase</Italic>
            </Footer>
        </>
    );
};

export const compileRichTablesBlocks = (): InputRichMessage => render(<RichTablesPage />);
export const compileRichTablesHtml = (): RichHtmlResult => renderHtml(<RichTablesPage />);

export default RichTablesPage;
