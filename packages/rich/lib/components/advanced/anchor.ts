/**
 * @fileoverview Named anchor block component (`<a name="...">`)
 * @module @teleframe/view/rich/components/advanced/anchor
 */

import type { TeleframeElement } from '@core';

/** Properties for `<Anchor>` named target block component. */
export interface AnchorProps {
    /** Unique anchor identifier targeted by `#name` links or `<Reference name="...">` */
    name: string;
    /** Optional reconciliation key */
    key?: string | number | null;
}

/**
 * Named anchor target (`<a name="...">`), compiled to `InputRichBlockAnchor`.
 *
 * @param props - Anchor props `{ name }` or anchor name string
 * @returns Teleframe element representing `<a name="...">`
 */
export function Anchor(props: AnchorProps | string): TeleframeElement {
    if (typeof props === 'string') {
        return { type: 'a', props: { name: props } };
    }
    const { name, key } = props;
    return {
        type: 'a',
        props: { name },
        ...(key !== undefined ? { key } : {}),
    };
}

/**
 * Functional helper for `<Anchor>`.
 */
export const anchor: typeof Anchor = Anchor;
