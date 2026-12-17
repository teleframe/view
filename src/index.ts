/**
 * @fileoverview Root entrypoint for @teleframe/view
 * Re-exports the native Telegram Bot API formatting engine and Native/Rich namespaces.
 * @module @teleframe/view
 */

import * as nativeModule from '../packages/native/lib/index.ts';
import * as richModule from '../packages/rich/lib/index.ts';

/** Namespace containing the Telegram Bot API Native formatting engine. */
export const native: typeof nativeModule = nativeModule;
/** Capitalized alias for the `native` formatting engine namespace. */
export const Native: typeof nativeModule = nativeModule;
/** Namespace containing the Telegram Bot API Rich Messages engine. */
export const rich: typeof richModule = richModule;
/** Capitalized alias for the `rich` formatting engine namespace. */
export const Rich: typeof richModule = richModule;

// Direct flat re-exports of Native for backward compatibility
export * from '../packages/native/lib/index.ts';
