/**
 * @fileoverview Hyperlink and anchor primitive (<a>)
 * @module @teleframe/view/core/primitives/link
 */

import { TeleframeError } from '../errors';
import type { TeleframeElement } from '../tree';
import type { PrimitiveChildren } from './shared';
import { User } from './user';

/** Properties for `<Link>` hyperlink, user mention, or anchor primitive. */
export interface LinkProps {
    /** Target URL (`http:`, `https:`, `tg:`, `mailto:`, `tel:`, or `#anchor`) */
    href?: string;
    /** Alias for `href` */
    url?: string;
    /** Telegram numeric user ID for inline user mentions (`tg://user?id=...`) */
    userId?: number | string | bigint;
    /** Named anchor target identifier (`<a name="...">`) */
    name?: string;
    /** Link label content */
    children?: PrimitiveChildren;
}

/** Hyperlink, user mention, or named anchor component (`<a>`). */
export function Link(props: LinkProps): TeleframeElement;
/** Hyperlink or user mention component accepting a target URL or numeric user ID directly. */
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
/** Functional helper for `<Link>`. */
export const link: typeof Link = Link;
/** HTML `<a>` alias for `<Link>`. */
export const a: typeof Link = Link;
