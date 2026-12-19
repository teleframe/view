/**
 * @fileoverview Explicit unsafe RawHtml escape hatch
 * @module @teleframe/view/native/components/raw-html/raw-html
 */

import { RawHtml as CoreRawHtml, RAW_HTML_TYPE } from '@core';
import type { TelegramNativeElement } from '../../tags/base.ts';
import type { NativeRawHtmlProps } from './types.ts';

export { RAW_HTML_TYPE };

/**
 * Explicit escape hatch for pre-sanitized or author-provided raw HTML.
 * Supports both JSX `<RawHtml html="<b>text</b>" />` and functional `rawHtml('<b>text</b>')`.
 *
 * @warning Bypasses automatic HTML entity escaping. Only use with trusted inputs.
 */
export function RawHtml(props: NativeRawHtmlProps): TelegramNativeElement;
/**
 * Functional overload rendering trusted raw HTML from a string directly.
 */
export function RawHtml(html: string): TelegramNativeElement;
export function RawHtml(propsOrHtml: NativeRawHtmlProps | string): TelegramNativeElement {
    return CoreRawHtml(propsOrHtml as never) as TelegramNativeElement;
}

/**
 * Functional helper for raw HTML without JSX: `rawHtml('<b>text</b>')`.
 */
export const rawHtml = (htmlOrProps: string | NativeRawHtmlProps): TelegramNativeElement => {
    return typeof htmlOrProps === 'string' ? RawHtml(htmlOrProps) : RawHtml(htmlOrProps);
};

/**
 * Shorthand functional alias for `rawHtml()`.
 */
export const raw: (htmlOrProps: string | NativeRawHtmlProps) => TelegramNativeElement = rawHtml;

export default RawHtml;
