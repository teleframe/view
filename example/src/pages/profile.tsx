/**
 * @fileoverview Realistic User Profile showcase screen demonstrating comprehensive Native markup
 * @module examples/src/pages/profile
 */

import {
    Blockquote,
    Bold,
    Br,
    Code,
    Italic,
    Link,
    Time,
    renderToString,
} from '@teleframe/view/native';
import type { ProfilePageProps } from './types';

/**
 * Realistic user profile page showcasing typography, lists, progress bars, and dates
 */
export const ProfilePage = ({
    userId = 123456789,
    firstName = 'Telegram User',
    username,
    isVip = true,
    joinedAt = new Date(Date.now() - 1000 * 60 * 60 * 24 * 45), // 45 days ago
}: Partial<ProfilePageProps> = {}) => {
    const badges = ['TypeScript', 'Bun', 'grammY', 'JSX Native'];

    return (
        <>
            {/* Header */}
            <Bold>👤 USER PROFILE CARD</Bold>
            <Br count={2} />
            {/* Identity block */}
            <Bold>Name:</Bold> {firstName} (<Link userId={userId}>open chat</Link>)
            <Br />
            <Bold>Username:</Bold> {username ? `@${username}` : <i>none</i>}
            <Br />
            <Bold>Telegram ID:</Bold> <Code>{userId}</Code>
            <Br />
            <Bold>Tier:</Bold>{' '}
            {isVip ? <b>🌟 VIP Pro Subscriber</b> : <i>🌱 Standard Community Member</i>}
            <Br count={2} />
            {/* Bio quote */}
            <Blockquote>
                "Building fast, declarative, componentized Telegram bots with JSX and Bun."
            </Blockquote>
            <Br count={2} />
            {/* Registration Time */}
            <Bold>Member Since:</Bold> <Time date={joinedAt} format="date-long" /> (
            <Time date={joinedAt} relative />)
            <Br count={2} />
            {/* Activity Summary List */}
            <Bold>📊 Activity Summary</Bold>
            <Br />- <Bold>Messages:</Bold> 1,420 (Top 5%)
            <Br />- <Bold>Karma:</Bold> +89 (High)
            <Br />- <Bold>Streak:</Bold> 14 days (Active)
            <Br count={2} />
            {/* Cloud Storage Quota Progress Bar */}
            <Bold>💾 Cloud Storage Quota (7.5 / 10 GB)</Bold>
            <Br />
            <Code>[████████░░] 75%</Code>
            <Br count={2} />
            {/* Badges / Skills list */}
            <Bold>🏷️ Skill Badges</Bold>
            <Br />
            {badges.map((badge, i) => (
                <>
                    {i > 0 ? ' • ' : null}
                    <Code>{badge}</Code>
                </>
            ))}
            <Br count={2} />
            {/* Live sync note */}
            <Italic>🔄 Profile data synchronized with Telegram Bot API in real time.</Italic>
        </>
    );
};

/**
 * Serializes ProfilePage into Telegram Bot API compliant message
 */
export const renderProfilePage = (props?: Partial<ProfilePageProps>): string => {
    return renderToString(<ProfilePage {...props} />);
};

export default ProfilePage;
