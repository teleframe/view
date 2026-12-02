/**
 * @fileoverview Types for explicit unsafe RawHtml escape hatch
 * @module @teleframe/view/native/components/raw-html/types
 */

/**
 * Properties for `<RawHtml>` explicit raw HTML escape hatch.
 */
export interface NativeRawHtmlProps {
    /**
     * Raw unescaped HTML string.
     * WARNING: This content bypasses automatic sanitization.
     */
    html: string;
}
