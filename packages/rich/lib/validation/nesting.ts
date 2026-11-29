/**
 * @fileoverview Tree-level validation for @teleframe/view/rich
 * @module @teleframe/view/rich/validation/nesting
 */

import { isValidUrl, RAW_HTML_TYPE, type ResolvedNode, type TeleframeElement } from '@core';
import { RichValidationError } from '../errors';
import { assertNestingLimit } from './limits';
import { isTagAllowedInParent } from './rules';

export interface ValidateRichOptions {
    draft?: boolean;
}

const isElement = (node: unknown): node is TeleframeElement =>
    typeof node === 'object' && node !== null && 'type' in (node as Record<string, unknown>);

export const validateRichTree = (node: ResolvedNode, options?: ValidateRichOptions): void => {
    const draft = options?.draft === true;

    const walk = (current: ResolvedNode, parentTag: string | null, depth: number): void => {
        if (
            current === null ||
            current === undefined ||
            typeof current === 'boolean' ||
            typeof current === 'string' ||
            typeof current === 'number'
        ) {
            return;
        }

        if (Array.isArray(current)) {
            for (const item of current) {
                walk(item, parentTag, depth);
            }
            return;
        }

        if (!isElement(current)) return;

        if (current.type === RAW_HTML_TYPE) {
            return;
        }

        if (typeof current.type !== 'string') return;

        const tag = current.type.toLowerCase();
        const nextDepth = depth + 1;
        assertNestingLimit(nextDepth, tag);

        if (!isTagAllowedInParent(parentTag, tag)) {
            throw new RichValidationError(
                `<${tag}> is not allowed inside ${parentTag ? `<${parentTag}>` : 'root document'}.`,
                { tagPath: parentTag ? `${parentTag} > ${tag}` : tag },
            );
        }

        if (tag === 'tg-thinking' && !draft) {
            throw new RichValidationError(
                '<tg-thinking> is only allowed when draft: true is passed to render()/renderHtml().',
                { tagPath: 'tg-thinking' },
            );
        }

        const props = current.props ?? {};

        if (tag === 'a') {
            const href = (props.href ?? props.url) as string | undefined;
            const name = props.name as string | undefined;
            if (href !== undefined) {
                if (!isValidUrl(href, { allowFragment: true })) {
                    throw new RichValidationError(`Invalid or unsafe URL in <Link>: "${href}".`, {
                        tagPath: 'a',
                    });
                }
            } else if (!name || !String(name).trim()) {
                throw new RichValidationError('<a> / <Anchor> requires either href/url or name.', {
                    tagPath: 'a',
                });
            }
        }

        if (tag === 'tg-map') {
            const lat = Number(props.lat);
            const long = Number(props.long);
            if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
                throw new RichValidationError(
                    `Invalid <Map> latitude: ${props.lat} (must be -90..90).`,
                    {
                        tagPath: 'tg-map',
                    },
                );
            }
            if (!Number.isFinite(long) || long < -180 || long > 180) {
                throw new RichValidationError(
                    `Invalid <Map> longitude: ${props.long} (must be -180..180).`,
                    {
                        tagPath: 'tg-map',
                    },
                );
            }
            if (props.zoom !== undefined) {
                const zoom = Number(props.zoom);
                if (!Number.isFinite(zoom) || zoom < 1 || zoom > 20) {
                    throw new RichValidationError(
                        `Invalid <Map> zoom: ${props.zoom} (must be 1..20).`,
                        {
                            tagPath: 'tg-map',
                        },
                    );
                }
            }
        }

        if ('children' in props && props.children !== undefined) {
            walk(props.children as ResolvedNode, tag, nextDepth);
        }
        if (tag === 'table' && props.caption !== undefined) {
            walk(props.caption as ResolvedNode, 'caption', nextDepth + 1);
        }
        if (tag === 'details' && props.summary !== undefined) {
            walk(props.summary as ResolvedNode, 'summary', nextDepth + 1);
        }
    };

    walk(node, null, 0);
};
