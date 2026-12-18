/**
 * @fileoverview Nested benchmark scenario trees (static cached & dynamic per-request JSX)
 * @module example/benchmark/scenarios-nested
 */

import {
    Blockquote,
    Bold,
    Br,
    Code,
    CodeBlock,
    Italic,
    Link,
    Pre,
    Strike,
    Time,
    Underline,
    User,
    render,
    renderToString,
} from '@teleframe/view/native';
import { measureScenario } from './runner';

const buildRealWorldTree = (region: string, pct: number) => (
    <>
        <Bold>🚀 Production Cluster Status</Bold>
        <br />
        Cluster: <Link href="https://example.com/cluster">{region}</Link>
        <Blockquote expandable>
            <Bold>Service Checks:</Bold>
            <Br />✓ API Gateway: <Code>active</Code>
            <Br />✓ Auth Service: <Code>active</Code>
            <Br />✓ Database Cluster: <Code>synced</Code>
            <Br />
            {'──────────────────────'}
            <Br />
            <CodeBlock language="typescript">{`const clusterHealth = await cluster.getHealth();`}</CodeBlock>
        </Blockquote>
        <Time unix={1718000000} format="wdt">
            Monday, June 10, 2024
        </Time>
        <br />
        <User id={123456789}>Alex (Lead SRE)</User>
        <br />
        {`[███████████░] ${pct}%`}
    </>
);

export const realWorldTree = buildRealWorldTree('EU-Central-1', 95);

export function runNestedScenarios(): void {
    console.log('\n📂 2. NESTED MESSAGES (Deep Chains & Cascades):');
    console.log(
        '----------------------------------------------------------------------------------------------------',
    );

    const depths = [1, 2, 4, 8, 16, 24, 32];
    for (const d of depths) {
        let tree: unknown = 'Leaf Nested Text';
        for (let level = 0; level < d; level++) {
            const Tag =
                level % 4 === 0
                    ? Bold
                    : level % 4 === 1
                      ? Italic
                      : level % 4 === 2
                        ? Underline
                        : Strike;
            tree = Tag(tree as string);
        }
        measureScenario(
            'Nested Chains',
            `2.1 Depth Chain ${d.toString().padStart(2)} levels`,
            'HTML',
            3000,
            5,
            () => renderToString(tree as never),
        );
        measureScenario(
            'Nested Chains',
            `2.1 Depth Chain ${d.toString().padStart(2)} levels`,
            'ENTITIES',
            3000,
            5,
            () => render(tree as never),
        );
    }

    let tick = 0;
    measureScenario(
        'Nested Messages',
        '2.2 Compound Dashboard (static cached)',
        'HTML',
        5000,
        5,
        () => renderToString(realWorldTree),
    );
    measureScenario(
        'Nested Messages',
        '2.2 Compound Dashboard (static cached)',
        'ENTITIES',
        5000,
        5,
        () => render(realWorldTree),
    );
    measureScenario(
        'Nested Messages',
        '2.2 Compound Dashboard (dynamic JSX)',
        'HTML',
        5000,
        5,
        () => {
            tick += 1;
            return renderToString(buildRealWorldTree('EU-Central-1', 90 + (tick % 10)));
        },
    );
    measureScenario(
        'Nested Messages',
        '2.2 Compound Dashboard (dynamic JSX)',
        'ENTITIES',
        5000,
        5,
        () => {
            tick += 1;
            return render(buildRealWorldTree('EU-Central-1', 90 + (tick % 10)));
        },
    );

    const identicalSpanTree = (
        <>
            <Blockquote>
                <Code>const identicalSpan = true;</Code>
            </Blockquote>
            <Blockquote>
                <Pre language="json">{`{ "nested": true }`}</Pre>
            </Blockquote>
            <Blockquote>
                <Time unix={1718000000} format="r">
                    in 2 days
                </Time>
            </Blockquote>
            <Blockquote>
                <User id={123456789}>Alex</User>
            </Blockquote>
            <Link href="https://example.com">
                <Bold>Bold Link</Bold>
            </Link>
        </>
    );
    measureScenario(
        'Nested Messages',
        '2.3 Identical Span Boundaries (5 pairs)',
        'HTML',
        5000,
        5,
        () => renderToString(identicalSpanTree),
    );
    measureScenario(
        'Nested Messages',
        '2.3 Identical Span Boundaries (5 pairs)',
        'ENTITIES',
        5000,
        5,
        () => render(identicalSpanTree),
    );
}
