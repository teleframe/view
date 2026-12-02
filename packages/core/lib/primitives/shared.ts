/**
 * @fileoverview Shared helper utilities for core primitive components
 * @module @teleframe/view/core/primitives/shared
 */

import type { TeleframeElement } from '../tree';

export type PrimitiveChildren = unknown;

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
    return propKeys.some((k) => k in value);
};

export interface TagComponent {
    (props: { children?: PrimitiveChildren; key?: string | number | null }): TeleframeElement;
    (children: PrimitiveChildren): TeleframeElement;
}

export const createTagFactory = (tagName: string): TagComponent => {
    function Component(props: {
        children?: PrimitiveChildren;
        key?: string | number | null;
    }): TeleframeElement;
    function Component(children: PrimitiveChildren): TeleframeElement;
    function Component(propsOrChildren: unknown): TeleframeElement {
        if (isPropsObject(propsOrChildren, ['children', 'key'])) {
            const { children, key, ...rest } = propsOrChildren as Record<string, unknown>;
            return {
                type: tagName,
                props: { ...rest, children },
                ...(key !== undefined ? { key: key as string | number | null } : {}),
            };
        }
        return {
            type: tagName,
            props: { children: propsOrChildren },
        };
    }
    return Component;
};
