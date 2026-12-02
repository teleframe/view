/**
 * @fileoverview Geographic map block component (`<tg-map>`)
 * @module @teleframe/view/rich/components/advanced/map
 */

import type { TeleframeElement } from '@core';
import type { RichMapTagProps } from '../../jsx-types';

/**
 * Embedded map block (`<tg-map>`).
 * Validates latitude (`-90..90`), longitude (`-180..180`), and optional zoom (`1..20`).
 *
 * @example
 * ```tsx
 * <Map lat={55.7558} long={37.6173} zoom={12} />
 * ```
 *
 * @param props - Coordinates (`lat`, `long`) and optional `zoom`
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
