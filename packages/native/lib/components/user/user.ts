/**
 * @fileoverview User mention component and function for Telegram messages
 * @module @teleframe/view/native/components/user/user
 */

import { User as CoreUser, markTag } from '@core';
import type { NativeChildren, TelegramNativeElement } from '../../tags/base.ts';
import type { NativeUserProps } from './types.ts';

/**
 * User mention component rendering `<user id="...">`.
 * Supports both JSX usage `<User id={123}>Name</User>` and functional usage `user(123, 'Name')`.
 *
 * @example
 * ```tsx
 * <User id={123456789}>Alice</User>
 * user(123456789, 'Alice')
 * ```
 */
export function User(props: NativeUserProps): TelegramNativeElement;
/**
 * Functional overload rendering `<user>` from a Telegram user ID and optional label.
 */
export function User(
    id: number | string | bigint,
    children?: NativeChildren,
): TelegramNativeElement;
export function User(
    propsOrId: NativeUserProps | number | string | bigint,
    children?: NativeChildren,
): TelegramNativeElement {
    return CoreUser(propsOrId as never, children) as TelegramNativeElement;
}
markTag(User, 'user');

/**
 * Functional helper for user mentions without JSX: `user(123456789, 'Alice')`.
 */
export const user = User;

/**
 * Shorthand functional alias for `user()`.
 */
export const mention = User;

export default User;
