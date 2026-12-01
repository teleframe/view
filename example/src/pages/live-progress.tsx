/**
 * @fileoverview Live animated progress task screen view
 * @module examples/src/pages/live-progress
 */

import { Bold, Br, Code, Italic, renderToString } from '@teleframe/view/native';
import type { LiveProgressPageProps } from './types';

function formatProgress(
    value: number,
    total: number,
    length: number,
    filledChar: string,
    emptyChar: string,
): string {
    const ratio = total > 0 ? Math.min(1, Math.max(0, value / total)) : 0;
    const filled = Math.round(ratio * length);
    return `${filledChar.repeat(filled)}${emptyChar.repeat(length - filled)}`;
}

/**
 * Live Progress Task display component showcasing active message editing
 */
export const LiveProgressPage = ({
    progress = 50,
    stage = 'Optimizing assets...',
    status = 'running',
    elapsedSeconds = 5,
}: Partial<LiveProgressPageProps> = {}) => {
    const statusLabel =
        status === 'running'
            ? '⏳ Running Background Task...'
            : status === 'completed'
              ? '🎉 Task Completed Successfully!'
              : '🛑 Task Cancelled';

    const pct = Math.round(Math.min(100, Math.max(0, progress)));
    const blockBar = `[${formatProgress(progress, 100, 10, '█', '░')}] ${pct}% (${progress}/100)`;
    const emojiBar = formatProgress(progress, 100, 10, '🟩', '⬜');

    return (
        <>
            {/* Title */}
            <Bold>🚀 Live Animated Progress Demonstration</Bold>
            <Br count={2} />
            {/* Task status indicator */}
            <Bold>Status:</Bold> {statusLabel}
            <Br />
            <Bold>Current Step:</Bold> <Code>{stage}</Code>
            <Br />
            <Bold>Elapsed Time:</Bold> {elapsedSeconds}s
            <Br count={2} />
            {/* Primary Block Progress Bar */}
            <Bold>System Deployment Progress:</Bold>
            <Br />
            <Code>{blockBar}</Code>
            <Br count={2} />
            {/* Secondary Emoji Style Bar */}
            <Bold>Visual Status:</Bold>
            <Br />
            {emojiBar}
            <Br count={2} />
            {/* Technical Notice */}
            <Italic>
                ⚡ Notice: This message is updating live in-place via Telegram Bot API
                `editMessageText` every second without triggering chat notification sounds.
            </Italic>
        </>
    );
};

/**
 * Serializes LiveProgressPage into Telegram Bot API compliant HTML string
 */
export const renderLiveProgressPage = (props?: Partial<LiveProgressPageProps>): string => {
    return renderToString(<LiveProgressPage {...props} />);
};

export default LiveProgressPage;
