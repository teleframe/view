/**
 * @fileoverview Table validation (colspan, rowspan, column width <= 20)
 * @module @teleframe/view/rich/validation/table
 */

import { RichLimitError, RichValidationError } from '../errors.ts';
import type { InputRichBlockTable } from '../types/index.ts';
import { MAX_TABLE_COLUMNS } from './limits.ts';

export const validateTableBlock = (table: InputRichBlockTable, blockIndex?: number): void => {
    const totalRows = table.cells.length;
    if (totalRows === 0) {
        throw new RichValidationError('<table> must contain at least one <tr> row.', {
            blockIndex,
            tagPath: 'table',
        });
    }

    // Track remaining rowspan counts per column index across rows
    const activeRowspans: number[] = [];

    for (let r = 0; r < totalRows; r++) {
        const row = table.cells[r]!;
        if (row.length === 0) {
            throw new RichValidationError('<tr> must contain at least one <th> or <td> cell.', {
                blockIndex,
                tagPath: `table > tr[${r}]`,
            });
        }

        let colCursor = 0;
        const advancePastOccupied = () => {
            while ((activeRowspans[colCursor] ?? 0) > 0) {
                colCursor++;
            }
        };

        // Decrement active rowspans from previous row when entering this row
        for (let c = 0; c < activeRowspans.length; c++) {
            if ((activeRowspans[c] ?? 0) > 0) {
                activeRowspans[c] = activeRowspans[c]! - 1;
            }
        }

        for (let cellIdx = 0; cellIdx < row.length; cellIdx++) {
            const cell = row[cellIdx]!;
            const colspan = cell.colspan ?? 1;
            const rowspan = cell.rowspan ?? 1;

            if (!Number.isInteger(colspan) || colspan <= 0) {
                throw new RichValidationError(
                    `Invalid colspan (${colspan}): must be a positive integer.`,
                    { blockIndex, tagPath: `table > tr[${r}] > cell[${cellIdx}]` },
                );
            }
            if (!Number.isInteger(rowspan) || rowspan <= 0) {
                throw new RichValidationError(
                    `Invalid rowspan (${rowspan}): must be a positive integer.`,
                    { blockIndex, tagPath: `table > tr[${r}] > cell[${cellIdx}]` },
                );
            }
            if (r + rowspan > totalRows) {
                throw new RichValidationError(
                    `Rowspan (${rowspan}) at row ${r} exceeds table row count (${totalRows}).`,
                    { blockIndex, tagPath: `table > tr[${r}] > cell[${cellIdx}]` },
                );
            }

            advancePastOccupied();

            for (let k = 0; k < colspan; k++) {
                if ((activeRowspans[colCursor + k] ?? 0) > 0) {
                    throw new RichValidationError(
                        `Overlapping rowspan/colspan at row ${r}, column ${colCursor + k}.`,
                        { blockIndex, tagPath: `table > tr[${r}] > cell[${cellIdx}]` },
                    );
                }
                activeRowspans[colCursor + k] = rowspan;
            }

            colCursor += colspan;
        }

        advancePastOccupied();
        const rowWidth = Math.max(colCursor, activeRowspans.length);
        if (rowWidth > MAX_TABLE_COLUMNS) {
            throw new RichLimitError(
                `[Rich Messages] Table column count exceeded: ${rowWidth} > ${MAX_TABLE_COLUMNS} columns.`,
                'table_columns',
                rowWidth,
                MAX_TABLE_COLUMNS,
                { blockIndex, tagPath: `table > tr[${r}]` },
            );
        }
    }
};
