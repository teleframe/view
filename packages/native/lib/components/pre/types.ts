/**
 * @fileoverview Type definitions for Pre component
 * @module @teleframe/view/native/components/pre/types
 */

import type { NativeChildren } from '../../tags/base.ts';
import type { Language } from '../../tags/languages.ts';

/**
 * Properties for `<Pre>` preformatted block component.
 */
export interface NativePreProps {
    /** Optional programming language identifier for syntax highlighting */
    language?: Language;
    /** Content (text or nested <code>) */
    children?: NativeChildren;
    /** Optional JSX reconciliation key */
    key?: string | number | null;
}
