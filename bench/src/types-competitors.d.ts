/**
 * @fileoverview Minimal ambient declarations for React competitor benchmarks (no @types/react installed)
 * @module bench/types-competitors
 */

declare module 'react' {
    export type ReactNode =
        string | number | boolean | null | undefined | ReactElement | ReadonlyArray<ReactNode>;

    export interface ReactElement {
        readonly type: unknown;
        readonly props: Record<string, unknown>;
        readonly key: string | number | null;
    }

    export const Fragment: unique symbol;

    export function createElement(
        type: string | typeof Fragment,
        props?: Record<string, unknown> | null,
        ...children: ReactNode[]
    ): ReactElement;
}

declare module 'react-dom/server' {
    import type { ReactNode } from 'react';

    export function renderToStaticMarkup(element: ReactNode): string;
}
