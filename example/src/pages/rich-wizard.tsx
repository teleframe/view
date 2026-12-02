/** @jsxImportSource @teleframe/view/rich */
/**
 * @fileoverview Multi-step interactive Rich Message Wizard & Quiz showcase
 * @module example/src/pages/rich-wizard
 */

import {
    Blockquote,
    Bold,
    Button,
    ButtonRow,
    Code,
    Footer,
    H2,
    Hr,
    Italic,
    P,
    render,
    renderHtml,
    type InputRichMessage,
    type RichHtmlResult,
} from '@teleframe/view/rich';
import { WizardStepFlags, WizardStepReview, WizardStepTarget } from './rich-wizard-steps';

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
 */
export const RichWizardPage = (state: RichWizardState = DEFAULT_RICH_WIZARD_STATE) => (
    <>
        <H2>🧭 Interactive Rich Configurator (Step {state.step} / 3)</H2>
        <P>
            Configure your <Bold>@teleframe/view/rich</Bold> compilation pipeline interactively
            using native <Code>&lt;ButtonRow&gt;</Code> controls:
        </P>
        <Hr />
        {state.step === 1 ? <WizardStepTarget state={state} /> : null}
        {state.step === 2 ? <WizardStepFlags state={state} /> : null}
        {state.step === 3 ? <WizardStepReview state={state} /> : null}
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
                <Button type="callback_data" style="primary" data={`rwiz:step:${state.step + 1}`}>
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
