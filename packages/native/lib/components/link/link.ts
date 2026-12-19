/**
 * @fileoverview Hyperlink and user mention component and function for Telegram messages
 * @module @teleframe/view/native/components/link/link
 */

import { markTag, TelegramValidationError } from '@core';
import type { NativeChildren, TelegramNativeElement } from '../../tags/base.ts';
import { User } from '../user/index.ts';
import type { NativeLinkProps } from './types.ts';

/**
 * Hyperlink and user mention component.
 * Supports both JSX usage `<Link href="...">label</Link>` and functional usage `link(href, label)`.
 * Allowed schemes: `http:`, `https:`, `tg:`, `mailto:`, `tel:`.
 *
 * @example
 * ```tsx
 * <Link href="https://example.com">Docs</Link>
 * <Link userId={123456789}>Alice</Link>
 * link('https://example.com', 'Docs')
 * ```
 */
export function Link(props: NativeLinkProps): TelegramNativeElement;
/**
 * Functional overload rendering a hyperlink or user mention from a target URL/user ID and label.
 */
export function Link(
    hrefOrUserId: string | number | bigint,
    children: NativeChildren,
): TelegramNativeElement;
export function Link(
    propsOrTarget: NativeLinkProps | string | number | bigint,
    children?: NativeChildren,
): TelegramNativeElement {
    if (typeof propsOrTarget === 'object' && propsOrTarget !== null) {
        const { children: c, href, userId } = propsOrTarget as NativeLinkProps;
        if (userId !== undefined) {
            return User({ id: userId, children: c });
        }
        if (!href) {
            throw new TelegramValidationError(
                '<Link> requires either an "href" or "userId" prop.',
                { tagPath: 'a' },
            );
        }
        return {
            type: 'a',
            props: { href, children: c },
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
markTag(Link, 'a');

/**
 * Functional helper for links without JSX: `link('https://example.com', 'Click here')`.
 */
export const link = Link;

export default Link;
