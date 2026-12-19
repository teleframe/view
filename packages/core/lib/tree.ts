/**
 * @fileoverview Element tree expansion, engine branding, and copy-on-write component resolution
 * @module @teleframe/view/core/tree
 */

import { TeleframeError, TelegramValidationError } from './errors.ts';

/** Internal symbol identifying trusted raw HTML elements. */
export const RAW_HTML_TYPE: unique symbol = Symbol.for('teleframe.raw_html');

/** Internal symbol attaching a canonical tag name to component functions (immune to minification). */
export const TELEFRAME_TAG_SYMBOL: unique symbol = Symbol.for('teleframe.tag');

/** Discriminator tagging which engine(s) can render a virtual element. */
export type TeleframeEngineKind = 'universal' | 'native' | 'rich';

/** Virtual element node produced by TeleFrame JSX runtimes and component builders. */
export interface TeleframeElement<
    P extends Record<string, unknown> = Record<string, unknown>,
    Engine extends TeleframeEngineKind = 'universal',
> {
    /** Optional React-compatible element marker */
    $$typeof?: symbol;
    /** Intrinsic tag name, raw HTML symbol, or component function */
    type: string | symbol | ((props: P) => unknown);
    /** Element properties and children */
    props: P;
    /** Optional reconciliation key */
    key?: string | number | null;
    /** Optional compile-time phantom brand identifying engine compatibility */
    readonly __teleframeEngine?: Engine;
}

/** Recursively resolved JSX node ready for compilation. */
export type ResolvedNode =
    string | number | bigint | boolean | null | undefined | TeleframeElement | ResolvedNode[];

/** Configuration options for `resolveTree()`. */
export interface ResolveTreeOptions {
    /** Extra JSX prop keys whose values should also be resolved (e.g. ['summary', 'caption']) */
    propKeys?: string[];
    /** Maximum recursion depth to guard against infinite component loops or circular arrays (default: 64) */
    maxDepth?: number;
}

const DEFAULT_MAX_DEPTH = 64;

/**
 * Returns `true` when `value` is a Promise/thenable object (async component output).
 */
export const isThenable = (value: unknown): value is PromiseLike<unknown> =>
    value !== null &&
    typeof value === 'object' &&
    typeof (value as { then?: unknown }).then === 'function';

/**
 * Validates that a numeric child node is finite (`NaN` / `Infinity` throw `TelegramValidationError`).
 */
export const assertFiniteNumber = (value: number): number => {
    if (!Number.isFinite(value)) {
        throw new TelegramValidationError(
            `Non-finite number (${String(value)}) cannot be rendered in message markup.`,
            { actual: String(value) },
        );
    }
    return value;
};

/**
 * Attaches `TELEFRAME_TAG_SYMBOL` to a component function and returns it,
 * preserving tag identity under identifier minification (`identifiers: true`).
 */
export const markTag = <T extends (...args: never[]) => unknown>(fn: T, tagName: string): T => {
    (fn as unknown as Record<symbol, unknown>)[TELEFRAME_TAG_SYMBOL] = tagName;
    return fn;
};

/**
 * Resolves the canonical tag string from a component function or intrinsic tag,
 * checking `TELEFRAME_TAG_SYMBOL` before falling back to `type.name`.
 */
export const getTaggedComponentName = (type: unknown): string | undefined => {
    if (typeof type === 'string') return type.toLowerCase();
    if (typeof type === 'function') {
        const tagged = (type as unknown as Record<symbol, unknown>)[TELEFRAME_TAG_SYMBOL];
        if (typeof tagged === 'string') return tagged.toLowerCase();
    }
    return undefined;
};

const resolveNode = (
    node: unknown,
    propKeys: string[] | undefined,
    maxDepth: number,
    depth: number,
): ResolvedNode => {
    if (depth > maxDepth) {
        throw new TeleframeError(
            `Maximum component resolution depth (${maxDepth}) exceeded. Check for recursive components or circular arrays.`,
            { scope: 'TeleFrame', code: 'RECURSION', depth, actual: depth, limit: maxDepth },
        );
    }

    if (
        node === null ||
        node === undefined ||
        typeof node === 'boolean' ||
        typeof node === 'string' ||
        typeof node === 'bigint'
    ) {
        return node;
    }

    if (typeof node === 'number') {
        return assertFiniteNumber(node);
    }

    if (Array.isArray(node)) {
        const len = node.length;
        let nextArr: ResolvedNode[] | null = null;
        for (let i = 0; i < len; i++) {
            const orig = node[i];
            const res = resolveNode(orig, propKeys, maxDepth, depth + 1);
            if (nextArr !== null) {
                nextArr[i] = res;
            } else if (res !== orig) {
                nextArr = node.slice(0, i) as ResolvedNode[];
                nextArr.length = len;
                nextArr[i] = res;
            }
        }
        return nextArr ?? node;
    }

    if (isThenable(node)) {
        throw new TelegramValidationError(
            'Async function components are not supported. Await async data before calling render().',
        );
    }

    if (typeof node === 'object' && 'type' in (node as Record<string, unknown>)) {
        const element = node as TeleframeElement;

        if (typeof element.type === 'function') {
            const evaluated = element.type(element.props ?? {});
            if (isThenable(evaluated)) {
                throw new TelegramValidationError(
                    'Async function components are not supported. Await async data before calling render().',
                );
            }
            return resolveNode(evaluated, propKeys, maxDepth, depth + 1);
        }

        if (element.type === RAW_HTML_TYPE) {
            return element;
        }

        const props = element.props;
        if (props) {
            let nextProps: Record<string, unknown> | null = null;

            if ('children' in props && props.children !== undefined) {
                const origChildren = props.children;
                const resolvedChildren = resolveNode(origChildren, propKeys, maxDepth, depth + 1);
                if (resolvedChildren !== origChildren) {
                    nextProps = { ...props, children: resolvedChildren };
                }
            }

            if (propKeys) {
                for (let i = 0; i < propKeys.length; i++) {
                    const key = propKeys[i]!;
                    if (key in props && props[key] !== undefined) {
                        const origVal = props[key];
                        const resolvedVal = resolveNode(origVal, propKeys, maxDepth, depth + 1);
                        if (resolvedVal !== origVal) {
                            if (nextProps === null) nextProps = { ...props };
                            nextProps[key] = resolvedVal;
                        }
                    }
                }
            }

            if (nextProps !== null) {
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
 * Recursively resolves function components across the JSX tree once using copy-on-write
 * so static subtrees allocate zero extra arrays or element objects.
 */
export const resolveTree = (node: unknown, options?: ResolveTreeOptions): ResolvedNode => {
    const maxDepth = options?.maxDepth ?? DEFAULT_MAX_DEPTH;
    return resolveNode(node, options?.propKeys, maxDepth, 0);
};
