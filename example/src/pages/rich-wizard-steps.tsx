/** @jsxImportSource @teleframe/view/rich */
/**
 * @fileoverview Step content panels for the interactive Rich Message Wizard
 * @module example/src/pages/rich-wizard-steps
 */

import {
    Bold,
    Button,
    ButtonRow,
    Code,
    Details,
    H3,
    Li,
    Mark,
    Ol,
    P,
    Summary,
    Table,
    Td,
    Th,
    Tr,
} from '@teleframe/view/rich';
import type { RichWizardState } from './rich-wizard';

export const WizardStepTarget = ({ state }: { state: RichWizardState }) => (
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
);

export const WizardStepFlags = ({ state }: { state: RichWizardState }) => (
    <>
        <H3>Step 2: Compiler Flags &amp; Text Direction</H3>
        <P>
            Toggle <Code>isRtl</Code> (right-to-left layout), <Code>skipEntityDetection</Code>, and
            streaming <Code>draft</Code> mode:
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
                {state.skipEntityDetection ? '✅ Skip Auto-Entities' : 'Auto-Entities: ON'}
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
);

export const WizardStepReview = ({ state }: { state: RichWizardState }) => (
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
);
