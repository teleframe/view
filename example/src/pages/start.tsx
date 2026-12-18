/**
 * @fileoverview Start / Home page demonstrating basic markup, user mentions, and blockquotes
 * @module example/src/pages/start
 */

import { Blockquote, Bold, Br, Code, Link, User, renderToString } from '@teleframe/view/native';
import type { StartPageProps } from './types';

/**
 * Start / Welcome page component.
 * Introduces the user to the bot and demonstrates inline user mentions,
 * forum topic support, and in-place screen navigation.
 */
export const StartPage = ({
    userId = 123456789,
    firstName = 'Explorer',
    isForum = false,
}: Partial<StartPageProps> = {}) => {
    return (
        <>
            {/* Header title */}
            <Bold>🚀 Welcome to @teleframe/view!</Bold>
            <Br count={2} />
            {/* Personalized greeting & creator links */}
            Hello, <User id={userId}>{firstName}</User>!
            <Br />
            Author &amp; Maintainer: <Link href="https://github.com/naylour">Naylour</Link>{' '}
            (Telegram: <Link href="https://t.me/naylour">@naylour</Link>).
            <Br count={2} />
            {/* Core philosophy quote */}
            <Blockquote expandable>
                <Bold>💡 Concept: «A Message is a Page»</Bold>
                <Br />
                <Code>@teleframe/view</Code> brings declarative JSX/TSX and zero-JSX builders
                directly to the Telegram Bot API with zero runtime dependencies. One universal JSX
                runtime compiles both <Bold>Native</Bold> messages (HTML &amp;{' '}
                <Code>MessageEntity[]</Code>) and <Bold>Rich Messages</Bold> (tables, collapsible
                details, LaTeX math, maps, buttons, and streaming <Code>&lt;Thinking&gt;</Code>{' '}
                drafts) with automatic escaping and pre-flight validation.
            </Blockquote>
            <Br count={2} />
            {/* Forum Topics Notice if in a forum supergroup */}
            {isForum ? (
                <>
                    <Blockquote>
                        <Bold>🧵 Forum Supergroup Active</Bold>
                        <Br />
                        This chat uses Telegram Topics. The bot automatically manages and publishes
                        screens in dedicated threads: <Code>Native Components</Code>,{' '}
                        <Code>Rich Text</Code>, <Code>Interactive Widgets</Code>, and{' '}
                        <Code>Telegraph Articles</Code>.
                    </Blockquote>
                    <Br count={2} />
                </>
            ) : null}
            {/* Technology stack & navigation prompt */}
            Stack: <Link href="https://bun.sh">Bun</Link> +{' '}
            <Link href="https://grammy.dev">grammY</Link> + <Code>Native &amp; Rich JSX</Code> +{' '}
            <Code>Helpers &amp; Chunking</Code>.
            <Br />
            Select a screen below to explore interactive Native or Rich demos:
        </>
    );
};

/**
 * Serializes the StartPage component into Telegram Bot API compliant HTML string.
 */
export const renderStartPage = (props?: Partial<StartPageProps>): string => {
    return renderToString(<StartPage {...props} />);
};

export default StartPage;
