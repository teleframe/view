/**
 * @fileoverview Core foundational types for Telegram Native JSX Element Tree
 * @module @teleframe/view/native/tags/base
 */

/**
 * Primitive text or scalar child.
 */
export type TextOnlyChild = string | number | boolean | null | undefined;

/**
 * Representation of a virtual Telegram Native element produced by JSX runtime.
 *
 * @template P - Element props type
 */
export interface TelegramNativeElement<P = any> {
    /** Tag name string (e.g., 'b', 'code'), symbol marker, or component function */
    type: string | symbol | ((props: P) => unknown);
    /** Component properties */
    props: P;
    /** Optional key for list rendering */
    key?: string | number | null;
}

/**
 * Permitted children inside preformatted inline <code> and <mono>: only plain text or numbers.
 * Formatting tags are forbidden by Telegram Bot API.
 */
export type CodeChildren = TextOnlyChild | TextOnlyChild[];

/**
 * Permitted children inside formatted date/time fallback: text only.
 */
export type TimeChildren = TextOnlyChild | TextOnlyChild[];

/**
 * Permitted children inside custom emoji tag: single emoji text.
 */
export type EmojiChildren = string;

/**
 * Generic Telegram JSX child: primitive scalars, virtual elements, or render callbacks.
 */
export type NativeChild = TextOnlyChild | TelegramNativeElement | ((...args: any[]) => unknown);

/**
 * Single or nested array of acceptable children in Telegram JSX.
 */
export type NativeChildren = NativeChild | NativeChildren[];

/**
 * Base properties shared by standard native Telegram tags.
 */
export interface BaseNativeTagProps {
    /** Child nodes */
    children?: NativeChildren;
    /** Optional JSX reconciliation key */
    key?: string | number | null;
}

/**
 * Base properties for components that allow switching between alternative HTML tags.
 */
export interface BaseNativeTagWithTagNameProps {
    /** Child nodes */
    children?: NativeChildren;
    /** Alternative HTML tag variant */
    tagName?: string;
    /** Optional JSX reconciliation key */
    key?: string | number | null;
}
