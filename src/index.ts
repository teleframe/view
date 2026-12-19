/**
 * @fileoverview Root entrypoint for @teleframe/view
 * Re-exports the native Telegram Bot API formatting engine and Native/Rich namespaces.
 * @module @teleframe/view
 */

/** Namespace containing the Telegram Bot API Native formatting engine. */
export * as native from '../packages/native/lib/index.ts';
/** Capitalized alias for the `native` formatting engine namespace. */
export * as Native from '../packages/native/lib/index.ts';
/** Namespace containing the Telegram Bot API Rich Messages engine. */
export * as rich from '../packages/rich/lib/index.ts';
/** Capitalized alias for the `rich` formatting engine namespace. */
export * as Rich from '../packages/rich/lib/index.ts';

// Direct flat re-exports of Native for backward compatibility
export * from '../packages/native/lib/index.ts';
