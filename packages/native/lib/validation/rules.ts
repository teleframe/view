/**
 * @fileoverview Telegram Bot API nesting error class, context, bitmask state, and validation rules
 * @module @teleframe/view/native/validation/rules
 */

import { getTaggedComponentName, TeleframeError, type TeleframeErrorDetails } from '@core';

const TELEGRAM_NESTING_ERROR_SYMBOL = Symbol.for('teleframe.error.native.nesting');

/** Error thrown when an element tree violates Telegram Bot API tag nesting rules. */
export class TelegramNestingError extends TeleframeError {
    /** Cross-realm brand symbol unique to `TelegramNestingError`. */
    static override readonly ERROR_BRAND: symbol = TELEGRAM_NESTING_ERROR_SYMBOL;
    /** Instance marker for cross-realm `instanceof TelegramNestingError`. */
    declare readonly [TELEGRAM_NESTING_ERROR_SYMBOL]: true;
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
        (this as unknown as Record<symbol, unknown>)[TELEGRAM_NESTING_ERROR_SYMBOL] = true;
        this.parentTag = parentTag;
        this.childTag = childTag;
        this.path = path;
    }
}

/** Legacy object-based nesting state supported for backward-compatible `validateNesting()` calls. */
export interface NestingContext {
    /** Whether an ancestor is a `<blockquote>` element */
    insideBlockquote?: boolean;
    /** Whether an ancestor is a `<code>` element */
    insideCode?: boolean;
    /** Whether an ancestor is a `<pre>` element */
    insidePre?: boolean;
    /** Whether an ancestor is a link or mention (`<a>` / `<user>`) */
    insideLink?: boolean;
    /** Whether an ancestor is a `<tg-emoji>` element */
    insideEmoji?: boolean;
    /** Whether an ancestor is a `<tg-time>` element */
    insideTime?: boolean;
    /** Whether an ancestor is an inline formatting tag (`<b>`, `<i>`, `<u>`, `<s>`, `<tg-spoiler>`) */
    insideFormatting?: boolean;
    /** Most recent enclosing formatting tag name */
    formattingParentTag?: string;
    /** Ancestor tag path list */
    path: string[];
}

/** Bitmask flag indicating an enclosing `<blockquote>` element. */
export const NEST_BLOCKQUOTE = 1 << 0;
/** Bitmask flag indicating an enclosing `<code>` element. */
export const NEST_CODE = 1 << 1;
/** Bitmask flag indicating an enclosing `<pre>` element. */
export const NEST_PRE = 1 << 2;
/** Bitmask flag indicating an enclosing `<a>` or `<user>` element. */
export const NEST_LINK = 1 << 3;
/** Bitmask flag indicating an enclosing `<tg-emoji>` element. */
export const NEST_EMOJI = 1 << 4;
/** Bitmask flag indicating an enclosing `<tg-time>` element. */
export const NEST_TIME = 1 << 5;
/** Bitmask flag indicating an enclosing `<b>` element. */
export const NEST_BOLD = 1 << 6;
/** Bitmask flag indicating an enclosing `<i>` element. */
export const NEST_ITALIC = 1 << 7;
/** Bitmask flag indicating an enclosing `<u>` element. */
export const NEST_UNDERLINE = 1 << 8;
/** Bitmask flag indicating an enclosing `<s>` element. */
export const NEST_STRIKE = 1 << 9;
/** Bitmask flag indicating an enclosing `<tg-spoiler>` element. */
export const NEST_SPOILER = 1 << 10;
/** Bitmask covering all inline formatting flags. */
export const NEST_FORMATTING_MASK: number =
    NEST_BOLD | NEST_ITALIC | NEST_UNDERLINE | NEST_STRIKE | NEST_SPOILER;

const FMT_PARENT_SHIFT = 11;
const FMT_PARENT_MASK = 7 << FMT_PARENT_SHIFT;

const FMT_CODE_TO_TAG: readonly string[] = ['b', 'b', 'i', 'u', 's', 'tg-spoiler'];

const fmtTagToCode = (tag: string): number => {
    switch (tag) {
        case 'b':
            return 1;
        case 'i':
            return 2;
        case 'u':
            return 3;
        case 's':
            return 4;
        case 'tg-spoiler':
            return 5;
        default:
            return 0;
    }
};

const fmtCodeToTag = (flags: number): string => {
    const code = (flags & FMT_PARENT_MASK) >>> FMT_PARENT_SHIFT;
    return FMT_CODE_TO_TAG[code] ?? 'b';
};

/**
 * Computes the updated nesting bitmask after entering `resolvedTag`.
 */
