/**
 * @fileoverview Tag rules and nesting matrix for @teleframe/view/rich
 * @module @teleframe/view/rich/validation/rules
 */

/** Inline formatting tags permitted inside text blocks and inline containers. */
export const INLINE_FORMATTING_TAGS: Set<string> = new Set([
    'b',
    'strong',
    'i',
    'em',
    'u',
    'ins',
    's',
    'strike',
    'del',
    'tg-spoiler',
    'span',
    'code',
    'a',
    'tg-emoji',
    'tg-time',
    'br',
    'mark',
    'sub',
    'sup',
    'cite',
    'tg-math',
    'tg-reference',
]);

/** Media attachment tags supported by Rich Messages. */
export const MEDIA_TAGS: Set<string> = new Set([
    'img',
    'video',
    'audio',
    'tg-voice',
    'tg-animation',
    'tg-document',
]);

/** Media tags allowed inside `<tg-collage>` and `<tg-slideshow>`. */
export const COLLAGE_ALLOWED_MEDIA_TAGS: Set<string> = new Set(['img', 'video', 'tg-animation']);

/** Block-level tags in the Rich Messages grammar. */
export const BLOCK_TAGS: Set<string> = new Set([
    'h1',
    'h2',
    'h3',
    'h4',
    'h5',
    'h6',
    'p',
    'hr',
    'footer',
    'blockquote',
    'aside',
    'ul',
    'ol',
    'li',
    'checkbox',
    'pre',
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
    'tg-math-block',
    'tg-collage',
    'tg-slideshow',
    'tg-map',
    ...MEDIA_TAGS,
]);

/** Set of all recognized Rich Message tag names (inline + block). */
export const KNOWN_RICH_TAGS: ReadonlySet<string> = new Set([
    ...INLINE_FORMATTING_TAGS,
    ...BLOCK_TAGS,
]);

/** Tags allowed directly inside `<blockquote>` (`InputRichBlockQuotation`). */
export const QUOTE_ALLOWED_CHILDREN: Set<string> = new Set([
    'p',
    'ul',
    'ol',
    'checkbox',
    'pre',
    'hr',
    'cite',
    ...INLINE_FORMATTING_TAGS,
]);

/** Tags allowed directly inside `<aside>` (`InputRichBlockPullQuotation`, inline text + optional `<p>`/`<cite>`). */
export const PULLQUOTE_ALLOWED_CHILDREN: Set<string> = new Set([
    'p',
    'cite',
    ...INLINE_FORMATTING_TAGS,
]);

/** Tags allowed directly inside `<tg-thinking>` (`InputRichBlockThinking`, inline text + optional `<p>`). */
export const THINKING_ALLOWED_CHILDREN: Set<string> = new Set(['p', ...INLINE_FORMATTING_TAGS]);

/** Parent tags whose content is plain text only (except `<code>` directly inside `<pre>`). */
export const NO_FORMATTING_PARENTS: Set<string> = new Set([
    'code',
    'pre',
    'tg-math',
    'tg-math-block',
]);

/** Tags allowed inside `<tg-button>`. */
export const BUTTON_ALLOWED_CHILDREN: Set<string> = new Set(['tg-emoji', 'tg-time']);

const CHILD_ONLY_TAGS: Set<string> = new Set([
    'li',
    'tr',
    'th',
    'td',
    'caption',
    'summary',
    'figcaption',
    'tg-button',
]);

/**
 * Checks whether `childTag` is permitted directly inside `parentTag` (`null` for document root).
 *
 * @param parentTag - Lowercase parent tag name, or `null` at the root level
 * @param childTag - Lowercase child tag name
 * @returns `true` if the nesting pair is valid
 */
export const isTagAllowedInParent = (parentTag: string | null, childTag: string): boolean => {
    if (parentTag === null) {
        return !CHILD_ONLY_TAGS.has(childTag);
    }

    if (NO_FORMATTING_PARENTS.has(parentTag)) {
        // Only plain text (or <code> inside <pre> for language highlighting)
        if (parentTag === 'pre' && childTag === 'code') return true;
        return false;
    }

    switch (parentTag) {
        case 'hr':
        case 'br':
            return false;
        case 'blockquote':
            return QUOTE_ALLOWED_CHILDREN.has(childTag);
        case 'aside':
            return PULLQUOTE_ALLOWED_CHILDREN.has(childTag);
        case 'tg-thinking':
            return THINKING_ALLOWED_CHILDREN.has(childTag);
        case 'ul':
        case 'ol':
            return childTag === 'li';
        case 'li':
            return (
                childTag === 'ul' ||
                childTag === 'ol' ||
                childTag === 'p' ||
                INLINE_FORMATTING_TAGS.has(childTag)
            );
        case 'checkbox':
            return childTag === 'p' || INLINE_FORMATTING_TAGS.has(childTag);
        case 'footer':
        case 'figcaption':
        case 'summary':
        case 'caption':
            return INLINE_FORMATTING_TAGS.has(childTag);
        case 'figure':
            return MEDIA_TAGS.has(childTag) || childTag === 'tg-map' || childTag === 'figcaption';
        case 'tg-button-row':
            return childTag === 'tg-button';
        case 'tg-button':
            return BUTTON_ALLOWED_CHILDREN.has(childTag);
        case 'table':
            return childTag === 'caption' || childTag === 'tr';
        case 'tr':
            return childTag === 'th' || childTag === 'td';
        case 'th':
        case 'td':
            return INLINE_FORMATTING_TAGS.has(childTag);
        case 'details':
            if (childTag === 'summary') return true;
            if (childTag === 'tg-thinking' || CHILD_ONLY_TAGS.has(childTag)) return false;
            return true;
        case 'tg-collage':
        case 'tg-slideshow':
            return (
                COLLAGE_ALLOWED_MEDIA_TAGS.has(childTag) ||
                childTag === 'figure' ||
                childTag === 'figcaption'
            );
        default:
            if (INLINE_FORMATTING_TAGS.has(parentTag)) {
                return INLINE_FORMATTING_TAGS.has(childTag);
            }
            if (parentTag === 'p' || /^h[1-6]$/.test(parentTag)) {
                return INLINE_FORMATTING_TAGS.has(childTag);
            }
            return true;
    }
};
