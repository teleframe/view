/**
 * @fileoverview Recipe 02 — Zero-Cold-Start Serverless Webhook Handler
 *
 * Works unchanged on Cloudflare Workers, Bun.serve, Deno Deploy, Vercel Edge,
 * and Hono routes using only the standard Web Fetch API and zero extra dependencies.
 *
 * Run locally with Bun:
 *   bun run example/recipes/02-serverless-webhook.tsx
 */

import { Blockquote, Bold, Br, Code, Link, User } from '@teleframe/view/native';
import { toWebhookMessage } from '@teleframe/view/native/helpers';

interface TelegramUpdate {
    update_id: number;
    message?: {
        message_id: number;
        chat: { id: number; type: string };
        from?: { id: number; first_name: string };
        text?: string;
    };
}

const WelcomePage = ({ userId, firstName }: { userId: number; firstName: string }) => (
    <>
        <Bold>⚡ Edge Webhook Ready</Bold>
        <Br count={2} />
        Hello, <User id={userId}>{firstName}</User>! This reply was compiled inside a stateless{' '}
        <Code>fetch(req)</Code> handler using <Code>toWebhookMessage()</Code>.
        <Br count={2} />
        <Blockquote>
            <Bold>Why webhook responses?</Bold>
            <Br />
            Returning <Code>method: &apos;sendMessage&apos;</Code> directly in the HTTP response
            eliminates an outbound round-trip to Telegram and ships zero bot framework overhead.
        </Blockquote>
        <Br count={2} />
        Docs:{' '}
        <Link href="https://core.telegram.org/bots/api#making-requests-when-getting-updates">
            Telegram Bot API Webhook Replies
        </Link>
    </>
);

const HelpPage = () => (
    <>
        <Bold>Available commands</Bold>
        <Br />• <Code>/start</Code> — Show the welcome screen
        <Br />• <Code>/help</Code> — Show this command list
    </>
);

/**
 * Pure Web Standard webhook handler compatible with Edge runtimes.
 */
export async function handleTelegramWebhook(req: Request): Promise<Response> {
    if (req.method !== 'POST') {
        return new Response('Method Not Allowed', { status: 405 });
    }

    let update: TelegramUpdate;
    try {
        update = (await req.json()) as TelegramUpdate;
    } catch {
        return new Response('Invalid JSON body', { status: 400 });
    }

    const message = update.message;
    if (!message?.text) {
        return new Response('OK', { status: 200 });
    }

    const chatId = message.chat.id;
    const command = message.text.trim().split(/\s+/)[0] ?? '';

    if (command === '/help') {
        return Response.json(toWebhookMessage(chatId, <HelpPage />));
    }

    if (command === '/start') {
        const userId = message.from?.id ?? chatId;
        const firstName = message.from?.first_name ?? 'there';
        return Response.json(
            toWebhookMessage(chatId, <WelcomePage userId={userId} firstName={firstName} />, {
                link_preview_options: { is_disabled: true },
            }),
        );
    }

    return Response.json(
        toWebhookMessage(
            chatId,
            <>
                Echo: <Code>{message.text}</Code>
            </>,
        ),
    );
}

export default { fetch: handleTelegramWebhook };

if (import.meta.main) {
    const server = Bun.serve({ port: 3000, fetch: handleTelegramWebhook });
    console.log(`Webhook listening on http://localhost:${server.port}`);
}
