/**
 * @fileoverview Visual progress bars and control widgets showcase page
 * @module examples/native/src/pages/widgets
 */

import { Bold, Br, Code, Italic, render } from '@teleframe/view/native';

const renderBar = (value: number, total: number, size: number, filled: string, empty: string) => {
    const ratio = Math.max(0, Math.min(1, value / total));
    const count = Math.round(ratio * size);
    return `${filled.repeat(count)}${empty.repeat(size - count)} ${Math.round(ratio * 100)}%`;
};

/**
 * Progress widgets demonstration component.
 * Demonstrates text-based visual progress bars and conditional rendering.
 */
export const WidgetsPage = () => {
    const diskUsage = 73;
    const isServerOnline = true;

    return (
        <>
            {/* Title */}
            <Bold>📊 Visual Progress &amp; Control Widgets</Bold>
            <Br />
            <Italic>Native visual components designed for Telegram messages</Italic>
            <Br />
            {'─'.repeat(26)}
            <Br />
            {/* 1. Progress Bars */}
            <Bold>1. Visual Progress Bars:</Bold>
            <Br />
            Colored Emoji Preset:
            <Br />
            {renderBar(7, 10, 10, '🟩', '⬜')} (7/10)
            <Br count={2} />
            Smooth Fill Bar:
            <Br />
            {renderBar(diskUsage, 100, 15, '█', '░')}
            <Br count={2} />
            Classic Block Characters with Prefix &amp; Suffix:
            <Br />
            <Code>CPU: {renderBar(85, 100, 12, '▓', '░')} OK</Code>
            <Br count={2} />
            Circle Dots Preset:
            <Br />
            {renderBar(6, 10, 10, '●', '○')}
            <Br />
            {'─'.repeat(26)}
            <Br />
            {/* 2. Conditional Rendering */}
            <Bold>2. Conditional Rendering:</Bold>
            <Br />
            {isServerOnline ? (
                <Bold>🟢 All cluster nodes are operating normally</Bold>
            ) : (
                <Italic>🔴 Server is currently undergoing maintenance</Italic>
            )}
        </>
    );
};

/**
 * Serializes WidgetsPage into Telegram Bot API compliant message.
 */
export const renderWidgetsPage = () => {
    return render(<WidgetsPage />);
};

export default WidgetsPage;
