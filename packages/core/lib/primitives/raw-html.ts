/**
 * @fileoverview Trusted raw HTML primitive (<RawHtml>)
 * @module @teleframe/view/core/primitives/raw-html
 */

import { RAW_HTML_TYPE, type TeleframeElement } from '../tree';
import type { PrimitiveChildren } from './shared';

export interface RawHtmlProps {
    html?: string;
    children?: PrimitiveChildren;
}

export function RawHtml(props: RawHtmlProps): TeleframeElement;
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
export const rawHtml = (htmlOrProps: string | RawHtmlProps): TeleframeElement => {
    return typeof htmlOrProps === 'string' ? RawHtml(htmlOrProps) : RawHtml(htmlOrProps);
};
export const raw = rawHtml;
