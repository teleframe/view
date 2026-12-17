/**
 * @fileoverview Top-level Rich Message payload and rendering option types
 * @module @teleframe/view/rich/types/message
 */

import type { InputRichBlock } from './blocks.ts';
import type { InputRichMessageMedia } from './media.ts';

/**
 * Top-level payload accepted by Telegram Rich Message methods (`sendRichMessage`, etc.).
 */
export interface InputRichMessage {
    /** Structured Rich Message AST blocks */
    blocks?: InputRichBlock[];
    /** Sanitized Rich HTML markup string */
    html?: string;
    /** Optional Markdown source string */
    markdown?: string;
    /** Deduplicated `fileId` media attachments referenced by `tg://` URIs */
    media?: InputRichMessageMedia[];
    /** Whether the message layout is right-to-left */
    is_rtl?: boolean;
    /** Disable automatic Telegram entity detection on plain text */
    skip_entity_detection?: boolean;
}

/**
 * Options controlling Rich Message compilation in `render()`, `renderHtml()`, and `renderToString()`.
 */
export interface RichRenderOptions {
    /** Allow draft-only blocks such as `<Thinking>` */
    draft?: boolean;
    /** Strip `<Thinking>` blocks when rendering a non-draft final message */
    stripThinking?: boolean;
    /** Set `is_rtl: true` on the compiled `InputRichMessage` */
    isRtl?: boolean;
    /** Set `skip_entity_detection: true` on the compiled `InputRichMessage` */
    skipEntityDetection?: boolean;
    /** Output mode optimization hint (`'blocks'` skips HTML serialization; `'html'` emits HTML; `'both'` emits both) */
    emitMode?: 'blocks' | 'html' | 'both';
}

/**
 * Output returned by `renderHtml()`, containing compiled HTML, optional deduplicated media,
 * and optional message-level flags (`is_rtl`, `skip_entity_detection`).
 */
export interface RichHtmlResult {
    /** Sanitized Rich HTML string */
    html: string;
    /** Deduplicated `fileId` media entries (omitted when none are present) */
    media?: InputRichMessageMedia[];
    /** Whether the message layout is right-to-left */
    is_rtl?: boolean;
    /** Disable automatic Telegram entity detection on plain text */
    skip_entity_detection?: boolean;
}
