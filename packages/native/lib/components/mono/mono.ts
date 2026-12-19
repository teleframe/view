/**
 * @fileoverview Inline monospace formatting component and function for Telegram messages
 * @module @teleframe/view/native/components/mono/mono
 */

import { markTag } from '@core';
import type { CodeChildren, TelegramNativeElement } from '../../tags/base.ts';
import type { NativeMonoProps } from './types.ts';

/**
 * Idiomatic inline monospace alias for `<code>`.
 * Supports both JSX usage `<Mono>text</Mono>` and functional usage `Mono('text')`.
 */
export function Mono(props: NativeMonoProps): TelegramNativeElement;
/** Inline monospace component accepting plain text children directly. */
export function Mono(children: CodeChildren): TelegramNativeElement;
export function Mono(propsOrChildren: NativeMonoProps | CodeChildren): TelegramNativeElement {
    if (
        propsOrChildren &&
        typeof propsOrChildren === 'object' &&
        !Array.isArray(propsOrChildren) &&
        'children' in propsOrChildren
    ) {
        return {
            type: 'code',
            props: { children: (propsOrChildren as NativeMonoProps).children },
        };
    }
    return {
        type: 'code',
        props: { children: propsOrChildren as CodeChildren },
    };
}
markTag(Mono, 'code');

/**
 * Functional helper for monospace text without JSX: `mono('token')`.
 */
export const mono = (children: CodeChildren): TelegramNativeElement => Mono(children);
markTag(mono, 'code');

/** Alias for `<Mono>`. */
export const Monospace: typeof Mono = Mono;
/** Functional alias for `mono`. */
export const monospace: typeof mono = mono;

export default Mono;
