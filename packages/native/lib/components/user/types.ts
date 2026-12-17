/**
 * @fileoverview Type definitions for User mention component
 * @module @teleframe/view/native/components/user/types
 */

import type { NativeChildren } from '../../tags/base.ts';

/**
 * Properties for `<User>` mention component.
 */
export interface NativeUserProps {
    /** Telegram user ID to link to */
    id: number | string | bigint;
    /** Mention display text */
    children?: NativeChildren;
    /** Optional JSX reconciliation key */
    key?: string | number | null;
}
