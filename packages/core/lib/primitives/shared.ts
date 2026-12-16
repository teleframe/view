/**
 * @fileoverview Shared helper utilities for core primitive components
 * @module @teleframe/view/core/primitives/shared
 */

import { TELEFRAME_TAG_SYMBOL, type TeleframeElement } from '../tree.ts';

/** Any valid child node accepted by TeleFrame primitive components. */
export type PrimitiveChildren = unknown;

/** Type guard distinguishing a component props object from a child node or JSX element. */
export const isPropsObject = (
    value: unknown,
    propKeys: string[],
): value is Record<string, unknown> => {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
        return false;
    }
    if ('type' in value && 'props' in value) {
        return false;
    }
    for (let i = 0; i < propKeys.length; i++) {
        if (propKeys[i]! in value) return true;
    }
    return Object.getPrototypeOf(value) === Object.prototype && Object.keys(value).length === 0;
};

/** Dual JSX/functional component signature for basic formatting tags. */
export interface TagComponent {
    /** JSX call signature accepting a props object */
    (props: { children?: PrimitiveChildren; key?: string | number | null }): TeleframeElement;
    /** Functional call signature accepting child nodes directly */
    (children: PrimitiveChildren): TeleframeElement;
}

/** Creates a dual JSX/functional component builder for a given HTML tag name. */
export const createTagFactory = (tagName: string): TagComponent => {
    function Component(props: {
        children?: PrimitiveChildren;
        key?: string | number | null;
    }): TeleframeElement;
    function Component(children: PrimitiveChildren): TeleframeElement;
    function Component(propsOrChildren: unknown): TeleframeElement {
        if (isPropsObject(propsOrChildren, ['children', 'key'])) {
            const { children, key } = propsOrChildren as {
                children?: PrimitiveChildren;
                key?: string | number | null;
            };
            return {
                type: tagName,
                props: { children },
                ...(key !== undefined ? { key } : {}),
            };
        }
        return {
            type: tagName,
            props: { children: propsOrChildren },
        };
    }
    (Component as unknown as Record<symbol, unknown>)[TELEFRAME_TAG_SYMBOL] = tagName;
    return Component;
};
