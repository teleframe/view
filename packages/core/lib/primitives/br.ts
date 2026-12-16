/**
 * @fileoverview Line break primitive (<br>)
 * @module @teleframe/view/core/primitives/br
 */

import { TELEFRAME_TAG_SYMBOL, type TeleframeElement } from '../tree.ts';

/** Properties for `<Br>` line break primitive. */
export interface BrProps {
    /** Number of consecutive line breaks to emit (default: 1) */
    count?: number;
    /** Alias for `count` */
    lines?: number;
    /** Serialization mode: newline character or `<br>` HTML tag */
    as?: 'newline' | 'br';
}

/** Line break component (`<br>`). */
export function Br(props?: BrProps): TeleframeElement;
/** Line break component accepting a line count directly. */
export function Br(count?: number): TeleframeElement;
export function Br(propsOrCount: BrProps | number = 1): TeleframeElement {
    if (typeof propsOrCount === 'number') {
        return { type: 'br', props: { count: propsOrCount } };
    }
    const { count, lines, as } = propsOrCount ?? {};
    return {
        type: 'br',
        props: { count: lines ?? count, as },
    };
}
(Br as unknown as Record<symbol, unknown>)[TELEFRAME_TAG_SYMBOL] = 'br';
/** Functional helper for `<Br>`. */
export const br = (count?: number | BrProps): TeleframeElement => {
    return typeof count === 'number' ? Br(count) : Br(count);
};
(br as unknown as Record<symbol, unknown>)[TELEFRAME_TAG_SYMBOL] = 'br';
/** Capitalized alias for `<Br>`. */
export const Break: typeof Br = Br;
