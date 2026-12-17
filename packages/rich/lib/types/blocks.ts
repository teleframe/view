/**
 * @fileoverview Rich Message block-level AST types
 * @module @teleframe/view/rich/types/blocks
 */

import type {
    InputRichBlockCollage,
    InputRichBlockDetails,
    InputRichBlockMap,
    InputRichBlockMedia,
    InputRichBlockSlideshow,
    InputRichBlockTable,
} from './blocks-media.ts';
import type { RichMessageButton } from './buttons.ts';
import type { RichText } from './text.ts';

/** Paragraph text block (`<p>`). */
export interface InputRichBlockParagraph {
    /** Block type discriminator */
    type: 'paragraph';
    /** Paragraph inline content */
    text: RichText;
}

/** Section heading block (`<h1>` through `<h6>`). */
export interface InputRichBlockSectionHeading {
    /** Block type discriminator */
    type: 'heading';
    /** Heading level (`1..6`) */
    size: 1 | 2 | 3 | 4 | 5 | 6;
    /** Heading inline content */
    text: RichText;
}

/** Preformatted code block (`<pre>`). */
export interface InputRichBlockPreformatted {
    /** Block type discriminator */
    type: 'pre';
    /** Preformatted code content */
    text: RichText;
    /** Optional syntax highlighting language */
    language?: string;
}

/** Muted footer block (`<footer>`). */
export interface InputRichBlockFooter {
    /** Block type discriminator */
    type: 'footer';
    /** Footer inline content */
    text: RichText;
}

/** Horizontal divider block (`<hr>`). */
export interface InputRichBlockDivider {
    /** Block type discriminator */
    type: 'divider';
}

/** Block-level LaTeX mathematical expression (`<tg-math-block>`). */
export interface InputRichBlockMathematicalExpression {
    /** Block type discriminator */
    type: 'mathematical_expression';
    /** Raw LaTeX expression */
    expression: string;
}

/** Named anchor block (`<a name="...">`). */
export interface InputRichBlockAnchor {
    /** Block type discriminator */
    type: 'anchor';
    /** Anchor identifier */
    name: string;
}

/** Single item inside an ordered, unordered, or task list (`<li>`). */
export interface InputRichBlockListItem {
    /** Nested blocks inside the list item */
    blocks: InputRichBlock[];
    /** Whether this item renders a task checkbox */
    has_checkbox?: true;
    /** Whether the task checkbox is checked */
    is_checked?: true;
    /** Explicit ordinal counter override */
    value?: number;
    /** Numbering marker style */
    type?: '1' | 'a' | 'A' | 'i' | 'I';
}

/** List block (`<ul>` or `<ol>`). */
export interface InputRichBlockList {
    /** Block type discriminator */
    type: 'list';
    /** Ordered or unordered list items */
    items: InputRichBlockListItem[];
}

/** Standard quotation block (`<blockquote>`). */
export interface InputRichBlockQuotation {
    /** Block type discriminator */
    type: 'blockquote';
    /** Quoted nested blocks */
    blocks: InputRichBlock[];
    /** Optional quotation attribution */
    credit?: RichText;
}

/** Collapsible quotation block (`<blockquote expandable>`). */
export interface InputRichBlockExpandableQuotation {
    /** Block type discriminator */
    type: 'expandable_blockquote';
    /** Quoted nested blocks */
    blocks: InputRichBlock[];
    /** Optional quotation attribution */
    credit?: RichText;
}

/** Pull-quotation block (`<aside>`). */
export interface InputRichBlockPullQuotation {
    /** Block type discriminator */
    type: 'pullquote';
    /** Pull-quote inline content */
    text: RichText;
    /** Optional pull-quote attribution */
    credit?: RichText;
}

/** Interactive button row block (`<tg-button-row>`). */
export interface InputRichBlockButtons {
    /** Block type discriminator */
    type: 'buttons';
    /** Interactive buttons in this row */
    buttons: RichMessageButton[];
    /** Horizontal alignment of buttons */
    align?: 'left' | 'center' | 'right';
}

/** Draft streaming thinking block (`<tg-thinking>`). */
export interface InputRichBlockThinking {
    /** Block type discriminator */
    type: 'thinking';
    /** Thinking block inline content */
    text: RichText;
}

/** Union of all top-level and nested Rich Message blocks. */
export type InputRichBlock =
    | InputRichBlockParagraph
    | InputRichBlockSectionHeading
    | InputRichBlockPreformatted
    | InputRichBlockFooter
    | InputRichBlockDivider
    | InputRichBlockMathematicalExpression
    | InputRichBlockAnchor
    | InputRichBlockList
    | InputRichBlockQuotation
    | InputRichBlockExpandableQuotation
    | InputRichBlockPullQuotation
    | InputRichBlockButtons
    | InputRichBlockMedia
    | InputRichBlockThinking
    | InputRichBlockTable
    | InputRichBlockCollage
    | InputRichBlockSlideshow
    | InputRichBlockDetails
    | InputRichBlockMap;