export const enterNestingFlags = (flags: number, resolvedTag: string): number => {
    switch (resolvedTag) {
        case 'blockquote':
            return flags | NEST_BLOCKQUOTE;
        case 'code':
            return flags | NEST_CODE;
        case 'pre':
            return flags | NEST_PRE;
        case 'a':
        case 'user':
            return flags | NEST_LINK;
        case 'tg-emoji':
            return flags | NEST_EMOJI;
        case 'tg-time':
            return flags | NEST_TIME;
        case 'b':
            return (flags & ~FMT_PARENT_MASK) | NEST_BOLD | (1 << FMT_PARENT_SHIFT);
        case 'i':
            return (flags & ~FMT_PARENT_MASK) | NEST_ITALIC | (2 << FMT_PARENT_SHIFT);
        case 'u':
            return (flags & ~FMT_PARENT_MASK) | NEST_UNDERLINE | (3 << FMT_PARENT_SHIFT);
        case 's':
            return (flags & ~FMT_PARENT_MASK) | NEST_STRIKE | (4 << FMT_PARENT_SHIFT);
        case 'tg-spoiler':
            return (flags & ~FMT_PARENT_MASK) | NEST_SPOILER | (5 << FMT_PARENT_SHIFT);
        default:
            return flags;
    }
};

/**
 * Converts a `NestingContext` object into a compact bitmask integer.
 */
export const nestingContextToFlags = (context?: NestingContext): number => {
    if (!context) return 0;
    let flags = 0;
    if (context.insideBlockquote) flags |= NEST_BLOCKQUOTE;
    if (context.insideCode) flags |= NEST_CODE;
    if (context.insidePre) flags |= NEST_PRE;
    if (context.insideLink) flags |= NEST_LINK;
    if (context.insideEmoji) flags |= NEST_EMOJI;
    if (context.insideTime) flags |= NEST_TIME;
    if (context.insideFormatting) {
        const code = fmtTagToCode(context.formattingParentTag ?? 'b') || 1;
        flags |= NEST_BOLD | (code << FMT_PARENT_SHIFT);
    }
    return flags;
};

/**
 * Set of tags exclusive to `@teleframe/view/rich` that cannot be rendered by `@teleframe/view/native`.
 */
export const RICH_ONLY_TAGS: ReadonlySet<string> = new Set([
    'h1',
    'h2',
    'h3',
    'h4',
    'h5',
    'h6',
    'p',
    'hr',
    'footer',
    'aside',
    'ul',
    'ol',
    'li',
    'checkbox',
    'figure',
    'figcaption',
    'tg-button-row',
    'tg-button',
    'tg-thinking',
    'table',
    'tr',
    'th',
    'td',
    'caption',
    'details',
    'summary',
    'tg-math',
    'tg-math-block',
    'tg-collage',
    'tg-slideshow',
    'tg-map',
    'tg-reference',
    'mark',
    'sub',
    'sup',
    'cite',
    'img',
    'video',
    'audio',
    'tg-voice',
    'tg-animation',
    'tg-document',
]);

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

const pathStack: string[] = [];
let pathLen = 0;

/**
 * Returns the current depth cursor of the reusable nesting path stack.
 */
export const getNestingPathBase = (): number => pathLen;

/**
 * Restores the reusable nesting path stack cursor to a saved base depth.
 */
export const restoreNestingPathBase = (base: number): void => {
    pathLen = base;
};

/**
 * Pushes a resolved tag onto the reusable nesting path stack.
 */
export const pushNestingPath = (tag: string): void => {
    pathStack[pathLen++] = tag;
};

/**
 * Pops the top tag from the reusable nesting path stack.
 */
export const popNestingPath = (): void => {
    if (pathLen > 0) pathLen--;
};

/**
 * Reconstructs the `'a > b > c'` tag hierarchy path string on error cold paths.
 */
export const formatNestingPath = (base: number, prefix?: readonly string[]): string => {
    const active = pathStack.slice(base, pathLen);
    if (prefix && prefix.length > 0) {
        return `${prefix.join(' > ')} > ${active.join(' > ')}`;
    }
    return active.join(' > ');
};

const getImmediateParentTag = (base: number, prefix?: readonly string[]): string => {
    if (pathLen - base >= 2) {
        return pathStack[pathLen - 2] ?? 'root';
    }
    if (prefix && prefix.length > 0) {
        return prefix[prefix.length - 1] ?? 'root';
    }
    return 'root';
};

/**
 * Normalizes element tag name or component name to a canonical identifier.
 * Checks `TELEFRAME_TAG_SYMBOL` via `getTaggedComponentName()` before falling back to `type.name`.
 */
export const resolveTagIdentifier = (type: unknown): string => {
    const tagged = getTaggedComponentName(type);
    const raw =
        tagged ??
        (typeof type === 'function'
            ? ((type as { name?: string }).name?.toLowerCase() ?? 'component')
            : 'unknown');
    return COMPONENT_TAG_MAP[raw] ?? raw;
};

/**
 * Resolves the canonical tag name for an element, normalizing `<span class="tg-spoiler">` to `'tg-spoiler'`.
 */
