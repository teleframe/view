/**
 * @fileoverview Inline text formatting primitives (Bold, Italic, Underline, Strike, Spoiler)
 * @module @teleframe/view/core/primitives/formatting
 */

import { createTagFactory, type TagComponent } from './shared';

export const Bold: TagComponent = createTagFactory('b');
export const b: TagComponent = Bold;
export const bold: TagComponent = Bold;

export const Italic: TagComponent = createTagFactory('i');
export const i: TagComponent = Italic;
export const italic: TagComponent = Italic;

export const Underline: TagComponent = createTagFactory('u');
export const u: TagComponent = Underline;
export const underline: TagComponent = Underline;

export const Strike: TagComponent = createTagFactory('s');
export const s: TagComponent = Strike;
export const strike: TagComponent = Strike;
export const del: TagComponent = Strike;

export const Spoiler: TagComponent = createTagFactory('tg-spoiler');
export const spoiler: TagComponent = Spoiler;
