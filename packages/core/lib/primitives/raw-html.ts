/**
 * @fileoverview Trusted raw HTML primitive (<RawHtml>)
 * @module @teleframe/view/core/primitives/raw-html
 */

import { RAW_HTML_TYPE, type TeleframeElement } from '../tree.ts';
import type { PrimitiveChildren } from './shared.ts';

/** Properties for `<RawHtml>` trusted HTML pass-through primitive. */
export interface RawHtmlProps {
    /** Trusted pre-sanitized HTML string */
    html?: string;
    /** Alternative string child containing trusted HTML */
    children?: PrimitiveChildren;
}

/** Trusted raw HTML pass-through component. */
export function RawHtml(props: RawHtmlProps): TeleframeElement;
/** Trusted raw HTML pass-through component accepting a string directly. */
export function RawHtml(html: string): TeleframeElement;
export function RawHtml(propsOrHtml: RawHtmlProps | string): TeleframeElement {
    const html =
        typeof propsOrHtml === 'string'
            ? propsOrHtml
            : (propsOrHtml.html ??
              (typeof propsOrHtml.children === 'string' ? propsOrHtml.children : ''));
    return {
        type: RAW_HTML_TYPE,
        props: { html },
    };
}
/** Functional helper for `<RawHtml>`. */
export const rawHtml = (htmlOrProps: string | RawHtmlProps): TeleframeElement => {
    return typeof htmlOrProps === 'string' ? RawHtml(htmlOrProps) : RawHtml(htmlOrProps);
};
/** Shorthand alias for `rawHtml`. */
export const raw: typeof rawHtml = rawHtml;
