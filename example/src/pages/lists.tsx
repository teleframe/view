/**
 * @fileoverview Lists and collection mapping showcase page
 * @module examples/native/src/pages/lists
 */

import { Bold, Br, Italic, renderToString } from '@teleframe/view/native';

/**
 * Lists demonstration component.
 * Demonstrates unordered bullet/dash lists, ordered numeric lists with styles,
 * Roman numerals, and collection mapping using `.map()`.
 */
export const ListsPage = () => {
    // Sample primitive collection for bullet list demonstration
    const fruits: readonly string[] = ['Green Apple 🍏', 'Cavendish Banana 🍌', 'Sweet Mango 🥭'];

    // Sample complex objects for numbered sequential workflow
    const steps = [
        { title: 'Define UI structure in declarative TSX', duration: '1 min' },
        { title: 'Compile bundle and emit declaration files', duration: '1.3 sec' },
        { title: 'Deliver sanitized HTML to Telegram API', duration: 'Instant' },
    ];

    // Inline tags for custom separator demonstration
    const tags: readonly string[] = ['telegram', 'markup', 'typescript', 'bun'];

    // Empty array demonstrating fallback rendering
    const emptyCart: readonly string[] = [];

    return (
        <>
            {/* Title & Subtitle */}
            <Bold>📋 Lists &amp; Collection Mapping</Bold>
            <Br />
            <Italic>Declarative list formatting with manual line breaks</Italic>
            <Br />
            {'──────────────────────────'}
            <Br />
            {/* 1. Unordered Dash List */}
            <Bold>1. Unordered List with Dash Bullet:</Bold>
            <Br />- Primary infrastructure feature
            <Br />- Secondary optimization item
            <Br />⭐ Special highlighted item with custom marker
            <Br count={2} />
            {/* 2. Ordered Numbered List with Parenthesis */}
            <Bold>2. Ordered Numbered List:</Bold>
            <Br />
            1) Project initialization
            <Br />
            2) Component composition
            <Br />
            3) Production deployment
            <Br count={2} />
            {/* 3. Ordered List with Roman Numerals */}
            <Bold>3. Roman Numerals:</Bold>
            <Br />
            I. Architecture &amp; Data Modeling
            <Br />
            II. HTML Tree Serialization
            <Br />
            {'──────────────────────────'}
            <Br />
            {/* 4. Collection Mapping: Unordered List */}
            <Bold>4. Collection Mapping (bullet list):</Bold>
            {fruits.map((fruit) => (
                <>
                    <Br />• {fruit}
                </>
            ))}
            <Br count={2} />
            {/* 5. Collection Mapping: Ordered List */}
            <Bold>5. Collection Mapping (numbered list):</Bold>
            {steps.map((step, i) => (
                <>
                    <Br />
                    {i + 1}. <Bold>{step.title}</Bold> — <Italic>{step.duration}</Italic>
                </>
            ))}
            <Br count={2} />
            {/* 6. Inline Delimiter Collection */}
            <Bold>6. Inline Hashtags:</Bold>
            <Br />
            {tags.map((tag, i) => (
                <>
                    {i > 0 ? ' • ' : null}#{tag}
                </>
            ))}
            <Br count={2} />
            {/* 7. Empty Collection with Fallback */}
            <Bold>7. Empty State Fallback Handling:</Bold>
            <Br />
            {emptyCart.length > 0 ? (
                emptyCart.map((item) => <>{item}</>)
            ) : (
                <Italic>⚠️ Your cart is currently empty</Italic>
            )}
            <Br count={2} />
            {/* 8. Nested Indentation */}
            <Bold>8. Nested Indentation:</Bold>
            <Br />• Root category A
            <Br />
            {'  '}• Sub-item A.1 with child hierarchy
            <Br />
            {'    '}• Deeply nested leaf node A.1.a
            <Br />• Multiline entry with manual indentation:
            <Br />
            {'  '}Subsequent lines preserve clean margin alignment
        </>
    );
};

/**
 * Serializes ListsPage into Telegram Bot API compliant HTML string.
 *
 * @returns {string} Sanitized HTML string ready for parse_mode: 'HTML'
 */
export const renderListsPage = (): string => {
    return renderToString(<ListsPage />);
};

export default ListsPage;
