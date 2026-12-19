/**
 * @fileoverview Document attachment component (`<tg-document>`)
 * @module @teleframe/view/rich/components/media/document
 */

import { markTag } from '@core';
import type { RichMediaTagProps } from '../../jsx-types.ts';
import type { RichElement } from '../shared.ts';

/**
 * File/document attachment (`<tg-document>`). Accepts either `url` (http/https) or Telegram `fileId`.
 *
 * @param props - Media source (`url` or `fileId`)
 * @returns Rich element representing `<tg-document>`
 */
export function Document(props: RichMediaTagProps): RichElement {
    const { key, ...rest } = props ?? {};
    return {
        type: 'tg-document',
        props: rest,
        ...(key !== undefined ? { key } : {}),
    };
}

/**
 * Functional helper for `<Document>` (named `tgDocument` to avoid shadowing DOM `document`).
 */
export const tgDocument = Document;

/**
 * Shorthand functional alias for `<Document>`.
 */
export const doc = Document;
markTag(Document, 'tg-document');
