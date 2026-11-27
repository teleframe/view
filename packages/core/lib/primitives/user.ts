/**
 * @fileoverview User mention primitive (<a href="tg://user?id=...">)
 * @module @teleframe/view/core/primitives/user
 */

import { TelegramSecurityError } from '../errors';
import type { TeleframeElement } from '../tree';
import type { PrimitiveChildren } from './shared';

export interface UserProps {
    id: number | string | bigint;
    children?: PrimitiveChildren;
}

export function User(props: UserProps): TeleframeElement;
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
export const user = User;
