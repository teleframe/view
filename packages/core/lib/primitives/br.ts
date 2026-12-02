/**
 * @fileoverview Line break primitive (<br>)
 * @module @teleframe/view/core/primitives/br
 */

import type { TeleframeElement } from '../tree';

export interface BrProps {
    count?: number;
    lines?: number;
    as?: 'newline' | 'br';
}

export function Br(props?: BrProps): TeleframeElement;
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
export const br = (count?: number | BrProps): TeleframeElement => {
    return typeof count === 'number' ? Br(count) : Br(count);
};
export const Break = Br;
