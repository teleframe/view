/**
 * @fileoverview Type definitions for CodeBlock component
 * @module @teleframe/view/native/components/codeblock/types
 */

import type { NativeChildren } from '../../tags/base.ts';
import type { Language } from '../../tags/languages.ts';

/**
 * Properties for `<CodeBlock>` and `<Codeblock>` multi-line code block components.
 */
export interface NativeCodeblockProps {
    /** Programming language for syntax highlighting */
    language?: Language;
    /** Content (text or nested <code>) */
    children?: NativeChildren;
    /** Optional JSX reconciliation key */
    key?: string | number | null;
}
