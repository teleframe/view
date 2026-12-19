/**
 * @fileoverview Inline text formatting primitives (Bold, Italic, Underline, Strike, Spoiler)
 * @module @teleframe/view/core/primitives/formatting
 */

import { createTagFactory, type TagComponent } from './shared.ts';

/** Bold text component (`<b>`). */
export const Bold: TagComponent = /* @__PURE__ */ createTagFactory('b');
/** Lowercase alias for `<Bold>`. */
export const b: TagComponent = Bold;
/** Functional alias for `<Bold>`. */
export const bold: TagComponent = Bold;

/** Italic text component (`<i>`). */
export const Italic: TagComponent = /* @__PURE__ */ createTagFactory('i');
/** Lowercase alias for `<Italic>`. */
export const i: TagComponent = Italic;
/** Functional alias for `<Italic>`. */
export const italic: TagComponent = Italic;

/** Underline text component (`<u>`). */
export const Underline: TagComponent = /* @__PURE__ */ createTagFactory('u');
/** Lowercase alias for `<Underline>`. */
export const u: TagComponent = Underline;
/** Functional alias for `<Underline>`. */
export const underline: TagComponent = Underline;

/** Strikethrough text component (`<s>`). */
export const Strike: TagComponent = /* @__PURE__ */ createTagFactory('s');
/** Lowercase alias for `<Strike>`. */
export const s: TagComponent = Strike;
/** Functional alias for `<Strike>`. */
export const strike: TagComponent = Strike;
/** HTML `<del>` alias for `<Strike>`. */
export const del: TagComponent = Strike;

/** Spoiler text component (`<tg-spoiler>`). */
export const Spoiler: TagComponent = /* @__PURE__ */ createTagFactory('tg-spoiler');
/** Functional alias for `<Spoiler>`. */
export const spoiler: TagComponent = Spoiler;
