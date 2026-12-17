/**
 * @fileoverview Formatting tag property interfaces for Telegram Bot API
 * @module @teleframe/view/native/tags/formatting
 */

import type { BaseNativeTagProps } from './base.ts';

/** Props for intrinsic `<b>` bold tag. */
export interface NativeBTagProps extends BaseNativeTagProps {}
/** Props for intrinsic `<strong>` bold tag. */
export interface NativeStrongTagProps extends BaseNativeTagProps {}

/** Props for intrinsic `<i>` italic tag. */
export interface NativeITagProps extends BaseNativeTagProps {}
/** Props for intrinsic `<em>` italic tag. */
export interface NativeEmTagProps extends BaseNativeTagProps {}

/** Props for intrinsic `<u>` underline tag. */
export interface NativeUTagProps extends BaseNativeTagProps {}
/** Props for intrinsic `<ins>` underline tag. */
export interface NativeInsTagProps extends BaseNativeTagProps {}

/** Props for intrinsic `<s>` strikethrough tag. */
export interface NativeSTagProps extends BaseNativeTagProps {}
/** Props for intrinsic `<strike>` strikethrough tag. */
export interface NativeStrikeTagProps extends BaseNativeTagProps {}
/** Props for intrinsic `<del>` strikethrough tag. */
export interface NativeDelTagProps extends BaseNativeTagProps {}

/** Props for intrinsic `<tg-spoiler>` spoiler tag. */
export interface NativeTgSpoilerTagProps extends BaseNativeTagProps {}
/** Props for intrinsic `<span class="tg-spoiler">` spoiler tag. */
export interface NativeSpoilerSpanTagProps extends BaseNativeTagProps {
    /** Telegram spoiler CSS class */
    class?: 'tg-spoiler';
    /** React-style alias for `class="tg-spoiler"` */
    className?: 'tg-spoiler';
}
