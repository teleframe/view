/**
 * @fileoverview Line break primitive (<br>)
 * @module @teleframe/view/core/primitives/br
 */

import type { TeleframeElement } from '../tree';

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
/** Functional helper for `<Br>`. */
export const br = (count?: number | BrProps): TeleframeElement => {
    return typeof count === 'number' ? Br(count) : Br(count);
};
/** Capitalized alias for `<Br>`. */
export const Break: typeof Br = Br;
