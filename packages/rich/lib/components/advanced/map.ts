/**
 * @fileoverview Geographic map block component (`<tg-map>`)
 * @module @teleframe/view/rich/components/advanced/map
 */

import type { TeleframeElement } from '@core';
import type { RichMapTagProps } from '../../jsx-types';

/**
 * Embedded map block (`<tg-map>`).
 * Validates latitude (`-90..90`), longitude (`-180..180`), optional zoom (`0..24`),
 * optional `width`/`height` (`0..10000`, sum `<= 10000`, ratio `<= 20`), and optional `caption`.
 *
 * @example
 * ```tsx
 * <Map lat={55.7558} long={37.6173} zoom={12} width={600} height={400} caption="Moscow" />
 * ```
 *
 * @param props - Coordinates (`lat`, `long`) and optional `zoom`, `width`, `height`, `caption`
 * @returns Teleframe element representing `<tg-map>`
 */
export function Map(props: RichMapTagProps): TeleframeElement {
    const { key, ...rest } = props;
    return {
        type: 'tg-map',
        props: rest,
        ...(key !== undefined ? { key } : {}),
    };
}

/**
 * Functional helper for `<Map>`.
 */
export const map = Map;
