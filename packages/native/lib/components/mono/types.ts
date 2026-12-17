/**
 * @fileoverview Type definitions for Monospace component
 * @module @teleframe/view/native/components/mono/types
 */

import type { CodeChildren } from '../../tags/base.ts';

/**
 * Properties for `<Mono>` and `<Monospace>` components.
 */
export interface NativeMonoProps {
    /** Monospaced text content only */
    children?: CodeChildren;
    /** Optional JSX reconciliation key */
    key?: string | number | null;
}
