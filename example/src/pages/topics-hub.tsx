/**
 * @fileoverview Topic hub welcome screen component
 * @module examples/src/pages/topics-hub
 */

import { Blockquote, Bold, Br, Code, Italic, Link, renderToString } from '@teleframe/view/native';
import type { TopicHubPageProps } from './types';

/**
 * Renders introductory banner and command navigation for a forum topic
 */
export const TopicHubPage = ({
    category = 'native',
    topicName = 'General',
    description = 'Topic overview',
}: Partial<TopicHubPageProps> = {}) => {
    return (
        <>
            {/* Topic Title */}
            <Bold>{topicName}</Bold>
            <Br count={2} />

            {/* Description */}
            <Blockquote>{description}</Blockquote>
            <Br count={2} />

            {/* Topic Specific Guidance */}
            {category === 'native' ? (
                <>
                    <Bold>✨ All native components are active in this topic!</Bold>
                    <Br />
                    Use the inline keyboard below to explore interactive screens, typography,
                    progress bars, and user profiles.
                    <Br count={2} />
                </>
            ) : category === 'rich-text' ? (
                <>
                    <Bold>💎 Rich Messages (@teleframe/view/rich) are live!</Bold>
                    <Br />
                    Explore Bot API 10.1/10.2 Rich Messages: structured tables, LaTeX math,
                    collages, slideshows, maps, stateful buttons, multi-step wizards, and streaming{' '}
                    <Code>&lt;Thinking&gt;</Code> drafts via <Code>/rich</Code> or the menu below.
                    <Br count={2} />
                </>
            ) : (
                <>
                    <Bold>🚧 Preview Topic</Bold>
                    <Br />
                    This topic is reserved for <Code>@teleframe/view/{category}</Code>.
                    <Br />
                    All components and interactive examples will be automatically routed here once
                    the package is loaded.
                    <Br count={2} />
                </>
            )}

            {/* Documentation Link */}
            <Link href="https://github.com/teleframe/view">
                View source and documentation on GitHub
            </Link>
            <Br count={2} />

            <Italic>🤖 Managed by Telegram Markup Example Engine</Italic>
        </>
    );
};

/**
 * Serializes TopicHubPage into Telegram Bot API compliant HTML string
 */
export const renderTopicHubPage = (props?: Partial<TopicHubPageProps>): string => {
    return renderToString(<TopicHubPage {...props} />);
};

export default TopicHubPage;
