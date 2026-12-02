/**
 * @fileoverview Stateful session store and payload helpers for Rich Message callbacks
 * @module examples/src/rich-callback-state
 */

import {
    DEFAULT_RICH_BUTTONS_STATE,
    DEFAULT_RICH_WIZARD_STATE,
    compileRichButtonsBlocks,
    compileRichButtonsHtml,
    compileRichFunctionalBlocks,
    compileRichFunctionalHtml,
    compileRichMediaMathBlocks,
    compileRichMediaMathHtml,
    compileRichOverviewBlocks,
    compileRichOverviewHtml,
    compileRichTablesBlocks,
    compileRichTablesHtml,
    type RichButtonsState,
    type RichInspectorTarget,
    type RichWizardState,
} from './pages';

const buttonStates = new Map<string, RichButtonsState>();
const wizardStates = new Map<string, RichWizardState>();

export const getSessionKey = (chatId?: number, userId?: number): string =>
    `${chatId ?? 0}:${userId ?? 0}`;

export const getButtonState = (key: string): RichButtonsState => {
    const existing = buttonStates.get(key);
    if (existing) return existing;
    const fresh: RichButtonsState = { ...DEFAULT_RICH_BUTTONS_STATE };
    buttonStates.set(key, fresh);
    return fresh;
};

export const getWizardState = (key: string): RichWizardState => {
    const existing = wizardStates.get(key);
    if (existing) return existing;
    const fresh: RichWizardState = { ...DEFAULT_RICH_WIZARD_STATE };
    wizardStates.set(key, fresh);
    return fresh;
};

export const getInspectorTargetPayload = (target: RichInspectorTarget) => {
    switch (target) {
        case 'tables':
            return { blocks: compileRichTablesBlocks(), html: compileRichTablesHtml() };
        case 'media_math':
            return { blocks: compileRichMediaMathBlocks(), html: compileRichMediaMathHtml() };
        case 'buttons':
            return { blocks: compileRichButtonsBlocks(), html: compileRichButtonsHtml() };
        case 'functional':
            return { blocks: compileRichFunctionalBlocks(), html: compileRichFunctionalHtml() };
        case 'overview':
        default:
            return { blocks: compileRichOverviewBlocks(), html: compileRichOverviewHtml() };
    }
};
