/**
 * @fileoverview Architecture manifesto page: "A Message is a Page"
 * @module example/src/pages/manifesto
 */

import { Blockquote, Bold, Br, Code, Link, renderToString } from '@teleframe/view/native';

/**
 * Manifesto page component explaining the core philosophy, the evolution from tg-widgets,
 * and the roadmap of Telegram Markup.
 */
export const ManifestoPage = () => {
    return (
        <>
            {/* Header */}
            <Bold>📖 Manifesto: «A Message is a Page»</Bold>
            <Br count={2} />
            Author: <Link href="https://github.com/naylour">Naylour</Link> (Telegram:{' '}
            <Link href="https://t.me/naylour">@naylour</Link>)
            <Br count={2} />
            {/* Core philosophy quote */}
            <Blockquote expandable>
                <Bold>Where did the concept come from?</Bold>
                <Br />
                Historically, Telegram bots were assembled through string concatenation and manual
                Markdown escaping, causing frequent{' '}
                <Code>400 Bad Request: can&apos;t parse entities</Code> errors and spamming user
                chats with new messages on every tap.
                <Br count={2} />
                After authoring <Code>tg-widgets</Code> (now deprecated on npm and GitHub), a clear
                principle emerged: every Telegram presentation target — Native HTML,{' '}
                <Code>MessageEntity[]</Code>, and Rich Messages (Bot API 10.1–10.5) — shares the
                same tree-structured model and belongs in type-safe, zero-dependency JSX/TSX or
                composable helper builders.
            </Blockquote>
            <Br count={2} />
            {/* Why JSX */}
            <Blockquote expandable>
                <Bold>Why JSX instead of Svelte or Astro?</Bold>
                <Br />
                While Svelte and Astro are phenomenal, they are tightly coupled to browser DOM APIs
                and SSR hydration cycles. JSX/TSX provides a lightweight, universal AST that is
                supported natively by Bun, Node.js, and Deno without requiring bundler plugins or
                bloated runtime dependencies.
            </Blockquote>
            <Br count={2} />
            {/* Documentation link */}
            <Link href="https://github.com/teleframe/view/blob/main/PHILOSOPHY.md">
                Read the full philosophy in PHILOSOPHY.md
            </Link>
        </>
    );
};

/**
 * Serializes ManifestoPage into Telegram Bot API compliant HTML string.
 */
export const renderManifestoPage = (): string => {
    return renderToString(<ManifestoPage />);
};

export default ManifestoPage;
