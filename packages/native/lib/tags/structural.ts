/**
 * @fileoverview Structural, layout, and link tag interfaces for Telegram Bot API
 * @module @teleframe/view/native/tags/structural
 */

import type { CodeChildren, EmojiChildren, NativeChildren, TimeChildren } from './base.ts';
import type { Language } from './languages.ts';
import type { TimeFormat } from './time.ts';

/** Props for intrinsic `<a href="...">` hyperlink tag. */
export interface NativeDefaultLinkTagProps {
    /** Target URL (`http:`, `https:`, `tg:`, `mailto:`, `tel:`) */
    href: string;
    /** Link label content */
    children?: NativeChildren;
    /** Optional element key */
    key?: string | number | null;
}

/** Props for intrinsic `<link>` hyperlink or user mention tag. */
export type NativeLinkTagProps =
    | {
          /** Target URL (`http:`, `https:`, `tg:`, `mailto:`, `tel:`) */
          href: string;
          userId?: never;
          /** Link label content */
          children?: NativeChildren;
          /** Optional element key */
          key?: string | number | null;
      }
    | {
          /** Telegram numeric user ID for mention link */
          userId: number | string | bigint;
          href?: never;
          /** Mention label content */
          children?: NativeChildren;
          /** Optional element key */
          key?: string | number | null;
      };

/** Props for intrinsic `<user id="...">` inline mention tag. */
export interface NativeUserLinkTagProps {
    /** Telegram numeric user ID */
    id: number | string | bigint;
    /** Mention display text */
    children?: NativeChildren;
    /** Optional element key */
    key?: string | number | null;
}

/** Props for intrinsic `<emoji>` and `<tg-emoji>` custom emoji tags. */
export type NativeEmojiTagProps =
    | {
          /** Unique Telegram custom emoji identifier */
          'emoji-id': string | number | bigint;
          id?: never;
          /** Fallback Unicode emoji character */
          children?: EmojiChildren;
          /** Optional element key */
          key?: string | number | null;
      }
    | {
          /** Shorthand alias for `emoji-id` */
          id: string | number | bigint;
          'emoji-id'?: never;
          /** Fallback Unicode emoji character */
          children?: EmojiChildren;
          /** Optional element key */
          key?: string | number | null;
      };

/** Props for intrinsic `<tg-emoji>` custom emoji tag. */
export type NativeTgEmojiTagProps = NativeEmojiTagProps;

/** Props for intrinsic `<tg-time>` and `<time>` formatted date/time tags. */
export interface NativeTgTimeTagProps {
    /** Unix timestamp in seconds or milliseconds */
    unix?: string | number | bigint;
    /** Date object, ISO string, or Unix timestamp shorthand */
    date?: Date | string | number;
    /** Telegram date/time format string or alias */
    format?: TimeFormat;
    /** Fallback plain text displayed on older clients */
    children?: TimeChildren;
    /** Optional element key */
    key?: string | number | null;
}

/** Props for intrinsic `<mono>` inline monospace tag. */
export interface NativeMonoTagProps {
    /** Plain monospace text content */
    children?: CodeChildren;
    /** Optional element key */
    key?: string | number | null;
}

/** Props for intrinsic `<code>` inline code or language-highlighted block tag. */
export interface NativeCodeTagProps {
    /** Optional programming language identifier */
    language?: Language;
    /** Optional CSS class (`language-*`) */
    class?: string;
    /** React-style alias for `class` */
    className?: string;
    /** Plain monospace text content */
    children?: CodeChildren;
    /** Optional element key */
    key?: string | number | null;
}

/** Props for intrinsic `<codeblock>` multi-line preformatted block tag. */
export interface NativeCodeblockTagProps {
    /** Optional programming language identifier */
    language?: Language;
    /** Preformatted code content */
    children?: NativeChildren;
    /** Optional element key */
    key?: string | number | null;
}

/** Props for intrinsic `<pre>` preformatted block tag. */
export interface NativePreTagProps {
    /** Optional programming language identifier */
    language?: Language;
    /** Preformatted code content */
    children?: NativeChildren;
    /** Optional element key */
    key?: string | number | null;
}

/** Props for intrinsic `<blockquote>` and `<quote>` quotation tags. */
export interface NativeBlockquoteTagProps {
    /** Whether the quotation is collapsible in Telegram */
    expandable?: boolean;
    /** Quoted content */
    children?: NativeChildren;
    /** Optional element key */
    key?: string | number | null;
}

/** Props for intrinsic `<br>`, `<break>`, and `<newline>` line break tags. */
export interface NativeBrTagProps {
    /** Number of consecutive line breaks (default: 1) */
    count?: number;
    /** Alias for `count` */
    lines?: number;
    /** Serialization mode: newline character or `<br>` HTML tag */
    as?: 'newline' | 'br';
}
