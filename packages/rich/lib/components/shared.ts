/**
 * @fileoverview Shared component factory helpers for @teleframe/view/rich
 * @module @teleframe/view/rich/components/shared
 */

import { TELEFRAME_TAG_SYMBOL, type TeleframeElement } from '@core';
import type { RichBaseTagProps, RichChildren } from '../jsx-types.ts';

/** Virtual element produced by Rich-only components, compatible with both Rich and universal JSX runtimes while rejected by Native renderers. */
export type RichElement<P extends Record<string, unknown> = Record<string, unknown>> =
    TeleframeElement<P, 'universal'> & {
        /** Compile-time phantom marker rejected by `@teleframe/view/native` renderers */
        readonly __teleframeRichBrand?: 'rich';
    };

/** Dual JSX/functional component signature for Rich Message tags. */
export interface RichTagComponent {
    /** JSX call signature accepting a props object */
    (props: RichBaseTagProps): RichElement;
    /** Functional call signature accepting child nodes directly */
    (children: RichChildren): RichElement;
}

/** Type guard distinguishing a component props object from a child node or JSX element. */
export const isPropsObject = <T extends object>(val: unknown, keys: (keyof T)[]): val is T => {
    if (typeof val !== 'object' || val === null || Array.isArray(val)) return false;
    if ('type' in val && 'props' in val) return false;
    if (Object.getPrototypeOf(val) === Object.prototype && Object.keys(val).length === 0) {
        return true;
    }
    return keys.some((k) => (k as string) in val);
};

/** Creates a dual JSX/functional component builder for a Rich Message tag name. */
export const createRichTag = (tagName: string): RichTagComponent => {
    function Component(props: RichBaseTagProps): RichElement;
    function Component(children: RichChildren): RichElement;
    function Component(propsOrChildren: RichBaseTagProps | RichChildren): RichElement {
        if (isPropsObject<RichBaseTagProps>(propsOrChildren, ['children', 'key'])) {
            const { children, key, ...rest } = propsOrChildren;
            return {
                type: tagName,
                props: { ...rest, children },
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
