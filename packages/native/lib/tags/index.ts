/**
 * @fileoverview Complete Telegram Native tag and component type definitions
 * @module @teleframe/view/native/tags
 */

export type * from './base.ts';
export type * from './intrinsic.ts';
export type * from './languages.ts';
export type { TelegramRawTimeFormat, TimeFormat, TimeFormatAlias } from './time.ts';
export { TIME_FORMAT_ALIASES } from '@core';

// Component props and styling type definitions
export type * from '../components/blockquote/types.ts';
export type * from '../components/bold/types.ts';
export type * from '../components/br/types.ts';
export type * from '../components/code/types.ts';
export type * from '../components/codeblock/types.ts';
export type * from '../components/emoji/types.ts';
export type * from '../components/italic/types.ts';
export type * from '../components/link/types.ts';
export type * from '../components/mono/types.ts';
export type * from '../components/pre/types.ts';
export type * from '../components/spoiler/types.ts';
export type * from '../components/strike/types.ts';
export type * from '../components/time/types.ts';
export type * from '../components/underline/types.ts';
export type * from '../components/user/types.ts';
