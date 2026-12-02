/**
 * @fileoverview Horizontal divider block component (`<hr>`)
 * @module @teleframe/view/rich/components/text/hr
 */

import type { TeleframeElement } from '@core';

/**
 * Horizontal divider block (`<hr>`), compiled to `InputRichBlockDivider`.
 *
 * @param props - Optional JSX `key`
 * @returns Teleframe element representing `<hr>`
 */
export const Hr = (props?: { key?: string | number | null }): TeleframeElement => ({
    type: 'hr',
    props: {},
    ...(props?.key !== undefined ? { key: props.key } : {}),
});

/**
 * Functional helper for `<Hr>`.
 */
export const hr: typeof Hr = Hr;
