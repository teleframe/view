/** @jsxImportSource @teleframe/view/rich */
/**
 * @fileoverview Rich Messages overview & dual-target rendering showcase (Bot API 10.1/10.2)
 * @module example/src/pages/rich-overview
 */

import {
    Anchor,
    Aside,
    Blockquote,
    Bold,
    Cite,
    Code,
    CodeBlock,
    Footer,
    H1,
    H3,
    Hr,
    Italic,
    Li,
    Link,
    Mark,
    Ol,
    P,
    Sub,
    Sup,
    Button,
    ButtonRow,
    Checkbox,
    Ul,
    render,
    renderHtml,
    type InputRichMessage,
    type RichHtmlResult,
} from '@teleframe/view/rich';

export interface RichOverviewProps {
    firstName?: string;
}

/**
 * Rich Messages overview page demonstrating Stage 1 semantic blocks,
 * inline extensions (<Mark>, <Sub>, <Sup>), checklists, quotes, and <ButtonRow>.
 */
export const RichOverviewPage = ({ firstName = 'Explorer' }: RichOverviewProps = {}) => {
    return (
        <>
            <Anchor name="rich-top" />
            <H1>💎 Rich Messages (Bot API 10.1–10.5)</H1>
            <P>
                Welcome, <Bold>{firstName}</Bold>! <Code>@teleframe/view/rich</Code> compiles a
                single JSX or functional tree into native Telegram Rich Messages via{' '}
                <Mark>Rich IR</Mark>.
            </P>
            <Hr />
            <H3>1. Dual Compilation Targets</H3>
            <Checkbox checked>
                <Code>render(tree)</Code> → structured <Code>InputRichMessage</Code> ({' '}
                <Code>blocks</Code> ) without server-side HTML parsing
            </Checkbox>
            <Checkbox checked>
                <Code>renderHtml(tree)</Code> → Rich HTML + deduplicated <Code>media[]</Code>{' '}
                attachments
            </Checkbox>
            <Ul>
                <Li>
                    <Code>renderToString(tree)</Code> → pure Rich HTML string when no{' '}
                    <Code>fileId</Code> media is attached
                </Li>
            </Ul>
            <H3>2. Extended Typography &amp; Scientific Inline</H3>
            <P>
                Highlight key tokens with <Mark>semantic markers</Mark>, write chemical formulas
                like H<Sub>2</Sub>SO<Sub>4</Sub>, or exponents like 2<Sup>16</Sup> = 65536. Jump
                back to <Link href="#rich-top">top anchor</Link>.
            </P>
            <Blockquote expandable>
                <P>
                    <Bold>Expandable Rich Blockquote:</Bold> Supports nested paragraphs, lists, and
                    an explicit attribution footer via <Code>&lt;Cite&gt;</Code>.
                </P>
                <Cite>Telegram Bot API 10.1 Specification</Cite>
            </Blockquote>
            <Aside>
                Pull-quote block (<Code>&lt;Aside&gt;</Code>) for editorial callouts.
                <Cite>@teleframe/view/rich</Cite>
            </Aside>
            <H3>3. Ordered Lists &amp; Bot API Delivery</H3>
            <Ol start={2} type="a">
                <Li>Author screens in TSX with the universal @teleframe/view JSX runtime</Li>
                <Li>Compile via render(tree), renderHtml(tree), or asRichMessage(tree)</Li>
                <Li>Send via sendRichMessage JSON or edit in place with isSameRichMessage()</Li>
            </Ol>
            <CodeBlock language="typescript">
                {`import { asRichMessage } from '@teleframe/view/rich/helpers';

const body = { chat_id, ...asRichMessage(<RichOverviewPage />) };
await fetch(\`https://api.telegram.org/bot\${token}/sendRichMessage\`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
});`}
            </CodeBlock>
            <ButtonRow align="center">
                <Button type="callback_data" style="primary" data="rich_tables">
                    📊 Tables &amp; Details
                </Button>
                <Button type="callback_data" style="success" data="rich_media_math">
                    🖼️ Media, Math &amp; Map
                </Button>
            </ButtonRow>
            <ButtonRow align="center">
                <Button type="callback_data" style="link" data="rich_buttons_hub">
                    🎛️ Rich Buttons Lab
                </Button>
                <Button type="callback_data" style="link" data="rich_draft_start">
                    🤖 Streaming Draft
                </Button>
            </ButtonRow>
            <Footer>
                <Italic>
                    Compiled by @teleframe/view/rich • 32 KB UTF-8 &amp; 500-block validated
                </Italic>
            </Footer>
        </>
    );
};

export const compileRichOverviewBlocks = (props?: RichOverviewProps): InputRichMessage => {
    return render(<RichOverviewPage {...props} />);
};

export const compileRichOverviewHtml = (props?: RichOverviewProps): RichHtmlResult => {
    return renderHtml(<RichOverviewPage {...props} />);
};

export default RichOverviewPage;
