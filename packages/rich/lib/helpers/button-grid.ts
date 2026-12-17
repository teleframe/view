/**
 * @fileoverview `buttonGrid()` helper for @teleframe/view/rich/helpers.
 * @module @teleframe/view/rich/helpers/button-grid
 */

import { Button, ButtonRow, type RichElement } from '../components/index.ts';
import type { RichButtonRowTagProps, RichButtonTagProps } from '../jsx-types.ts';

/** Options for `buttonGrid()` helper. */
export interface ButtonGridOptions {
    /** Number of buttons per row (clamped to `1..8`, default: `2`) */
    columns?: number;
    /** Optional row alignment applied to each generated `<ButtonRow>` */
    align?: RichButtonRowTagProps['align'];
}

/**
 * Splits a flat list of button elements into `<ButtonRow>` blocks,
 * clamping row width to Telegram's `1..8` buttons-per-row limit.
 *
 * @example
 * ```ts
 * buttonGrid([buttons.callback('A', 'a'), buttons.callback('B', 'b'), buttons.callback('C', 'c')], 2)
 * ```
 */
export const buttonGrid = (
    items: readonly (RichElement | RichButtonTagProps)[],
    columnsOrOptions: number | ButtonGridOptions = 2,
): RichElement[] => {
    const opts =
        typeof columnsOrOptions === 'number' ? { columns: columnsOrOptions } : columnsOrOptions;
    const rawCols = Number.isFinite(opts.columns) ? Math.trunc(opts.columns ?? 2) : 2;
    const cols = Math.min(8, Math.max(1, rawCols));
    const elements = items.map((item) =>
        'type' in item && typeof item.type === 'string'
            ? (item as RichElement)
            : Button(item as RichButtonTagProps),
    );
    const rows: RichElement[] = [];
    for (let i = 0; i < elements.length; i += cols) {
        rows.push(
            ButtonRow({
                ...(opts.align ? { align: opts.align } : {}),
                children: elements.slice(i, i + cols),
            }),
        );
    }
    return rows;
};
