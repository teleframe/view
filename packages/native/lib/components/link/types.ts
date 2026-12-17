/**
 * @fileoverview Type definitions for Link component
 * @module @teleframe/view/native/components/link/types
 */

import type { NativeChildren } from '../../tags/base.ts';

/**
 * Base properties shared by link and user-mention variants of `<Link>`.
 */
export interface BaseLinkProps {
    /** Link or mention label content */
    children?: NativeChildren;
    /** Optional JSX reconciliation key */
    key?: string | number | null;
}

/**
 * Properties for `<Link>` component supporting URLs or direct user IDs.
 */
export type NativeLinkProps =
    | (BaseLinkProps & {
          /** Target web URL */
          href: string;
          /** Telegram user ID cannot be passed with href */
          userId?: never;
      })
    | (BaseLinkProps & {
          /** Telegram user ID to create inline mention */
          userId: number | string | bigint;
          /** Web URL cannot be passed with userId */
          href?: never;
      });
