/**
 * @fileoverview Hyperlink and anchor primitive (<a>)
 * @module @teleframe/view/core/primitives/link
 */

import { TeleframeError } from '../errors';
import type { TeleframeElement } from '../tree';
import type { PrimitiveChildren } from './shared';
import { User } from './user';

export interface LinkProps {
    href?: string;
    url?: string;
    userId?: number | string | bigint;
    name?: string;
    children?: PrimitiveChildren;
}

export function Link(props: LinkProps): TeleframeElement;
export function Link(
    target: string | number | bigint,
    children?: PrimitiveChildren,
): TeleframeElement;
export function Link(
    propsOrTarget: LinkProps | string | number | bigint,
    children?: PrimitiveChildren,
): TeleframeElement {
    if (typeof propsOrTarget === 'object' && propsOrTarget !== null) {
        const { href, url, userId, name, children: c } = propsOrTarget;
        if (userId !== undefined) {
            return User({ id: userId, children: c });
        }
        const resolvedHref = href ?? url;
        if (!resolvedHref && !name) {
            throw new TeleframeError(
                '<Link> requires either an "href"/"url", "userId", or "name" prop.',
                { scope: 'Telegram Markup', code: 'VALIDATION', tagPath: 'a' },
            );
        }
        return {
            type: 'a',
            props: {
                ...(resolvedHref !== undefined ? { href: resolvedHref } : {}),
                ...(name !== undefined ? { name } : {}),
                children: c,
            },
        };
    }

    if (typeof propsOrTarget === 'number' || typeof propsOrTarget === 'bigint') {
        return User({ id: propsOrTarget, children });
    }

    if (typeof propsOrTarget === 'string') {
        if (!propsOrTarget.trim()) {
            throw new TeleframeError('<Link> requires a non-empty "href" prop.', {
                scope: 'Telegram Markup',
                code: 'VALIDATION',
                tagPath: 'a',
            });
        }
        return {
            type: 'a',
            props: { href: propsOrTarget, children },
        };
    }

    throw new TeleframeError('link requires target URL string or userId number.', {
        scope: 'Telegram Markup',
        code: 'VALIDATION',
        tagPath: 'a',
    });
}
export const link = Link;
export const a = Link;
