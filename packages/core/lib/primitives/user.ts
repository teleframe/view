/**
 * @fileoverview User mention primitive (<a href="tg://user?id=...">)
 * @module @teleframe/view/core/primitives/user
 */

import { TelegramSecurityError } from '../errors.ts';
import { TELEFRAME_TAG_SYMBOL, type TeleframeElement } from '../tree.ts';
import type { PrimitiveChildren } from './shared.ts';

/** Properties for `<User>` inline Telegram user mention primitive. */
export interface UserProps {
    /** Positive safe-integer Telegram user identifier */
    id: number | string | bigint;
    /** Mention display text */
    children?: PrimitiveChildren;
}

/** Inline Telegram user mention component (`<a href="tg://user?id=...">`). */
export function User(props: UserProps): TeleframeElement;
/** Inline Telegram user mention component accepting a user ID and label directly. */
export function User(id: number | string | bigint, children?: PrimitiveChildren): TeleframeElement;
export function User(
    propsOrId: UserProps | number | string | bigint,
    children?: PrimitiveChildren,
): TeleframeElement {
    let id: unknown;
    let c: PrimitiveChildren;
    if (typeof propsOrId === 'object' && propsOrId !== null) {
        id = propsOrId.id;
        c = propsOrId.children;
    } else {
        id = propsOrId;
        c = children;
    }

    if (id === undefined || id === null || String(id).trim() === '') {
        throw new TelegramSecurityError('<User> requires a valid "id" prop.', {
            tagPath: 'user',
        });
    }
    const numId = Number(id);
    if (!Number.isSafeInteger(numId) || numId <= 0) {
        throw new TelegramSecurityError(
            `Invalid user ID: "${id}". Telegram user ID must be a positive integer.`,
            { tagPath: 'user', actual: String(id) },
        );
    }

    return {
        type: 'a',
        props: { href: `tg://user?id=${numId}`, children: c },
    };
}
(User as unknown as Record<symbol, unknown>)[TELEFRAME_TAG_SYMBOL] = 'user';
/** Functional helper for `<User>`. */
export const user: typeof User = User;
