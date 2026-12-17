/**
 * @fileoverview Single-pass HTML serializer for Telegram Bot API messages (parse_mode: 'HTML')
 * @module @teleframe/view/native/render-html
 */

import { assertFiniteNumber, isThenable, TeleframeError, TelegramValidationError } from '@core';
import { RAW_HTML_TYPE } from './components/raw-html/index.ts';
import {
    escapeAttr,
    escapeHtml,
    filterTelegramAttributes,
    normalizeInteger,
    TELEGRAM_ALLOWED_TAGS,
} from './sanitizer/index.ts';
import type { NativeRenderable } from './tags/base.ts';
import { validateCaptionLength, validateMessageLength } from './validation/limits.ts';
import {
    checkNestingFlags,
    enterNestingFlags,
    getNestingPathBase,
    popNestingPath,
    pushNestingPath,
    resolveElementTag,
    restoreNestingPathBase,
} from './validation/rules.ts';

const MAX_DEPTH = 64;

const throwRecursionError = (depth: number): never => {
    throw new TeleframeError(
        `Maximum component resolution depth (${MAX_DEPTH}) exceeded. Check for recursive components or circular arrays.`,
        { scope: 'TeleFrame', code: 'RECURSION', depth, actual: depth, limit: MAX_DEPTH },
    );
};

const throwAsyncError = (): never => {
    throw new TelegramValidationError(
        'Async function components are not supported. Await async data before calling render().',
    );
};

/** Options controlling length validation during `renderToString()`. */
export interface RenderToStringOptions {
    /** Validate output length against Telegram Bot API limits */
    validate?: 'message' | 'caption' | false;
}

/**
 * Serializes a JSX/functional element tree into a Telegram-compliant HTML string in a single pass.
 *
 * Combines inline component evaluation, zero-allocation bitmask nesting validation, and fast-path
 * HTML escaping without intermediate tree cloning.
 */
export const renderToString = (node: NativeRenderable, options?: RenderToStringOptions): string => {
    const pathBase = getNestingPathBase();

    const serialize = (child: unknown, flags: number, depth: number): string => {
        if (depth > MAX_DEPTH) {
            throwRecursionError(depth);
        }

        if (child === null || child === undefined || typeof child === 'boolean') {
            return '';
        }

        if (typeof child === 'string') return escapeHtml(child);
        if (typeof child === 'number') return String(assertFiniteNumber(child));
        if (typeof child === 'bigint') return String(child);

        if (Array.isArray(child)) {
            let out = '';
            for (let i = 0; i < child.length; i++) {
                out += serialize(child[i], flags, depth + 1);
            }
            return out;
        }

        if (isThenable(child)) {
            throwAsyncError();
        }

        if (typeof child === 'object' && 'type' in (child as Record<string, unknown>)) {
            const el = child as { type: unknown; props?: Record<string, unknown> };

            if (typeof el.type === 'function') {
                const evaluated = (el.type as (p: unknown) => unknown)(el.props ?? {});
                if (isThenable(evaluated)) {
                    throwAsyncError();
                }
                return serialize(evaluated, flags, depth + 1);
            }

            if (el.type === RAW_HTML_TYPE) {
                pushNestingPath('unknown');
                checkNestingFlags('unknown', flags, pathBase);
                popNestingPath();
                return String(el.props?.html ?? '');
            }

            if (typeof el.type === 'string') {
                const tagName = el.type.toLowerCase();
                const props = el.props ?? {};
                const resolvedTag = resolveElementTag(tagName, props);

                pushNestingPath(resolvedTag);
                checkNestingFlags(resolvedTag, flags, pathBase);

                if (tagName === 'br') {
                    const count = normalizeInteger(props.count ?? props.lines, 1, 1, 100);
                    popNestingPath();
                    return (props.as === 'br' ? '<br>' : '\n').repeat(count);
                }

                const filteredAttrs = filterTelegramAttributes(tagName, props);
                let attrs = '';
                for (const key in filteredAttrs) {
                    const val = filteredAttrs[key];
                    if (val === true) attrs += ` ${key}`;
                    else if (typeof val === 'string') attrs += ` ${key}="${escapeAttr(val)}"`;
                }

                const nextFlags = enterNestingFlags(flags, resolvedTag);
                const inner = serialize(props.children, nextFlags, depth + 1);
                popNestingPath();

                if (tagName === 'span') {
                    return filteredAttrs.class === 'tg-spoiler'
                        ? `<span class="tg-spoiler">${inner}</span>`
                        : inner;
                }

                if (TELEGRAM_ALLOWED_TAGS.has(tagName)) {
                    return `<${tagName}${attrs}>${inner}</${tagName}>`;
                }

                return inner;
            }
        }

        return '';
    };

    let output: string;
    try {
        output = serialize(node, 0, 0);
    } finally {
        restoreNestingPathBase(pathBase);
    }

    if (options?.validate === 'message') {
        validateMessageLength(output, { isHtml: true });
    } else if (options?.validate === 'caption') {
        validateCaptionLength(output, { isHtml: true });
    }

    return output;
};

/** Alias for `renderToString()`. */
export const renderHTML: typeof renderToString = renderToString;
/** Alias for `renderToString()`. */
export const renderHtml: typeof renderToString = renderToString;
/** Alias for `renderToString()`. */
export const renderToHtml: typeof renderToString = renderToString;
