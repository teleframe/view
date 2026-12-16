/**
 * @fileoverview Zero-allocation UTF-8 byte length calculation
 * @module @teleframe/view/core/utf8
 */

/**
 * Computes the exact UTF-8 byte length of a string without allocating a `Uint8Array`.
 * Matches `new TextEncoder().encode(str).length` for all code points including surrogate pairs
 * and lone surrogates (encoded as U+FFFD replacement character, 3 bytes).
 */
export const utf8ByteLength = (str: string): number => {
    let bytes = 0;
    const len = str.length;
    for (let i = 0; i < len; i++) {
        const code = str.charCodeAt(i);
        if (code < 0x80) {
            bytes += 1;
        } else if (code < 0x800) {
            bytes += 2;
        } else if (code >= 0xd800 && code <= 0xdbff) {
            if (i + 1 < len) {
                const next = str.charCodeAt(i + 1);
                if (next >= 0xdc00 && next <= 0xdfff) {
                    bytes += 4;
                    i += 1;
                    continue;
                }
            }
            // Lone high surrogate -> U+FFFD (3 bytes in UTF-8)
            bytes += 3;
        } else {
            // Normal BMP char or lone low surrogate -> 3 bytes
            bytes += 3;
        }
    }
    return bytes;
};
