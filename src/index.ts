/**
 * @fileoverview Root entrypoint for @teleframe/view
 * Re-exports the native Telegram Bot API formatting engine and Native/Rich namespaces.
 * @module @teleframe/view
 */

import * as native from '../packages/native/lib';
import * as rich from '../packages/rich/lib';

/**
 * Namespaced exports for Native and Rich Bot API formatting engines.
 */
export { native, native as Native, rich, rich as Rich };

// Direct flat re-exports of Native for backward compatibility
export * from '../packages/native/lib';
