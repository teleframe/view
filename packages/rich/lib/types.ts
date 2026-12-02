/**
 * @fileoverview TypeScript types for Telegram Bot API Rich Messages
 * @module @teleframe/view/rich/types
 */

export type RichMediaType = 'photo' | 'video' | 'audio' | 'document' | 'voice' | 'animation';

export interface InputRichMediaPhoto {
    type: 'photo';
    media: string;
    has_spoiler?: boolean;
    show_caption_above_media?: boolean;
}

export interface InputRichMediaVideo {
    type: 'video';
    media: string;
    has_spoiler?: boolean;
    show_caption_above_media?: boolean;
}

export interface InputRichMediaAudio {
    type: 'audio';
    media: string;
}

export interface InputRichMediaDocument {
    type: 'document';
    media: string;
}

export interface InputRichMediaVoiceNote {
    type: 'voice_note';
    media: string;
}

export interface InputRichMediaAnimation {
    type: 'animation';
    media: string;
    has_spoiler?: boolean;
    show_caption_above_media?: boolean;
}

export type InputRichMedia =
    | InputRichMediaPhoto
    | InputRichMediaVideo
    | InputRichMediaAudio
    | InputRichMediaDocument
    | InputRichMediaVoiceNote
    | InputRichMediaAnimation;

export interface InputRichMessageMedia {
    id: string;
    media: InputRichMedia;
}

export interface RichTextBold {
    type: 'bold';
    text: RichText;
}

export interface RichTextItalic {
    type: 'italic';
    text: RichText;
}

export interface RichTextUnderline {
    type: 'underline';
    text: RichText;
}

export interface RichTextStrikethrough {
    type: 'strikethrough';
    text: RichText;
}

export interface RichTextSpoiler {
    type: 'spoiler';
    text: RichText;
}

export interface RichTextSubscript {
    type: 'subscript';
    text: RichText;
}

export interface RichTextSuperscript {
    type: 'superscript';
    text: RichText;
}

export interface RichTextMarked {
    type: 'marked';
    text: RichText;
}

export interface RichTextCode {
    type: 'code';
    text: RichText;
}

export interface RichTextDateTime {
    type: 'date_time';
    text: RichText;
    unix_time: number;
    date_time_format: string;
}

export interface RichTextTextMention {
    type: 'text_mention';
    text: RichText;
    user: {
        id: number;
        is_bot?: boolean;
        first_name?: string;
    };
}

export interface RichTextCustomEmoji {
    type: 'custom_emoji';
    custom_emoji_id: string;
    alternative_text: string;
}

export interface RichTextMathematicalExpression {
    type: 'mathematical_expression';
    expression: string;
}

export interface RichTextUrl {
    type: 'url';
    text: RichText;
    url: string;
}

export interface RichTextEmailAddress {
    type: 'email_address';
    text: RichText;
}

export interface RichTextPhoneNumber {
    type: 'phone_number';
    text: RichText;
}

export interface RichTextBankCardNumber {
    type: 'bank_card_number';
    text: RichText;
}

export interface RichTextTonAddress {
    type: 'ton_address';
    text: RichText;
}

export interface RichTextMention {
    type: 'mention';
    text: RichText;
}

export interface RichTextHashtag {
    type: 'hashtag';
    text: RichText;
}

export interface RichTextCashtag {
    type: 'cashtag';
    text: RichText;
}

export interface RichTextBotCommand {
    type: 'bot_command';
    text: RichText;
}

export interface RichTextButton {
    type: 'button';
    button: RichMessageButton;
}

export interface RichTextAnchor {
    type: 'anchor';
    name: string;
}

export interface RichTextAnchorLink {
    type: 'anchor_link';
    text: RichText;
    anchor_name: string;
}

export interface RichTextReference {
    type: 'reference';
    text: RichText;
    name: string;
}

export interface RichTextReferenceLink {
    type: 'reference_link';
    text: RichText;
    reference_name: string;
}

export type RichTextNode =
    | string
    | RichTextBold
    | RichTextItalic
    | RichTextUnderline
    | RichTextStrikethrough
    | RichTextSpoiler
    | RichTextSubscript
    | RichTextSuperscript
    | RichTextMarked
    | RichTextCode
    | RichTextDateTime
    | RichTextTextMention
    | RichTextCustomEmoji
    | RichTextMathematicalExpression
    | RichTextUrl
    | RichTextEmailAddress
    | RichTextPhoneNumber
    | RichTextBankCardNumber
    | RichTextTonAddress
    | RichTextMention
    | RichTextHashtag
    | RichTextCashtag
    | RichTextBotCommand
    | RichTextButton
    | RichTextAnchor
    | RichTextAnchorLink
    | RichTextReference
    | RichTextReferenceLink;

export type RichText = string | RichTextNode[];

export type RichButtonStyle = 'primary' | 'success' | 'danger' | 'link';

export type RichButtonType =
    | 'url'
    | 'callback_data'
    | 'web_app'
    | 'login_url'
    | 'switch_inline_query'
    | 'switch_inline_query_current_chat'
    | 'switch_inline_query_chosen_chat'
    | 'copy_text'
    | 'disabled';

export interface RichMessageButtonBase {
    text: RichText;
    style?: RichButtonStyle;
}

export interface RichMessageButtonUrl extends RichMessageButtonBase {
    url: string;
}

export interface RichMessageButtonCallback extends RichMessageButtonBase {
    callback_data: string;
}

export interface RichMessageButtonWebApp extends RichMessageButtonBase {
    web_app: { url: string };
}

export interface RichMessageButtonLoginUrl extends RichMessageButtonBase {
    login_url: {
        url: string;
        forward_text?: string;
        request_write_access?: boolean;
    };
}

