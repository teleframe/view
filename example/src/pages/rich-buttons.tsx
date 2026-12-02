/** @jsxImportSource @teleframe/view/rich */
/**
 * @fileoverview Rich Messages Interactive Buttons & Multi-Variant Interactions showcase
 * @module example/src/pages/rich-buttons
 */

import {
    Bold,
    Code,
    Footer,
    H2,
    H3,
    Hr,
    Italic,
    P,
    Button,
    ButtonRow,
    render,
    renderHtml,
    type InputRichMessage,
    type RichHtmlResult,
} from '@teleframe/view/rich';

export interface RichButtonsState {
    counter: number;
    selectedPlan: 'starter' | 'pro' | 'enterprise';
    notificationsEnabled: boolean;
    lastAction: string;
}

export const DEFAULT_RICH_BUTTONS_STATE: RichButtonsState = {
    counter: 1,
    selectedPlan: 'pro',
    notificationsEnabled: true,
    lastAction: 'Initial state loaded',
};

/**
 * Demonstrates all Telegram Rich Message button types, styles (primary, success, danger, link),
 * row alignments (left, center, right), copy_text, inline query switches, disabled state,
 * and stateful interactive controls.
 */
export const RichButtonsPage = (state: RichButtonsState = DEFAULT_RICH_BUTTONS_STATE) => {
    return (
        <>
            <H2>🎛️ Rich Buttons &amp; Interaction Lab</H2>
            <P>
                Rich Messages support native <Code>&lt;ButtonRow&gt;</Code> blocks with{' '}
                <Code>align=&quot;left | center | right&quot;</Code> and 9 distinct button action
                types.
            </P>
            <Hr />
            <H3>1. Live Stateful Controls (In-Message State)</H3>
            <P>
                • Counter: <Bold>{state.counter}</Bold> | Tier:{' '}
                <Bold>{state.selectedPlan.toUpperCase()}</Bold> | Alerts:{' '}
                <Bold>{state.notificationsEnabled ? 'ON 🔔' : 'OFF 🔕'}</Bold>
                <br />• Last event: <Italic>{state.lastAction}</Italic>
            </P>
            <ButtonRow align="center">
                <Button type="callback_data" style="danger" data="rbtn:dec">
                    ➖ Decrement
                </Button>
                <Button type="callback_data" style="primary" data="rbtn:inc">
                    ➕ Increment ({state.counter})
                </Button>
                <Button
                    type="callback_data"
                    style={state.notificationsEnabled ? 'success' : 'link'}
                    data="rbtn:toggle_notify"
                >
                    {state.notificationsEnabled ? '🔔 Mute' : '🔕 Unmute'}
                </Button>
            </ButtonRow>
            <ButtonRow align="center">
                <Button
                    type="callback_data"
                    style={state.selectedPlan === 'starter' ? 'success' : 'link'}
                    data="rbtn:plan:starter"
                >
                    {state.selectedPlan === 'starter' ? '✅ Starter' : 'Starter'}
                </Button>
                <Button
                    type="callback_data"
                    style={state.selectedPlan === 'pro' ? 'success' : 'link'}
                    data="rbtn:plan:pro"
                >
                    {state.selectedPlan === 'pro' ? '✅ Pro' : 'Pro'}
                </Button>
                <Button
                    type="callback_data"
                    style={state.selectedPlan === 'enterprise' ? 'success' : 'link'}
                    data="rbtn:plan:enterprise"
                >
                    {state.selectedPlan === 'enterprise' ? '✅ Enterprise' : 'Enterprise'}
                </Button>
            </ButtonRow>
            <Hr />
            <H3>2. All Rich Button Types &amp; Row Alignments</H3>
            <ButtonRow align="left">
                <Button type="url" style="primary" url="https://core.telegram.org/bots/api">
                    🌐 URL (Primary)
                </Button>
                <Button type="copy_text" style="success" text="bun add @teleframe/view">
                    📋 Copy Command
                </Button>
                <Button type="disabled" style="danger">
                    🔒 Locked
                </Button>
            </ButtonRow>
            <ButtonRow align="right">
                <Button type="switch_inline_query_current_chat" query="rich demo ">
                    🔍 Inline Current Chat
                </Button>
                <Button
                    type="switch_inline_query_chosen_chat"
                    query="share rich"
                    allowUserChats
                    allowGroupChats
                >
                    📤 Choose Chat
                </Button>
            </ButtonRow>
            <ButtonRow align="center">
                <Button type="callback_data" style="link" data="rich_inspect_payload">
                    🔍 Inspect Compiled JSON &amp; HTML
                </Button>
                <Button type="callback_data" style="primary" data="rich_overview">
                    ⬅️ Rich Overview
                </Button>
            </ButtonRow>
            <Footer>
                <Italic>
                    Interactive Rich Button Matrix • styles: primary, success, danger, link
                </Italic>
            </Footer>
        </>
    );
};

export const compileRichButtonsBlocks = (state?: RichButtonsState): InputRichMessage =>
    render(<RichButtonsPage {...(state ?? DEFAULT_RICH_BUTTONS_STATE)} />);

export const compileRichButtonsHtml = (state?: RichButtonsState): RichHtmlResult =>
    renderHtml(<RichButtonsPage {...(state ?? DEFAULT_RICH_BUTTONS_STATE)} />);

export default RichButtonsPage;
