/**
 * @fileoverview Line break components for Telegram messages
 * @module @teleframe/view/native/components/br/br
 */

import { markTag } from '@core';
import type { TelegramNativeElement } from '../../tags/base.ts';
import type { NativeBrProps } from './types.ts';

/**
 * Line break component for Telegram formatted text.
 * Supports both JSX usage `<Br count={2} />` and functional usage `Br(2)` or `Br()`.
 */
export function Br(props?: NativeBrProps): TelegramNativeElement;
/** Line break component accepting a line count directly. */
export function Br(count?: number): TelegramNativeElement;
export function Br(propsOrCount?: NativeBrProps | number): TelegramNativeElement {
    if (typeof propsOrCount === 'number') {
        return {
            type: 'br',
            props: { count: propsOrCount, as: 'newline' },
        };
    }
    const { count = 1, lines, as = 'newline' } = propsOrCount ?? {};
    return {
        type: 'br',
        props: { count: lines ?? count, as },
    };
}
markTag(Br, 'br');

/**
 * Functional helper for line breaks without JSX: `br()`, `br(2)`.
 */
export const br = (count?: number | NativeBrProps): TelegramNativeElement => {
    return typeof count === 'number' ? Br(count) : Br(count);
};
markTag(br, 'br');

/**
 * Alias for `<Br>`.
 */
export const Break: typeof Br = Br;

/**
 * Functional alias for `br`.
 */
export const breakLine: typeof br = br;

/**
 * Alias for `<Br>`.
 */
export const NewLine: typeof Br = Br;

/**
 * Functional alias for `br`.
 */
export const newLine: typeof br = br;

export default Br;
