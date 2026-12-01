/** @jsxImportSource @teleframe/view/rich */
/**
 * @fileoverview Multi-step interactive Rich Message Wizard & Quiz showcase
 * Demonstrates stateful multi-screen flows, RTL mode (`isRtl`), entity detection toggling,
 * and interactive choices inside a single Rich Message.
 * @module example/src/pages/rich-wizard
 */

import {
    Blockquote,
    Bold,
    Code,
    Details,
    Footer,
    H2,
    H3,
    Hr,
    Italic,
    Li,
    Mark,
    Ol,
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

export interface RichWizardState {
    step: 1 | 2 | 3;
    targetApi: 'blocks' | 'html' | 'hybrid';
    isRtl: boolean;
    skipEntityDetection: boolean;
    useDraftThinking: boolean;
}

export const DEFAULT_RICH_WIZARD_STATE: RichWizardState = {
    step: 1,
    targetApi: 'blocks',
    isRtl: false,
    skipEntityDetection: false,
    useDraftThinking: true,
};

/**
 * Multi-step interactive configurator built purely with @teleframe/view/rich components.
 * Allows users to step through architecture choices, toggle compiler flags (`isRtl`,
 * `skipEntityDetection`), and preview the resulting configuration table.
 */
export const RichWizardPage = (state: RichWizardState = DEFAULT_RICH_WIZARD_STATE) => {
    return (
        <>
            <H2>🧭 Interactive Rich Configurator (Step {state.step} / 3)</H2>
            <P>
                Configure your <Bold>@teleframe/view/rich</Bold> compilation pipeline interactively
                using native <Code>&lt;ButtonRow&gt;</Code> controls:
            </P>
            <Hr />
            {state.step === 1 ? (
                <>
                    <H3>Step 1: Choose Compilation Target</H3>
                    <P>
                        Select whether your bot sends structured <Mark>JSON blocks</Mark> via{' '}
                        <Code>render()</Code> or serialized <Mark>Rich HTML + media</Mark> via{' '}
                        <Code>renderHtml()</Code>.
                    </P>
                    <ButtonRow align="center">
                        <Button
                            type="callback_data"
                            style={state.targetApi === 'blocks' ? 'success' : 'link'}
                            data="rwiz:target:blocks"
                        >
                            {state.targetApi === 'blocks' ? '✅ JSON Blocks' : 'JSON Blocks'}
                        </Button>
                        <Button
                            type="callback_data"
                            style={state.targetApi === 'html' ? 'success' : 'link'}
                            data="rwiz:target:html"
                        >
                            {state.targetApi === 'html' ? '✅ Rich HTML' : 'Rich HTML'}
                        </Button>
                        <Button
                            type="callback_data"
                            style={state.targetApi === 'hybrid' ? 'success' : 'link'}
                            data="rwiz:target:hybrid"
                        >
                            {state.targetApi === 'hybrid' ? '✅ Dual IR' : 'Dual IR'}
                        </Button>
                    </ButtonRow>
                </>
            ) : null}
            {state.step === 2 ? (
                <>
                    <H3>Step 2: Compiler Flags &amp; Text Direction</H3>
                    <P>
                        Toggle <Code>isRtl</Code> (right-to-left layout),{' '}
                        <Code>skipEntityDetection</Code>, and streaming <Code>draft</Code> mode:
                    </P>
                    <ButtonRow align="center">
                        <Button
                            type="callback_data"
                            style={state.isRtl ? 'success' : 'link'}
                            data="rwiz:toggle:rtl"
                        >
                            {state.isRtl ? '✅ RTL: ON' : 'RTL: OFF'}
                        </Button>
                        <Button
                            type="callback_data"
                            style={state.skipEntityDetection ? 'success' : 'link'}
                            data="rwiz:toggle:skip_entities"
                        >
                            {state.skipEntityDetection
                                ? '✅ Skip Auto-Entities'
                                : 'Auto-Entities: ON'}
                        </Button>
                    </ButtonRow>
                    <ButtonRow align="center">
                        <Button
                            type="callback_data"
                            style={state.useDraftThinking ? 'success' : 'link'}
                            data="rwiz:toggle:draft"
                        >
                            {state.useDraftThinking ? '✅ AI Thinking Drafts' : 'No Drafts'}
                        </Button>
                    </ButtonRow>
                </>
            ) : null}
            {state.step === 3 ? (
                <>
                    <H3>Step 3: Review Generated Pipeline Summary</H3>
                    <Table bordered striped compact>
                        <Tr>
                            <Th align="left">Option</Th>
                            <Th align="right">Configured Value</Th>
                        </Tr>
                        <Tr>
                            <Td>Target Mode</Td>
                            <Td align="right">{state.targetApi}</Td>
                        </Tr>
                        <Tr>
                            <Td>is_rtl</Td>
                            <Td align="right">{String(state.isRtl)}</Td>
                        </Tr>
                        <Tr>
                            <Td>skip_entity_detection</Td>
                            <Td align="right">{String(state.skipEntityDetection)}</Td>
                        </Tr>
                        <Tr>
                            <Td>Streaming Thinking</Td>
                            <Td align="right">{state.useDraftThinking ? 'Enabled' : 'Disabled'}</Td>
                        </Tr>
                    </Table>
                    <Details open>
                        <Summary>
                            <Bold>Recommended Delivery Calls</Bold>
                        </Summary>
                        <Ol start={1}>
                            <Li>Compile tree with render(tree, options)</Li>
                            {state.useDraftThinking ? (
                                <Li>Stream intermediate steps via replyWithRichMessageDraft()</Li>
                            ) : null}
                            <Li>Persist final message via replyWithRichMessage()</Li>
                        </Ol>
                    </Details>
                </>
            ) : null}
            <Blockquote>
                <P>
                    Active flags: <Code>isRtl={String(state.isRtl)}</Code>,{' '}
                    <Code>skipEntityDetection={String(state.skipEntityDetection)}</Code>
                </P>
            </Blockquote>
            <ButtonRow align="center">
                {state.step > 1 ? (
                    <Button type="callback_data" style="link" data={`rwiz:step:${state.step - 1}`}>
                        ⬅️ Previous Step
                    </Button>
                ) : null}
                {state.step < 3 ? (
                    <Button
                        type="callback_data"
                        style="primary"
                        data={`rwiz:step:${state.step + 1}`}
                    >
                        Next Step ➡️
                    </Button>
                ) : (
                    <Button type="callback_data" style="success" data="rwiz:reset">
                        🔄 Reset Wizard
                    </Button>
                )}
                <Button type="callback_data" style="link" data="rich_overview">
                    💎 Rich Hub
                </Button>
            </ButtonRow>
            <Footer>
                <Italic>Multi-step Interactive Rich Wizard • Step {state.step} of 3</Italic>
            </Footer>
        </>
    );
};

export const compileRichWizardBlocks = (state: RichWizardState): InputRichMessage =>
    render(<RichWizardPage {...state} />, {
        isRtl: state.isRtl,
        skipEntityDetection: state.skipEntityDetection,
    });

export const compileRichWizardHtml = (state: RichWizardState): RichHtmlResult =>
    renderHtml(<RichWizardPage {...state} />, {
        isRtl: state.isRtl,
        skipEntityDetection: state.skipEntityDetection,
    });

export default RichWizardPage;
