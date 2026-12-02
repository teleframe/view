/**
 * @fileoverview Zero-JSX Functional Rich Message Builder showcase
 * Written in pure TypeScript (.ts) without JSX pragmas using lowercase Rich helpers.
 * @module example/src/pages/rich-functional
 */

import {
    bold,
    caption,
    code,
    details,
    footer,
    h2,
    h3,
    hr,
    italic,
    li,
    mark,
    ol,
    p,
    render,
    renderHtml,
    summary,
    table,
    td,
    button,
    buttonRow,
    checkbox,
    math,
    th,
    tr,
    type InputRichMessage,
    type RichHtmlResult,
} from '@teleframe/view/rich';

/**
 * Composes a full Stage 1 + Stage 2 Rich Message tree using pure function calls
 * (no JSX transform or @jsxImportSource required).
 */
export const buildRichFunctionalTree = () => [
    h2('⚡ Zero-JSX Functional Rich Builder'),
    p([
        'Compose full ',
        bold('Telegram Rich Messages'),
        ' in plain ',
        code('.ts'),
        ' files with ',
        mark('zero JSX configuration'),
        ' and formula support like ',
        math('\\sum_{i=1}^{n} i = \\frac{n(n+1)}{2}'),
        '.',
    ]),
    hr(),
    h3('1. Functional Table & Disclosure'),
    table({
        bordered: true,
        striped: true,
        children: [
            caption('Functional API Parity'),
            tr([th('JSX Tag'), th('Functional Helper'), th('Output')]),
            tr([td('<H2>'), td('h2(...)'), td('section_heading')]),
            tr([td('<Table>'), td('table(...)'), td('table')]),
            tr([td('<ButtonRow>'), td('buttonRow(...)'), td('buttons')]),
        ],
    }),
    details({
        open: true,
        children: [
            summary(bold('Why use lowercase functional builders?')),
            p('Ideal for dynamic data pipelines, server workers, and non-JSX runtimes.'),
        ],
    }),
    h3('2. Ordered Workflow & Task Checklist'),
    ol({
        start: 1,
        children: [
            li('Import lowercase builders from @teleframe/view/rich'),
            li('Compose arrays and nested function calls'),
            li('Compile with render(tree) or renderHtml(tree)'),
        ],
    }),
    checkbox({ checked: true, children: 'Zero-JSX runtime compilation' }),
    checkbox('Auto-grouped into unordered task list'),
    buttonRow({
        align: 'center',
        children: [
            button({
                type: 'callback_data',
                style: 'primary',
                data: 'rich_overview',
                children: '⬅️ Rich Overview',
            }),
            button({
                type: 'callback_data',
                style: 'success',
                data: 'rinsp:functional:blocks',
                children: '🔍 Inspect JSON',
            }),
        ],
    }),
    footer(italic('Built with pure TypeScript functions from @teleframe/view/rich')),
];

export const compileRichFunctionalBlocks = (): InputRichMessage =>
    render(buildRichFunctionalTree());
export const compileRichFunctionalHtml = (): RichHtmlResult =>
    renderHtml(buildRichFunctionalTree());

export default buildRichFunctionalTree;
