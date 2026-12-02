/**
 * @fileoverview Element tree expansion and one-time component resolution
 * @module @teleframe/view/core/tree
 */

import { TeleframeError } from './errors';

/** Internal symbol identifying trusted raw HTML elements. */
export const RAW_HTML_TYPE: unique symbol = Symbol.for('teleframe.raw_html');

/** Virtual element node produced by TeleFrame JSX runtimes and component builders. */
export interface TeleframeElement<P extends Record<string, unknown> = Record<string, unknown>> {
    /** Optional React-compatible element marker */
    $$typeof?: symbol;
    /** Intrinsic tag name, raw HTML symbol, or component function */
    type: string | symbol | ((props: P) => unknown);
    /** Element properties and children */
    props: P;
    /** Optional reconciliation key */
    key?: string | number | null;
}

/** Recursively resolved JSX node ready for compilation. */
export type ResolvedNode =
    string | number | boolean | null | undefined | TeleframeElement | ResolvedNode[];

/** Configuration options for `resolveTree()`. */
export interface ResolveTreeOptions {
    /** Extra JSX prop keys whose values should also be resolved (e.g. ['summary', 'caption']) */
    propKeys?: string[];
    /** Maximum recursion depth to guard against infinite component loops (default: 64) */
    maxDepth?: number;
}

const DEFAULT_MAX_DEPTH = 64;

const resolveNode = (
    node: unknown,
    propKeys: string[] | undefined,
    maxDepth: number,
    depth: number,
): ResolvedNode => {
    if (depth > maxDepth) {
        throw new TeleframeError(
            `Maximum component resolution depth (${maxDepth}) exceeded. Check for recursive components.`,
            { scope: 'TeleFrame', code: 'RECURSION', depth, actual: depth, limit: maxDepth },
        );
    }

    if (
        node === null ||
        node === undefined ||
        typeof node === 'boolean' ||
        typeof node === 'string' ||
        typeof node === 'number'
    ) {
        return node;
    }

    if (Array.isArray(node)) {
        return node.map((child) => resolveNode(child, propKeys, maxDepth, depth));
    }

    if (typeof node === 'object' && 'type' in (node as Record<string, unknown>)) {
        const element = node as TeleframeElement;

        if (typeof element.type === 'function') {
            const evaluated = element.type(element.props ?? {});
            return resolveNode(evaluated, propKeys, maxDepth, depth + 1);
        }

        if (element.type === RAW_HTML_TYPE) {
            return element;
        }

        if (element.props) {
            const nextProps: Record<string, unknown> = { ...element.props };
            let changed = false;

            if ('children' in element.props) {
                nextProps.children = resolveNode(
                    element.props.children,
                    propKeys,
                    maxDepth,
                    depth + 1,
                );
                changed = true;
            }

            if (propKeys) {
                for (const key of propKeys) {
                    if (key in element.props && element.props[key] !== undefined) {
                        nextProps[key] = resolveNode(
                            element.props[key],
                            propKeys,
                            maxDepth,
                            depth + 1,
                        );
                        changed = true;
                    }
                }
            }

            if (changed) {
                return {
                    ...element,
                    props: nextProps,
                };
            }
        }

        return element;
    }

    return node as ResolvedNode;
};

/**
 * Recursively resolves function components and render callbacks across the JSX tree once.
 */
export const resolveTree = (node: unknown, options?: ResolveTreeOptions): ResolvedNode => {
    const maxDepth = options?.maxDepth ?? DEFAULT_MAX_DEPTH;
    return resolveNode(node, options?.propKeys, maxDepth, 0);
};
