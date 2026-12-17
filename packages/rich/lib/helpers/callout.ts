/**
 * @fileoverview `callout()` and `<Callout>` helpers for @teleframe/view/rich/helpers.
 * @module @teleframe/view/rich/helpers/callout
 */

import { Aside, Blockquote, Bold, Cite, type RichElement } from '../components/index.ts';
import type { RichChildren } from '../jsx-types.ts';

/** Options for `callout()` / `<Callout>` helper. */
export interface CalloutOptions {
    /** Optional leading icon or emoji prefix before `title` */
    icon?: string;
    /** Optional attribution footer rendered as `<Cite>` inside `<Aside>` */
    cite?: RichChildren;
    /** Render as a collapsible/standard `<Blockquote>` instead of `<Aside>` */
    variant?: 'aside' | 'quote' | 'expandable-quote';
}

/** Props for `<Callout>` JSX helper component. */
export interface CalloutProps extends CalloutOptions {
    /** Optional bold heading line inside the callout */
    title?: RichChildren;
    /** Callout body content */
    children?: RichChildren;
}

/**
 * Builds an `<Aside>` or `<Blockquote>` callout block with an optional bold title, icon, and `<Cite>`.
 *
 * @example
 * ```ts
 * callout('Warning', 'Rate limit approaching', { icon: '⚠️', cite: 'Gateway' })
 * ```
 */
export const callout = (
    title: RichChildren | undefined,
    children: RichChildren,
    options?: CalloutOptions,
): RichElement => {
    const parts: RichChildren[] = [];
    if (title !== undefined && title !== null && title !== '') {
        const heading = options?.icon ? `${options.icon} ` : '';
        parts.push(Bold([heading, title]), '\n');
    } else if (options?.icon) {
        parts.push(`${options.icon} `);
    }
    parts.push(children);

    if (options?.variant === 'quote' || options?.variant === 'expandable-quote') {
        return Blockquote({
            expandable: options.variant === 'expandable-quote',
            children: parts,
        });
    }

    if (options?.cite !== undefined) {
        parts.push(Cite(options.cite));
    }
    return Aside(parts);
};

/**
 * JSX component wrapper for `callout()`: `<Callout title="Note" icon="ℹ️">...</Callout>`.
 */
export function Callout(props: CalloutProps): RichElement {
    const { title, children, ...options } = props;
    return callout(title, children ?? '', options);
}
