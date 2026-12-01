/**
 * @fileoverview Demonstration page built with Zero-JSX Functional Builder API
 * Written in pure TypeScript (.ts) with zero JSX configuration and using lowercase service helpers.
 * @module examples/src/pages/functional
 */

import {
    blockquote,
    bold,
    br,
    code,
    codeblock,
    emoji,
    italic,
    link,
    mono,
    renderHtml,
    spoiler,
    strike,
    time,
    underline,
    user,
} from '@teleframe/view';

export interface FunctionalPageProps {
    userId: number;
    firstName: string;
}

/**
 * Builds and renders the Functional API showcase page using pure function composition.
 * Zero JSX tags are used in this file — only lowercase service functions!
 */
export const renderFunctionalPage = (props: FunctionalPageProps): string => {
    const isVipUser = true;
    const now = new Date();

    const content = [
        bold('⚡ Path 4: Zero-JSX Functional Builder API'),
        br(2),
        'You can compose rich, type-safe Telegram messages in standard ',
        code('.ts'),
        ' or ',
        code('.js'),
        ' files without any JSX compiler or tsconfig modifications using lightweight lowercase functions.',
        '\n━━━━━━━━━━━━━━━━━━━━━━━━━\n',

        bold('1. Typography Helpers:'),
        br(),
        '• ',
        bold('bold("Bold text")'),
        ' → ',
        bold('Bold text'),
        br(),
        '• ',
        italic('italic("Italic text")'),
        ' → ',
        italic('Italic text'),
        br(),
        '• ',
        underline('underline("Underlined")'),
        ' → ',
        underline('Underlined'),
        br(),
        '• ',
        strike('strike("Strikethrough")'),
        ' → ',
        strike('Strikethrough'),
        br(),
        '• ',
        spoiler('spoiler("Secret data")'),
        ' → ',
        spoiler('Secret data'),
        br(),
        '• ',
        mono('mono("Monospace")'),
        ' → ',
        mono('Monospace'),
        br(2),

        bold('2. Smart Mentions, Links & Emoji:'),
        br(),
        '• User mention: ',
        user(props.userId, props.firstName),
        br(),
        '• Hyperlink: ',
        link('https://github.com/teleframe/view', 'GitHub Repo'),
        br(),
        '• Custom Emoji: ',
        emoji('5368324170671202286', '👍'),
        ' (Telegram Premium custom emoji)',
        '\n━━━━━━━━━━━━━━━━━━━━━━━━━\n',

        bold('3. Date & Time (Bot API 9.0):'),
        br(),
        '• Relative: ',
        time(now, 'relative'),
        br(),
        '• Formatted Date: ',
        time(now, 'date-long'),
        br(2),

        bold('4. Structural Paragraphs & Quotes:'),
        br(),
        'This paragraph was constructed with ',
        code('br(2)'),
        ' for clean spacing.',
        br(2),
        'Shorthand line breaks via ',
        code('br()'),
        ' are also available.',
        br(2),
        blockquote([
            bold('💡 Zero-Config Philosophy:'),
            br(),
            'No babel, no swc, no tsconfig jsxImportSource. Import lowercase functions and start composing instantly!',
        ]),
        '\n━━━━━━━━━━━━━━━━━━━━━━━━━\n',

        bold('5. Lists & Progress Widgets:'),
        br(),
        '✓ ',
        bold('No tsconfig lock-in'),
        ' — works in any TypeScript/JavaScript project',
        br(),
        '✓ ',
        bold('Zero pragma comments'),
        ' — no file-level annotations required',
        br(),
        '✓ ',
        bold('Full type-safety'),
        ' — complete IDE autocompletion',
        br(2),
        'Numbered sequence:',
        br(),
        'I. Install package: bun add @teleframe/view',
        br(),
        'II. Import lowercase functions',
        br(),
        'III. Call renderHtml(message) or render(message)',
        br(2),
        'Progress bar:',
        br(),
        '[█████████░] 85%',
        '\n━━━━━━━━━━━━━━━━━━━━━━━━━\n',

        bold('6. Conditional Flow & Iteration:'),
        br(),
        isVipUser ? ['Status: ', bold('🌟 VIP Subscriber Active')] : 'Status: Standard Member',
        br(),
        'Iteration via ',
        code('Array.map()'),
        ':',
        br(),
        ['TypeScript', 'Bun', 'grammY'].flatMap((tech) => ['• ', bold(tech), ' runtime', br()]),
        '\n━━━━━━━━━━━━━━━━━━━━━━━━━\n',

        bold('7. Code Block Helper:'),
        br(),
        codeblock(
            "import { bold, italic, renderHtml } from '@teleframe/view';\n\nconst msg = [bold('Hello'), ' ', italic('world!')];\nconst html = renderHtml(msg);",
            'typescript',
        ),
        '\n────────────────────\n',
        italic('⚡ Pure functional composition — identical, pixel-perfect Telegram formatting.'),
    ];

    return renderHtml(content);
};

export default renderFunctionalPage;
