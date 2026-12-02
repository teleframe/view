/**
 * @fileoverview Rich Message media attachment types
 * @module @teleframe/view/rich/types/media
 */

/**
 * Supported Rich Message media categories.
 */
export type RichMediaType = 'photo' | 'video' | 'audio' | 'document' | 'voice' | 'animation';

/**
 * Photo media attachment payload for Telegram Rich Messages.
 */
export interface InputRichMediaPhoto {
    /** Media discriminator (`'photo'`) */
    type: 'photo';
    /** HTTP(S) URL or Telegram `file_id` */
    media: string;
    /** Whether the photo is covered with a spoiler animation */
    has_spoiler?: boolean;
    /** Whether to render caption above the media instead of below */
    show_caption_above_media?: boolean;
}

/**
 * Video media attachment payload for Telegram Rich Messages.
 */
export interface InputRichMediaVideo {
    /** Media discriminator (`'video'`) */
    type: 'video';
    /** HTTP(S) URL or Telegram `file_id` */
    media: string;
    /** Whether the video is covered with a spoiler animation */
    has_spoiler?: boolean;
    /** Whether to render caption above the media instead of below */
    show_caption_above_media?: boolean;
}

/**
 * Audio file attachment payload for Telegram Rich Messages.
 */
export interface InputRichMediaAudio {
    /** Media discriminator (`'audio'`) */
    type: 'audio';
    /** HTTP(S) URL or Telegram `file_id` */
    media: string;
}

/**
 * Document attachment payload for Telegram Rich Messages.
 */
export interface InputRichMediaDocument {
    /** Media discriminator (`'document'`) */
    type: 'document';
    /** HTTP(S) URL or Telegram `file_id` */
    media: string;
}

/**
 * Voice note attachment payload for Telegram Rich Messages.
 */
export interface InputRichMediaVoiceNote {
    /** Media discriminator (`'voice_note'`) */
    type: 'voice_note';
    /** HTTP(S) URL or Telegram `file_id` */
    media: string;
}

/**
 * Animation (GIF/silent video) attachment payload for Telegram Rich Messages.
 */
export interface InputRichMediaAnimation {
    /** Media discriminator (`'animation'`) */
    type: 'animation';
    /** HTTP(S) URL or Telegram `file_id` */
    media: string;
    /** Whether the animation is covered with a spoiler animation */
    has_spoiler?: boolean;
    /** Whether to render caption above the media instead of below */
    show_caption_above_media?: boolean;
}

/**
 * Union of all Telegram Rich Message media descriptors.
 */
export type InputRichMedia =
    | InputRichMediaPhoto
    | InputRichMediaVideo
    | InputRichMediaAudio
    | InputRichMediaDocument
    | InputRichMediaVoiceNote
    | InputRichMediaAnimation;

/**
 * Deduplicated `fileId` media entry referenced by `tg://<type>?id=<id>` URIs in Rich HTML mode.
 */
export interface InputRichMessageMedia {
    /** Generated media identifier (e.g. `m_0`) */
    id: string;
    /** Media descriptor payload */
    media: InputRichMedia;
}
