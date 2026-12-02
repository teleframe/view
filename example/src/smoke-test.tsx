/**
 * @fileoverview Smoke test suite for Telegram Native & Rich markup engines
 * Sends messages directly to user chat via Telegram Bot API
 * Verifies HTML rendering, MessageEntity compilation, and Rich Messages blocks.
 */

import {
    DEFAULT_RICH_BUTTONS_STATE,
    compileRichButtonsBlocks,
    compileRichButtonsHtml,
    compileRichDraftBlocks,
    compileRichFunctionalBlocks,
    compileRichFunctionalHtml,
    compileRichMediaMathBlocks,
    compileRichMediaMathHtml,
    compileRichOverviewBlocks,
    compileRichOverviewHtml,
    compileRichTablesBlocks,
    compileRichTablesHtml,
} from './pages';
import {
    createAnnouncement,
    createBotApi9TimeDemo,
    createCodeBlockDemo,
    createEntitiesPipelineDemo,
    createEscapingDemo,
    createExpandableDocs,
    createFunctionalBuilderDemo,
    createRawHtmlDemo,
    createSummaryReport,
    createSurrogateEmojiDemo,
    createTypographyCascade,
} from './smoke/cases';
import {
    TARGET_CHAT_ID,
    reports,
    sendEntityTest,
    sendHtmlTest,
    sendRichDraftTest,
    sendRichTest,
} from './smoke/runner';

async function runSmokeTests() {
    console.log(`\n🚀 Starting Telegram Markup Smoke Tests -> Target Chat: ${TARGET_CHAT_ID}`);
    console.log('========================================================================\n');

    await sendHtmlTest('0. Announcement Header', createAnnouncement());
    await sendHtmlTest('1. Deep Typography Cascade (HTML)', createTypographyCascade());
    await sendHtmlTest('2. Expandable Blockquote with Code & Links (HTML)', createExpandableDocs());
    await sendHtmlTest('3. CodeBlock with TypeScript Syntax (HTML)', createCodeBlockDemo());
    await sendHtmlTest('4. Escaping & Special Characters (HTML)', createEscapingDemo());
    await sendHtmlTest('5. Bot API 9.0 Time & User Mention (HTML)', createBotApi9TimeDemo());
    await sendHtmlTest('6. RawHtml Escape Hatch (HTML)', createRawHtmlDemo());
    await sendEntityTest('7. Entity Compilation Pipeline (render())', createEntitiesPipelineDemo());
    await sendEntityTest(
        '8. Surrogate Pairs & Emoji UTF-16 Offsets (render())',
        createSurrogateEmojiDemo(),
    );
    await sendHtmlTest('9. Zero-JSX Functional Builder (HTML)', createFunctionalBuilderDemo());

    // Rich Messages (Bot API 10.1 / 10.2)
    await sendRichTest(
        '10. Rich Messages Overview (blocks)',
        compileRichOverviewBlocks({ firstName: 'SmokeTest' }),
        compileRichOverviewHtml({ firstName: 'SmokeTest' }),
    );
    await sendRichTest(
        '11. Rich Tables, Details & Reference (blocks)',
        compileRichTablesBlocks(),
        compileRichTablesHtml(),
    );
    await sendRichTest(
        '12. Rich Media, Collage, Slideshow, LaTeX Math & Map (blocks)',
        compileRichMediaMathBlocks(),
        compileRichMediaMathHtml(),
    );
    await sendRichTest(
        '13. Rich Buttons & Alignments (blocks)',
        compileRichButtonsBlocks(DEFAULT_RICH_BUTTONS_STATE),
        compileRichButtonsHtml(DEFAULT_RICH_BUTTONS_STATE),
    );
    await sendRichTest(
        '14. Zero-JSX Functional Rich Builder (blocks)',
        compileRichFunctionalBlocks(),
        compileRichFunctionalHtml(),
    );

    const draftId = Math.floor(Date.now() / 1000) & 0x7fffffff;
    await sendRichDraftTest(
        '15. Rich Message Draft with <Thinking> (draft: true)',
        draftId,
        compileRichDraftBlocks({
            step: 1,
            thinkingSteps: ['Compiling Rich IR blocks...', 'Validating UTF-8 budget...'],
            answerText: 'Streaming draft preview...',
            isFinal: false,
        }),
    );
    await sendRichTest(
        '16. Rich Message Finalized Answer (draft: false)',
        compileRichDraftBlocks({
            step: 2,
            thinkingSteps: ['Compiling Rich IR blocks...', 'Validating UTF-8 budget...'],
            answerText: 'Finalized Rich Message response.',
            isFinal: true,
        }),
    );

    const successCount = reports.filter((r) => r.success).length;
    const totalCount = reports.length;
    await sendHtmlTest('17. Final Summary Report', createSummaryReport(successCount, totalCount));

    console.log('\n========================================================================');
    console.log(`📊 Smoke Test Summary: ${successCount}/${totalCount} tests passed.`);
    console.log('========================================================================\n');

    if (successCount !== totalCount) {
        process.exit(1);
    }
}

runSmokeTests().catch((err) => {
    console.error('Fatal smoke test runner error:', err);
    process.exit(1);
});
