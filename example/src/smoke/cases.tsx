/**
 * @fileoverview Smoke test case definitions
 * @module example/smoke/cases
 */

import {
    Blockquote,
    Bold,
    Br,
    Code,
    CodeBlock,
    Italic,
    Link,
    RawHtml,
    Spoiler,
    Strike,
    Time,
    Underline,
    User,
    blockquote,
    bold,
    code,
    italic,
    link,
    spoiler,
    underline,
} from '@teleframe/view/native';
import { TARGET_CHAT_ID } from './runner';

export const createAnnouncement = () => (
    <>
        <Bold>🧪 Teleframe View — Production Smoke Test Suite</Bold>
        <br />
        <i>Running live verification of Bot API HTML &amp; Entities pipeline...</i>
    </>
);

export const createTypographyCascade = () => (
    <Blockquote>
        <Bold>
            <Italic>
                <Underline>
                    <Strike>
                        <Spoiler>All 5 Nested Typography Styles</Spoiler>
                    </Strike>
                </Underline>
            </Italic>
        </Bold>
    </Blockquote>
);

export const createExpandableDocs = () => (
    <Blockquote expandable>
        <Bold>📦 Expandable Documentation Block</Bold>
        <br />
        Here is preformatted inline code: <Code>bun add @teleframe/view/native</Code>
        <br />
        And an official link:{' '}
        <Link href="https://github.com/teleframe/view">GitHub Repository</Link>
        <Br />
        {'────────────────────────'}
        <Br />✓ Zero-dependency runtime
        <Br />✓ Bot API 9.0 compatible
    </Blockquote>
);

export const createCodeBlockDemo = () => (
    <>
        <Bold>💻 Codeblock Component:</Bold>
        <br />
        <CodeBlock language="typescript">
            {`interface UserProfile {
    id: number;
    username: string;
    isPremium: boolean;
}`}
        </CodeBlock>
    </>
);

export const createEscapingDemo = () => (
    <>
        <Bold>🛡️ Special Characters &amp; Escaping Edge Cases:</Bold>
        <br />
        Characters: &lt;script&gt; &amp; "quotes" &amp; 'single'
        <br />
        Query string URL:{' '}
        <Link href="https://example.com/search?q=telegram&amp;category=bots&amp;sort=asc">
            Safe URL with ampersands
        </Link>
        <br />
        Raw literal entity strings: &amp;#38; and &amp;#x26; (should stay uninterpreted text)
    </>
);

export const createBotApi9TimeDemo = () => (
    <>
        <Bold>🕒 Bot API 9.0 Date/Time &amp; User Mention:</Bold>
        <br />
        Relative time:{' '}
        <Time unix={1718000000} format="r">
            in the future
        </Time>
        <br />
        Full date:{' '}
        <Time unix={1718000000} format="D">
            June 10, 2024
        </Time>
        <br />
        Mention by User ID: <User id={TARGET_CHAT_ID}>Шахриёр (You)</User>
    </>
);

export const createRawHtmlDemo = () => (
    <>
        <Bold>🔌 RawHtml Component:</Bold>
        <br />
        <RawHtml html="<b><i>Trusted Raw HTML Block</i></b> with <code>pre-escaped &amp; safe content</code>" />
    </>
);

export const createEntitiesPipelineDemo = () => (
    <>
        <Bold>🎯 MessageEntity Direct Compilation Mode</Bold>
        <br />
        <Italic>Sent without parse_mode via Telegram entities array!</Italic>
        <br />
        <Underline>Underlined</Underline> and <Strike>Strikethrough</Strike> and{' '}
        <Spoiler>Spoiler</Spoiler>
        <br />
        Link to author: <Link href="https://github.com/naylour">naylour</Link>
        <br />
        User Mention: <User id={TARGET_CHAT_ID}>Шахриёр</User>
        <br />
        <CodeBlock language="json">
            {`{
  "engine": "@teleframe/view/native",
  "entities": true
}`}
        </CodeBlock>
    </>
);

export const createSurrogateEmojiDemo = () => (
    <>
        <Bold>💎 Emoji UTF-16 Offset Test:</Bold>
        <br />
        🌍 <Bold>World</Bold> 🚀 <Italic>Rocket</Italic> ✨ <Underline>Sparkles</Underline> 🔥{' '}
        <Spoiler>Fire</Spoiler>
        <br />
        <Blockquote>
            👨‍👩‍👧‍👦 Complex ZWJ emoji sequence followed by <Bold>Bold Text inside Blockquote</Bold>!
        </Blockquote>
    </>
);

export const createFunctionalBuilderDemo = () => [
    bold([
        '⚡ Functional Zero-JSX Builder: ',
        italic('Clean functions without JSX pragma!'),
        '\n',
        underline('Underlined via helper'),
        ' | ',
        spoiler('Spoiler via helper'),
        '\n',
        link('https://github.com/teleframe/view', 'Documentation Link'),
    ]),
    '\n\n',
    blockquote(['Quotation built via ', code('blockquote()'), ' helper!']),
];

export const createSummaryReport = (successCount: number, totalCount: number) => {
    const ratio = totalCount > 0 ? Math.min(1, Math.max(0, successCount / totalCount)) : 0;
    const filled = Math.round(ratio * 12);
    const bar = `[${'█'.repeat(filled)}${'░'.repeat(12 - filled)}] ${Math.round(ratio * 100)}%`;

    return (
        <>
            <Bold>📋 Smoke Test Results:</Bold>
            <br />
            {bar}
            <br />
            Passed:{' '}
            <Bold>
                {successCount} / {totalCount}
            </Bold>{' '}
            tests!
            <br />
            Status:{' '}
            <Bold>
                {successCount === totalCount ? '✅ ALL CHECKS PASSED' : '⚠️ SOME CHECKS FAILED'}
            </Bold>
        </>
    );
};
