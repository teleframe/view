/**
 * @fileoverview Rich Message media, gallery, table, disclosure, and map block types
 * @module @teleframe/view/rich/types/blocks-media
 */

import type {
    InputRichMediaAnimation,
    InputRichMediaAudio,
    InputRichMediaDocument,
    InputRichMediaPhoto,
    InputRichMediaVideo,
    InputRichMediaVoiceNote,
} from './media.ts';
import type { RichText } from './text.ts';
import type { InputRichBlock } from './blocks.ts';

/** Caption and optional `<Cite>` attribution attached to a media, map, or gallery block. */
export interface RichBlockCaption {
    /** Caption body text */
    text: RichText;
    /** Optional attribution or credit line */
    credit?: RichText;
}

/** Photo media block (`<img>`). */
export interface InputRichBlockPhoto {
    /** Block type discriminator */
    type: 'photo';
    /** Photo attachment payload */
    photo: InputRichMediaPhoto;
    /** Optional media caption */
    caption?: RichBlockCaption;
}

/** Video media block (`<video>`). */
export interface InputRichBlockVideo {
    /** Block type discriminator */
    type: 'video';
    /** Video attachment payload */
    video: InputRichMediaVideo;
    /** Optional media caption */
    caption?: RichBlockCaption;
}

/** Audio media block (`<audio>`). */
export interface InputRichBlockAudio {
    /** Block type discriminator */
    type: 'audio';
    /** Audio attachment payload */
    audio: InputRichMediaAudio;
    /** Optional media caption */
    caption?: RichBlockCaption;
}

/** Document media block (`<tg-document>`). */
export interface InputRichBlockDocument {
    /** Block type discriminator */
    type: 'document';
    /** Document attachment payload */
    document: InputRichMediaDocument;
    /** Optional media caption */
    caption?: RichBlockCaption;
}

/** Voice note media block (`<tg-voice>`). */
export interface InputRichBlockVoiceNote {
    /** Block type discriminator */
    type: 'voice_note';
    /** Voice note attachment payload */
    voice_note: InputRichMediaVoiceNote;
    /** Optional media caption */
    caption?: RichBlockCaption;
}

/** Animation media block (`<tg-animation>`). */
export interface InputRichBlockAnimation {
    /** Block type discriminator */
    type: 'animation';
    /** Animation attachment payload */
    animation: InputRichMediaAnimation;
    /** Optional media caption */
    caption?: RichBlockCaption;
}

/** Union of all standalone media blocks. */
export type InputRichBlockMedia =
    | InputRichBlockPhoto
    | InputRichBlockVideo
    | InputRichBlockAudio
    | InputRichBlockDocument
    | InputRichBlockVoiceNote
    | InputRichBlockAnimation;

/** Single header (`<th>`) or data (`<td>`) cell inside a table row. */
export interface RichBlockTableCell {
    /** Cell inline text content */
    text?: RichText;
    /** Marks cell as a header (`<th>`) */
    is_header?: true;
    /** Number of columns spanned by this cell */
    colspan?: number;
    /** Number of rows spanned by this cell */
    rowspan?: number;
    /** Horizontal cell text alignment */
    align?: 'left' | 'center' | 'right';
    /** Vertical cell content alignment */
    valign?: 'top' | 'middle' | 'bottom';
}

/** Structured table block (`<table>`). */
export interface InputRichBlockTable {
    /** Block type discriminator */
    type: 'table';
    /** Two-dimensional grid of table rows and cells */
    cells: RichBlockTableCell[][];
    /** Render borders around table cells */
    is_bordered?: true;
    /** Alternate row background shading */
    is_striped?: true;
    /** Reduce cell padding for dense tables */
    is_compact?: true;
    /** Optional table caption */
    caption?: RichText;
}

/** Grid collage media block (`<tg-collage>`). */
export interface InputRichBlockCollage {
    /** Block type discriminator */
    type: 'collage';
    /** Media blocks included in the collage grid */
    blocks: InputRichBlock[];
    /** Optional collage caption */
    caption?: RichBlockCaption;
}

/** Swipeable slideshow media block (`<tg-slideshow>`). */
export interface InputRichBlockSlideshow {
    /** Block type discriminator */
    type: 'slideshow';
    /** Media blocks included in the slideshow */
    blocks: InputRichBlock[];
    /** Optional slideshow caption */
    caption?: RichBlockCaption;
}

/** Collapsible disclosure block (`<details>`). */
export interface InputRichBlockDetails {
    /** Block type discriminator */
    type: 'details';
    /** Disclosure summary heading */
    summary: RichText;
    /** Nested blocks revealed when expanded */
    blocks: InputRichBlock[];
    /** Whether the disclosure is initially expanded */
    is_open?: true;
}

/** Geographic map block (`<tg-map>`). */
export interface InputRichBlockMap {
    /** Block type discriminator */
    type: 'map';
    /** Geographic coordinates */
    location: { latitude: number; longitude: number };
    /** Map zoom level */
    zoom?: number;
    /** Optional viewport width in pixels */
    width?: number;
    /** Optional viewport height in pixels */
    height?: number;
    /** Optional map caption */
    caption?: RichBlockCaption;
}