export interface RichMessageButtonSwitchInlineQuery extends RichMessageButtonBase {
    switch_inline_query: string;
}

export interface RichMessageButtonSwitchInlineQueryCurrentChat extends RichMessageButtonBase {
    switch_inline_query_current_chat: string;
}

export interface RichMessageButtonSwitchInlineQueryChosenChat extends RichMessageButtonBase {
    switch_inline_query_chosen_chat: {
        query?: string;
        allow_user_chats?: boolean;
        allow_bot_chats?: boolean;
        allow_group_chats?: boolean;
        allow_channel_chats?: boolean;
    };
}

export interface RichMessageButtonCopyText extends RichMessageButtonBase {
    copy_text: { text: string };
}

export interface RichMessageButtonDisabled extends RichMessageButtonBase {
    disabled: Record<string, never>;
}

export type RichMessageButton =
    | RichMessageButtonUrl
    | RichMessageButtonCallback
    | RichMessageButtonWebApp
    | RichMessageButtonLoginUrl
    | RichMessageButtonSwitchInlineQuery
    | RichMessageButtonSwitchInlineQueryCurrentChat
    | RichMessageButtonSwitchInlineQueryChosenChat
    | RichMessageButtonCopyText
    | RichMessageButtonDisabled;

export interface RichBlockCaption {
    text: RichText;
    credit?: RichText;
}

export interface InputRichBlockParagraph {
    type: 'paragraph';
    text: RichText;
}

export interface InputRichBlockSectionHeading {
    type: 'heading';
    size: 1 | 2 | 3 | 4 | 5 | 6;
    text: RichText;
}

export interface InputRichBlockPreformatted {
    type: 'pre';
    text: RichText;
    language?: string;
}

export interface InputRichBlockFooter {
    type: 'footer';
    text: RichText;
}

export interface InputRichBlockDivider {
    type: 'divider';
}

export interface InputRichBlockMathematicalExpression {
    type: 'mathematical_expression';
    expression: string;
}

export interface InputRichBlockAnchor {
    type: 'anchor';
    name: string;
}

export interface InputRichBlockListItem {
    blocks: InputRichBlock[];
    has_checkbox?: true;
    is_checked?: true;
    value?: number;
    type?: '1' | 'a' | 'A' | 'i' | 'I';
}

export interface InputRichBlockList {
    type: 'list';
    items: InputRichBlockListItem[];
}

export interface InputRichBlockQuotation {
    type: 'blockquote';
    blocks: InputRichBlock[];
    credit?: RichText;
}

export interface InputRichBlockExpandableQuotation {
    type: 'expandable_blockquote';
    blocks: InputRichBlock[];
    credit?: RichText;
}

export interface InputRichBlockPullQuotation {
    type: 'pullquote';
    text: RichText;
    credit?: RichText;
}

export interface InputRichBlockButtons {
    type: 'buttons';
    buttons: RichMessageButton[];
    align?: 'left' | 'center' | 'right';
}

export interface InputRichBlockPhoto {
    type: 'photo';
    photo: InputRichMediaPhoto;
    caption?: RichBlockCaption;
}

export interface InputRichBlockVideo {
    type: 'video';
    video: InputRichMediaVideo;
    caption?: RichBlockCaption;
}

export interface InputRichBlockAudio {
    type: 'audio';
    audio: InputRichMediaAudio;
    caption?: RichBlockCaption;
}

export interface InputRichBlockDocument {
    type: 'document';
    document: InputRichMediaDocument;
    caption?: RichBlockCaption;
}

export interface InputRichBlockVoiceNote {
    type: 'voice_note';
    voice_note: InputRichMediaVoiceNote;
    caption?: RichBlockCaption;
}

export interface InputRichBlockAnimation {
    type: 'animation';
    animation: InputRichMediaAnimation;
    caption?: RichBlockCaption;
}

export type InputRichBlockMedia =
    | InputRichBlockPhoto
    | InputRichBlockVideo
    | InputRichBlockAudio
    | InputRichBlockDocument
    | InputRichBlockVoiceNote
    | InputRichBlockAnimation;

export interface InputRichBlockThinking {
    type: 'thinking';
    text: RichText;
}

export interface RichBlockTableCell {
    text?: RichText;
    is_header?: true;
    colspan?: number;
    rowspan?: number;
    align?: 'left' | 'center' | 'right';
    valign?: 'top' | 'middle' | 'bottom';
}

export interface InputRichBlockTable {
    type: 'table';
    cells: RichBlockTableCell[][];
    is_bordered?: true;
    is_striped?: true;
    is_compact?: true;
    caption?: RichText;
}

export interface InputRichBlockCollage {
    type: 'collage';
    blocks: InputRichBlock[];
    caption?: RichBlockCaption;
}

export interface InputRichBlockSlideshow {
    type: 'slideshow';
    blocks: InputRichBlock[];
    caption?: RichBlockCaption;
}

export interface InputRichBlockDetails {
    type: 'details';
    summary: RichText;
    blocks: InputRichBlock[];
    is_open?: true;
}

export interface InputRichBlockMap {
    type: 'map';
    location: {
        latitude: number;
        longitude: number;
    };
    zoom?: number;
    width?: number;
    height?: number;
    caption?: RichBlockCaption;
}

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

export interface InputRichMessage {
    blocks?: InputRichBlock[];
    html?: string;
    markdown?: string;
    media?: InputRichMessageMedia[];
    is_rtl?: boolean;
    skip_entity_detection?: boolean;
}

export interface RichRenderOptions {
    draft?: boolean;
    isRtl?: boolean;
    skipEntityDetection?: boolean;
}

export interface RichHtmlResult {
    html: string;
    media?: InputRichMessageMedia[];
}
