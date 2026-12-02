/**
 * @fileoverview Shared component factory helpers for @teleframe/view/rich
 * @module @teleframe/view/rich/components/shared
 */

import type { TeleframeElement } from '@core';
import type { RichBaseTagProps, RichChildren } from '../jsx-types';

export interface RichTagComponent {
    (props: RichBaseTagProps): TeleframeElement;
    (children: RichChildren): TeleframeElement;
}

export const isPropsObject = <T extends object>(val: unknown, keys: (keyof T)[]): val is T => {
    if (typeof val !== 'object' || val === null || Array.isArray(val)) return false;
    if ('type' in val && 'props' in val) return false;
    return keys.some((k) => (k as string) in val);
};

export const createRichTag = (tagName: string): RichTagComponent => {
    function Component(props: RichBaseTagProps): TeleframeElement;
    function Component(children: RichChildren): TeleframeElement;
    function Component(propsOrChildren: RichBaseTagProps | RichChildren): TeleframeElement {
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
    return Component;
};
