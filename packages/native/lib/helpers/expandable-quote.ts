/**
 * @fileoverview `expandableQuote()` helper for @teleframe/view/native/helpers.
 * @module @teleframe/view/native/helpers/expandable-quote
 */

import { blockquote } from '../components/blockquote/index.ts';
import type { NativeChildren, TelegramNativeElement } from '../tags/base.ts';

/**
 * Shorthand for creating an expandable `<blockquote>` without JSX.
 *
 * @example
 * ```ts
 * expandableQuote('Long diagnostic output...')
 * ```
 */
export const expandableQuote = (children: NativeChildren): TelegramNativeElement =>
    blockquote(children, true);
