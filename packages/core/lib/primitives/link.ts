/**
 * @fileoverview Hyperlink and anchor primitive (<a>)
 * @module @teleframe/view/core/primitives/link
 */

import { TelegramValidationError } from '../errors.ts';
import { TELEFRAME_TAG_SYMBOL, type TeleframeElement } from '../tree.ts';
import type { PrimitiveChildren } from './shared.ts';
import { User } from './user.ts';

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
            throw new TelegramValidationError(
                '<Link> requires either an "href"/"url", "userId", or "name" prop.',
                { tagPath: 'a' },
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
            throw new TelegramValidationError('<Link> requires a non-empty "href" prop.', {
                tagPath: 'a',
            });
        }
        return {
            type: 'a',
            props: { href: propsOrTarget, children },
        };
    }

    throw new TelegramValidationError('link requires target URL string or userId number.', {
        tagPath: 'a',
    });
}
(Link as unknown as Record<symbol, unknown>)[TELEFRAME_TAG_SYMBOL] = 'a';
/** Functional helper for `<Link>`. */
export const link: typeof Link = Link;
/** HTML `<a>` alias for `<Link>`. */
export const a: typeof Link = Link;
