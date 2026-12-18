/**
 * @fileoverview Deno runtime verification test suite
 * Tests JSX rendering, intrinsic elements, entities compilation,
 * functional helpers, chunking, Rich Messages, sanitization, and security in native Deno environment.
 */

if (typeof Deno !== 'undefined') {
    const {
        Bold,
        Italic,
        Underline,
        Strike,
        Spoiler,
        Link,
        User,
        Emoji,
        Blockquote,
        Code,
        CodeBlock,
        Pre,
        Br,
        RawHtml,
        Time,
        renderToString,
        render,
        escapeHtml,
        escapeAttr,
        bold,
        italic,
        link,
        TelegramSecurityError,
    } = await import('@teleframe/view/native');

    const { isSameMessage, toWebhookMessage, renderChunks } =
        await import('@teleframe/view/native/helpers');

    const { render: renderRich, P, H1, Thinking } = await import('@teleframe/view/rich');
    const { isSameRichMessage, toRichWebhookMessage, createRichDraftStream } =
        await import('@teleframe/view/rich/helpers');

    const rootMarkup = await import('@teleframe/view');

    Deno.test('Deno: component JSX rendering', () => {
        const html = renderToString(
            <Bold>
                Hello <Italic>World</Italic>
            </Bold>,
        );
        if (html !== '<b>Hello <i>World</i></b>') {
            throw new Error(`Unexpected HTML output: ${html}`);
        }
    });

    Deno.test('Deno: typography and decoration components', () => {
        if (renderToString(<Underline>Underlined</Underline>) !== '<u>Underlined</u>') {
            throw new Error('Underline failed');
        }
        if (renderToString(<Strike>Strikethrough</Strike>) !== '<s>Strikethrough</s>') {
            throw new Error('Strike failed');
        }
        if (renderToString(<Spoiler>Secret</Spoiler>) !== '<tg-spoiler>Secret</tg-spoiler>') {
            throw new Error('Spoiler failed');
        }
        if (
            renderToString(<Blockquote expandable>Expanded quote</Blockquote>) !==
            '<blockquote expandable>Expanded quote</blockquote>'
        ) {
            throw new Error('Blockquote failed');
        }
    });

    Deno.test('Deno: links, user mentions, and custom emoji', () => {
        if (
            renderToString(<Link href="https://deno.land">Deno</Link>) !==
            '<a href="https://deno.land">Deno</a>'
        ) {
            throw new Error('Link failed');
        }
        if (
            renderToString(<User id={123456789}>Developer</User>) !==
            '<a href="tg://user?id=123456789">Developer</a>'
        ) {
            throw new Error('User failed');
        }
        if (
            renderToString(<Emoji id="5368324170671202286">🔥</Emoji>) !==
            '<tg-emoji emoji-id="5368324170671202286">🔥</tg-emoji>'
        ) {
            throw new Error('Emoji failed');
        }
    });

    Deno.test('Deno: code blocks and syntax highlighting', () => {
        const block = renderToString(<CodeBlock language="typescript">const x = 42;</CodeBlock>);
        if (block !== '<pre><code class="language-typescript">const x = 42;</code></pre>') {
            throw new Error(`CodeBlock failed: ${block}`);
        }
    });

    Deno.test('Deno: functional builders API', () => {
        const html = renderToString(
            bold(['Text ', italic('italic'), ' and ', link('https://deno.com', 'Deno')]),
        );
        if (html !== '<b>Text <i>italic</i> and <a href="https://deno.com">Deno</a></b>') {
            throw new Error(`Functional HTML mismatch: ${html}`);
        }
    });

    Deno.test('Deno: native entity compilation (render)', () => {
        const { text, entities } = render(
            <b>
                Hello <i>Deno</i> <a href="https://deno.land">Website</a>
            </b>,
        );
        if (text !== 'Hello Deno Website') throw new Error(`Unexpected rendered text: "${text}"`);
        if (entities.length !== 3) throw new Error(`Expected 3 entities, got ${entities.length}`);

        const [boldEnt, italicEnt, linkEnt] = entities;
        if (boldEnt.type !== 'bold' || boldEnt.offset !== 0 || boldEnt.length !== 18) {
            throw new Error(`Invalid bold entity: ${JSON.stringify(boldEnt)}`);
        }
        if (italicEnt.type !== 'italic' || italicEnt.offset !== 6 || italicEnt.length !== 4) {
            throw new Error(`Invalid italic entity: ${JSON.stringify(italicEnt)}`);
        }
        if (linkEnt.type !== 'text_link' || (linkEnt as any).url !== 'https://deno.land') {
            throw new Error(`Invalid link entity: ${JSON.stringify(linkEnt)}`);
        }
    });

    Deno.test('Deno: HTML escaping & security validation', () => {
        if (
            escapeHtml('<script>alert("xss")</script>') !==
            '&lt;script&gt;alert("xss")&lt;/script&gt;'
        ) {
            throw new Error('escapeHtml failed');
        }
        if (escapeAttr('"hello & goodbye"') !== '&quot;hello &amp; goodbye&quot;') {
            throw new Error('escapeAttr failed');
        }

        // Test TelegramSecurityError on unsafe protocol
        let threw = false;
        try {
            renderToString(<Link href="javascript:alert(1)">Dangerous</Link>);
        } catch (err) {
            if (err instanceof TelegramSecurityError) {
                threw = true;
            }
        }
        if (!threw) throw new Error('Expected TelegramSecurityError for javascript: protocol');
    });

    Deno.test('Deno: native helpers (isSameMessage, toWebhookMessage, renderChunks)', () => {
        const a = render(<Bold>Hello</Bold>);
        const b = render(<Bold>Hello</Bold>);
        if (!isSameMessage(a, b)) throw new Error('Expected isSameMessage to be true');

        const webhook = toWebhookMessage(99, <Bold>Hi</Bold>);
        if (webhook.method !== 'sendMessage' || webhook.chat_id !== 99 || webhook.text !== 'Hi') {
            throw new Error(`Unexpected webhook payload: ${JSON.stringify(webhook)}`);
        }

        const chunks = renderChunks(<Bold>{'word '.repeat(10)}</Bold>, { maxLength: 18 });
        if (chunks.length < 3) {
            throw new Error(`Expected >= 3 chunks, got ${chunks.length}`);
        }
    });

    Deno.test('Deno: rich rendering and helpers', async () => {
        const doc = renderRich(
            <>
                <H1>Deno Rich</H1>
                <P>Ready</P>
            </>,
        );
        if (doc.blocks?.length !== 2) {
            throw new Error(`Expected 2 blocks, got ${doc.blocks?.length}`);
        }
        if (
            !isSameRichMessage(
                doc,
                renderRich(
                    <>
                        <H1>Deno Rich</H1>
                        <P>Ready</P>
                    </>,
                ),
            )
        ) {
            throw new Error('Expected isSameRichMessage to be true');
        }

        const webhook = toRichWebhookMessage(42, <P>OK</P>);
        if (webhook.method !== 'sendRichMessage' || webhook.chat_id !== 42) {
            throw new Error(`Unexpected rich webhook payload: ${JSON.stringify(webhook)}`);
        }

        let finalBlocks = 0;
        const stream = createRichDraftStream({
            draftId: 123,
            minIntervalMs: 5000,
            async sendDraft() {},
            async sendFinal(payload) {
                finalBlocks = payload.blocks?.length ?? 0;
            },
        });
        const sent = await stream.update(
            <>
                <Thinking>Thinking...</Thinking>
                <P>Draft</P>
            </>,
        );
        if (!sent) throw new Error('Expected first draft update to send');
        await stream.complete(
            <>
                <Thinking>Thinking...</Thinking>
                <P>Final</P>
            </>,
        );
        if (finalBlocks !== 1) {
            throw new Error(`Expected Thinking stripped on complete, got ${finalBlocks} blocks`);
        }
    });

    Deno.test('Deno: universal JSX runtime & root umbrella package re-exports', () => {
        const nativeHtml = renderToString(
            <>
                <spoiler>secret</spoiler> <user id={42}>Bob</user>
            </>,
        );
        if (nativeHtml !== '<tg-spoiler>secret</tg-spoiler> <a href="tg://user?id=42">Bob</a>') {
            throw new Error(`Universal Native JSX failed: ${nativeHtml}`);
        }

        const richOut = renderRich(
            <>
                <h1>Title</h1>
                <p>Body</p>
            </>,
        );
        if (richOut.blocks?.length !== 2) {
            throw new Error(`Universal Rich JSX failed: ${JSON.stringify(richOut)}`);
        }

        const html = rootMarkup.renderToString(rootMarkup.Bold({ children: 'Root working!' }));
        if (html !== '<b>Root working!</b>') {
            throw new Error(`Root package failed: ${html}`);
        }

        const namespaced = rootMarkup.Native.renderToString(
            rootMarkup.Native.italic('Namespaced works!'),
        );
        if (namespaced !== '<i>Namespaced works!</i>') {
            throw new Error(`Namespaced Native failed: ${namespaced}`);
        }
    });
}
