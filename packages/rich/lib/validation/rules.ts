/**
 * @fileoverview Tag rules and nesting matrix for @teleframe/view/rich
 * @module @teleframe/view/rich/validation/rules
 */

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

export const MEDIA_TAGS: Set<string> = new Set([
    'img',
    'video',
    'audio',
    'tg-voice',
    'tg-animation',
    'tg-document',
]);

export const COLLAGE_ALLOWED_MEDIA_TAGS: Set<string> = new Set(['img', 'video', 'tg-animation']);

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

export const QUOTE_ALLOWED_CHILDREN: Set<string> = new Set([
    'p',
    'ul',
    'ol',
    'pre',
    'hr',
    'cite',
    ...INLINE_FORMATTING_TAGS,
]);

export const THINKING_ALLOWED_CHILDREN: Set<string> = new Set([
    'p',
    'ul',
    'ol',
    'pre',
    'hr',
    ...INLINE_FORMATTING_TAGS,
]);

export const NO_FORMATTING_PARENTS: Set<string> = new Set([
    'code',
    'pre',
    'tg-math',
    'tg-math-block',
]);

export const BUTTON_ALLOWED_CHILDREN: Set<string> = new Set(['tg-emoji', 'tg-time']);

export const isTagAllowedInParent = (parentTag: string | null, childTag: string): boolean => {
    if (parentTag === null) {
        // Root document
        if (childTag === 'li' || childTag === 'tr' || childTag === 'th' || childTag === 'td') {
            return false;
        }
        if (childTag === 'caption' || childTag === 'summary' || childTag === 'figcaption') {
            return false;
        }
        if (childTag === 'tg-button' || childTag === 'checkbox') return false;
        return true;
    }

    if (NO_FORMATTING_PARENTS.has(parentTag)) {
        // Only plain text (or <code> inside <pre> for language highlighting)
        if (parentTag === 'pre' && childTag === 'code') return true;
        return false;
    }

    switch (parentTag) {
        case 'blockquote':
        case 'aside':
            return QUOTE_ALLOWED_CHILDREN.has(childTag);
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
                childTag === 'checkbox' ||
                INLINE_FORMATTING_TAGS.has(childTag)
            );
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
            return childTag !== 'tg-thinking' && childTag !== 'summary'
                ? true
                : childTag === 'summary';
        case 'tg-collage':
        case 'tg-slideshow':
            return COLLAGE_ALLOWED_MEDIA_TAGS.has(childTag) || childTag === 'figure';
        default:
            if (INLINE_FORMATTING_TAGS.has(parentTag)) {
                return INLINE_FORMATTING_TAGS.has(childTag) && childTag !== 'a';
            }
            if (parentTag === 'p' || /^h[1-6]$/.test(parentTag)) {
                return INLINE_FORMATTING_TAGS.has(childTag);
            }
            return true;
    }
};