export const resolveElementTag = (type: unknown, props?: Record<string, unknown>): string => {
    const rawTag = resolveTagIdentifier(type);
    if (
        rawTag === 'span' &&
        props &&
        (props.class === 'tg-spoiler' || props.className === 'tg-spoiler')
    ) {
        return 'tg-spoiler';
    }
    return rawTag;
};

/**
 * Validates `resolvedTag` against the active ancestor bitmask `flags` with zero allocations on valid trees.
 * Throws `TelegramNestingError` when a Rich-only tag or invalid Telegram Bot API nesting is encountered.
 */
export const checkNestingFlags = (
    resolvedTag: string,
    flags: number,
    pathBase: number,
    pathPrefix?: readonly string[],
): void => {
    if (RICH_ONLY_TAGS.has(resolvedTag)) {
        const pathStr = formatNestingPath(pathBase, pathPrefix);
        const parentTag = getImmediateParentTag(pathBase, pathPrefix);
        throw new TelegramNestingError(
            `Cannot render Rich Message element <${resolvedTag}> with @teleframe/view/native. Use render() or renderHtml() from '@teleframe/view/rich' instead.`,
            parentTag || 'root',
            resolvedTag,
            pathStr,
        );
    }

    if (flags === 0) return;

    if ((flags & NEST_CODE) !== 0) {
        const pathStr = formatNestingPath(pathBase, pathPrefix);
        throw new TelegramNestingError(
            `Telegram Bot API violation: Cannot nest <${resolvedTag}> inside <code> at path "${pathStr}". Preformatted code cannot contain any other formatting.`,
            'code',
            resolvedTag,
            pathStr,
        );
    }

    if ((flags & NEST_PRE) !== 0 && resolvedTag !== 'code') {
        const pathStr = formatNestingPath(pathBase, pathPrefix);
        throw new TelegramNestingError(
            `Telegram Bot API violation: Cannot nest <${resolvedTag}> inside <pre> at path "${pathStr}". Preformatted blocks can only contain plain text or a <code> element specifying programming language.`,
            'pre',
            resolvedTag,
            pathStr,
        );
    }

    const isBlockquote = resolvedTag === 'blockquote';
    if (isBlockquote && (flags & NEST_BLOCKQUOTE) !== 0) {
        const pathStr = formatNestingPath(pathBase, pathPrefix);
        throw new TelegramNestingError(
            `Telegram Bot API violation: Cannot nest <blockquote /> inside another <blockquote> at path "${pathStr}". Block quotations cannot be nested.`,
            'blockquote',
            resolvedTag,
            pathStr,
        );
    }

    const isCode = resolvedTag === 'code';
    const isPre = resolvedTag === 'pre';
    if ((flags & NEST_FORMATTING_MASK) !== 0 && (isCode || isPre || isBlockquote)) {
        const parentTag = fmtCodeToTag(flags);
        const pathStr = formatNestingPath(pathBase, pathPrefix);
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

    if ((flags & NEST_LINK) !== 0) {
        const isLink = resolvedTag === 'a' || resolvedTag === 'user';
        const isTime = resolvedTag === 'tg-time';
        const isEmoji = resolvedTag === 'tg-emoji';
        if (isLink || isTime || isCode || isPre || isBlockquote || isEmoji) {
            const pathStr = formatNestingPath(pathBase, pathPrefix);
            const reason = isLink
                ? 'Links cannot be nested.'
                : isTime
                  ? 'Formatted date/time cannot be nested inside links.'
                  : isEmoji
                    ? 'Custom emoji cannot be nested inside links.'
                    : isBlockquote
                      ? 'Block quotations cannot be nested inside links.'
                      : 'Preformatted code cannot be nested inside links.';
            throw new TelegramNestingError(
                `Telegram Bot API violation: Cannot nest <${resolvedTag}> inside a link at path "${pathStr}". ${reason}`,
                'a',
                resolvedTag,
                pathStr,
            );
        }
    }

    if ((flags & NEST_EMOJI) !== 0) {
        const pathStr = formatNestingPath(pathBase, pathPrefix);
        throw new TelegramNestingError(
            `Telegram Bot API violation: Cannot nest <${resolvedTag}> inside <tg-emoji> at path "${pathStr}". Custom emoji cannot contain any other formatting tags.`,
            'tg-emoji',
            resolvedTag,
            pathStr,
        );
    }

    if ((flags & NEST_TIME) !== 0) {
        const pathStr = formatNestingPath(pathBase, pathPrefix);
        throw new TelegramNestingError(
            `Telegram Bot API violation: Cannot nest <${resolvedTag}> inside <tg-time> at path "${pathStr}". Formatted date/time cannot contain any other formatting tags.`,
            'tg-time',
            resolvedTag,
            pathStr,
        );
    }
};

/**
 * Validates `<code>` and `<pre>` ancestor nesting constraints using a `NestingContext`.
 */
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

/**
 * Validates `<blockquote>` and inline formatting ancestor nesting constraints using a `NestingContext`.
 */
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
