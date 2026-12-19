/**
 * @fileoverview Horizontal divider block component (`<hr>`)
 * @module @teleframe/view/rich/components/text/hr
 */

import { markTag } from '@core';
import type { RichElement } from '../shared.ts';

/**
 * Horizontal divider block (`<hr>`), compiled to `InputRichBlockDivider`.
 *
 * @param props - Optional JSX `key`
 * @returns Rich element representing `<hr>`
 */
export const Hr = (props?: { key?: string | number | null }): RichElement => ({
    type: 'hr',
    props: {},
    ...(props?.key !== undefined ? { key: props.key } : {}),
});

/**
 * Functional helper for `<Hr>`.
 */
export const hr: typeof Hr = Hr;
markTag(Hr, 'hr');
