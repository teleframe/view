/**
 * @fileoverview Zero-allocation bitmask Telegram Bot API tag nesting validation algorithm
 * @module @teleframe/view/native/validation/nesting
 */

import { assertFiniteNumber, isThenable, TeleframeError, TelegramValidationError } from '@core';
import {
    checkNestingFlags,
    enterNestingFlags,
    getNestingPathBase,
    type NestingContext,
    nestingContextToFlags,
    popNestingPath,
    pushNestingPath,
    resolveElementTag,
    restoreNestingPathBase,
} from './rules.ts';

export {
    type NestingContext,
    resolveTagIdentifier,
    RICH_ONLY_TAGS,
    TelegramNestingError,
} from './rules.ts';

const DEFAULT_MAX_DEPTH = 64;

const validateNode = (
    node: unknown,
    flags: number,
    depth: number,
    pathBase: number,
    pathPrefix: readonly string[] | undefined,
): void => {
    if (depth > DEFAULT_MAX_DEPTH) {
        throw new TeleframeError(
            `Maximum component resolution depth (${DEFAULT_MAX_DEPTH}) exceeded. Check for recursive components or circular arrays.`,
            {
                scope: 'TeleFrame',
                code: 'RECURSION',
                depth,
                actual: depth,
                limit: DEFAULT_MAX_DEPTH,
            },
        );
    }

    if (
        node === null ||
        node === undefined ||
        typeof node === 'boolean' ||
        typeof node === 'string' ||
        typeof node === 'bigint'
    ) {
        return;
    }

    if (typeof node === 'number') {
        assertFiniteNumber(node);
        return;
    }

    if (Array.isArray(node)) {
        for (let i = 0; i < node.length; i++) {
            validateNode(node[i], flags, depth + 1, pathBase, pathPrefix);
        }
        return;
    }

    if (isThenable(node)) {
        throw new TelegramValidationError(
            'Async function components are not supported. Await async data before calling render().',
        );
    }

    if (typeof node === 'object' && 'type' in node) {
        const element = node as { type: unknown; props?: Record<string, unknown> };
        const resolvedTag = resolveElementTag(element.type, element.props);

        pushNestingPath(resolvedTag);
        checkNestingFlags(resolvedTag, flags, pathBase, pathPrefix);

        if (element.props?.children !== undefined) {
            const nextFlags = enterNestingFlags(flags, resolvedTag);
            validateNode(element.props.children, nextFlags, depth + 1, pathBase, pathPrefix);
        }
        popNestingPath();
    }
};

/**
 * Validates that an element tree obeys Telegram Bot API tag nesting constraints
 * using a numeric bitmask with zero heap allocations on valid trees.
 *
 * @param node - Root JSX element or child node to inspect
 * @param context - Optional legacy traversal state tracking active ancestor tags
 * @throws {TelegramNestingError} if an invalid parent-child tag combination or Rich-only tag is encountered
 */
export const validateNesting = (node: unknown, context?: NestingContext): void => {
    const flags = nestingContextToFlags(context);
    const pathPrefix = context && context.path.length > 0 ? context.path : undefined;
    const base = getNestingPathBase();
    try {
        validateNode(node, flags, 0, base, pathPrefix);
    } finally {
        restoreNestingPathBase(base);
    }
};
