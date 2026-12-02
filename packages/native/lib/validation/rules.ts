/**
 * @fileoverview Telegram Bot API nesting error class, context, and validation rules
 * @module @teleframe/view/native/validation/rules
 */

import { TeleframeError, type TeleframeErrorDetails } from '@core';

/** Error thrown when an element tree violates Telegram Bot API tag nesting rules. */
export class TelegramNestingError extends TeleframeError {
    /** Disallowed ancestor tag identifier */
    public readonly parentTag: string;
    /** Offending nested child tag identifier */
    public readonly childTag: string;
    /** Formatted tag hierarchy path where the violation occurred */
    public readonly path: string;

    /** Creates a `TelegramNestingError` with parent, child, and path metadata. */
    constructor(
        message: string,
        parentTag: string,
        childTag: string,
        path: string,
        details?: Omit<TeleframeErrorDetails, 'scope' | 'code' | 'tagPath'>,
    ) {
        super(message, {
            scope: 'Telegram Markup',
            code: 'NESTING',
            tagPath: path,
            ...details,
        });
        this.name = 'TelegramNestingError';
        this.parentTag = parentTag;
        this.childTag = childTag;
        this.path = path;
    }
}

export interface NestingContext {
    insideBlockquote?: boolean;
    insideCode?: boolean;
    insidePre?: boolean;
    insideLink?: boolean;
    insideEmoji?: boolean;
    insideTime?: boolean;
    insideFormatting?: boolean;
    formattingParentTag?: string;
    path: string[];
}

const COMPONENT_TAG_MAP: Record<string, string> = {
    bold: 'b',
    strong: 'b',
    b: 'b',
    italic: 'i',
    em: 'i',
    i: 'i',
    underline: 'u',
    ins: 'u',
    u: 'u',
    strike: 's',
    strikethrough: 's',
    del: 's',
    s: 's',
    spoiler: 'tg-spoiler',
    'tg-spoiler': 'tg-spoiler',
    link: 'a',
    a: 'a',
    user: 'user',
    code: 'code',
    mono: 'code',
    codeblock: 'pre',
    pre: 'pre',
    blockquote: 'blockquote',
    emoji: 'tg-emoji',
    'tg-emoji': 'tg-emoji',
    time: 'tg-time',
    'tg-time': 'tg-time',
    br: 'br',
    break: 'br',
    newline: 'br',
};

/**
 * Normalizes element tag name or component name to a canonical identifier.
 */
export const resolveTagIdentifier = (type: unknown): string => {
    let raw = 'unknown';
    if (typeof type === 'string') raw = type.toLowerCase();
    else if (typeof type === 'function') {
        raw = (type as { name?: string }).name?.toLowerCase() ?? 'component';
    }
    return COMPONENT_TAG_MAP[raw] ?? raw;
};

export const checkCodePreNesting = (
    resolvedTag: string,
    pathStr: string,
    context: NestingContext,
): void => {
    if (context.insideCode) {
        throw new TelegramNestingError(
            `Telegram Bot API violation: Cannot nest <${resolvedTag}> inside <code> at path "${pathStr}". Preformatted code cannot contain any other formatting.`,
            'code',
            resolvedTag,
            pathStr,
        );
    }
    if (context.insidePre && resolvedTag !== 'code') {
        throw new TelegramNestingError(
            `Telegram Bot API violation: Cannot nest <${resolvedTag}> inside <pre> at path "${pathStr}". Preformatted blocks can only contain plain text or a <code> element specifying programming language.`,
            'pre',
            resolvedTag,
            pathStr,
        );
    }
};

export const checkBlockquoteAndFormatting = (
    resolvedTag: string,
    isBlockquote: boolean,
    isCode: boolean,
    isPre: boolean,
    pathStr: string,
    context: NestingContext,
): void => {
    if (isBlockquote && context.insideBlockquote) {
        throw new TelegramNestingError(
            `Telegram Bot API violation: Cannot nest <blockquote /> inside another <blockquote> at path "${pathStr}". Block quotations cannot be nested.`,
            'blockquote',
            resolvedTag,
            pathStr,
        );
    }
    if (context.insideFormatting) {
        const parentTag = context.formattingParentTag ?? 'b';
        if (isCode || isPre || isBlockquote) {
            const desc = isCode
                ? 'Preformatted code'
                : isPre
                  ? 'Preformatted code blocks'
                  : 'Block quotations';
            throw new TelegramNestingError(
                `Telegram Bot API violation: Cannot nest <${resolvedTag}> inside formatting <${parentTag}> at path "${pathStr}". ${desc} cannot be nested inside formatting tags.`,
                parentTag,
                resolvedTag,
                pathStr,
            );
        }
    }
};
