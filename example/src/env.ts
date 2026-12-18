/**
 * Environment configuration for the example bot
 * Injected automatically via fnox or environment variables
 */

const token = process.env.TELEGRAM_BOT_TOKEN;

if (!token) {
    console.error('\n❌ Error: TELEGRAM_BOT_TOKEN is not defined in the environment!');
    console.error('👉 Start the bot with fnox secrets:');
    console.error('   fnox exec -- bun run dev');
    console.error('👉 Or configure your local token:');
    console.error('   bun run env:setup\n');
    process.exit(1);
}

const parseTargetChatId = (raw: string | undefined): number | string | undefined => {
    const trimmed = raw?.trim();
    if (!trimmed) return undefined;
    if (/^-?\d+$/.test(trimmed)) {
        const parsed = Number(trimmed);
        return Number.isSafeInteger(parsed) ? parsed : trimmed;
    }
    return trimmed;
};

const targetChatId = parseTargetChatId(process.env.TELEGRAM_CHAT_ID);

/**
 * Returns the configured `TELEGRAM_CHAT_ID` for live/smoke runners, or throws a clear error.
 */
export const requireTargetChatId = (): number | string => {
    if (targetChatId === undefined) {
        throw new Error(
            'TELEGRAM_CHAT_ID is not defined. Set TELEGRAM_CHAT_ID (e.g. export TELEGRAM_CHAT_ID=123456789) or run via fnox exec before executing smoke/live tests.',
        );
    }
    return targetChatId;
};

/**
 * Returns the configured `TELEGRAM_CHAT_ID` as a positive safe-integer user ID
 * for suites that also embed `<User id={...}>` mentions.
 */
export const requireTargetUserId = (): number => {
    const chatId = requireTargetChatId();
    const numericId = typeof chatId === 'number' ? chatId : Number(chatId);
    if (!Number.isSafeInteger(numericId) || numericId <= 0) {
        throw new Error(
            `TELEGRAM_CHAT_ID must be a positive integer user ID for <User> smoke/live cases (got "${String(chatId)}").`,
        );
    }
    return numericId;
};

export const env = {
    token,
    targetChatId,
    isTestEnv: process.env.TELEGRAM_TEST_ENV === 'true',
    nodeEnv: process.env.NODE_ENV || 'development',
} as const;

export default env;
