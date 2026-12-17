/**
 * @fileoverview `lines()` helper for @teleframe/view/native/helpers.
 * @module @teleframe/view/native/helpers/lines
 */

import type { NativeChildren } from '../tags/base.ts';
import { join } from './join.ts';

/**
 * Joins non-empty items with single newline characters (`'\n'`).
 * Ignores `null`, `undefined`, and boolean values.
 *
 * @example
 * ```ts
 * render(lines(bold('Deploy OK'), 'Service: api-gateway'))
 * ```
 */
export const lines = (...items: NativeChildren[]): NativeChildren[] => join(items, '\n');
