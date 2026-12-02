/** @jsxImportSource @teleframe/view/rich */
import { describe, expect, it } from 'bun:test';
import { render, renderHtml } from '../lib';

describe('@teleframe/view/rich intrinsic lowercase JSX tags', () => {
    it('supports all Rich intrinsic tags directly without wrapper components', () => {
        const tree = (
            <>
                <a name="intro" />
                <h1>Heading</h1>
                <p>
                    <b>Bold</b> <mark>marked</mark> H<sub>2</sub>O x<sup>2</sup>{' '}
                    <tg-math>a+b</tg-math> <tg-reference name="intro">ref</tg-reference>{' '}
                    <a href="#intro">link</a>
                </p>
                <hr />
                <blockquote expandable>
                    <p>Quoted</p>
                    <cite>Author</cite>
                </blockquote>
                <aside>
                    <p>Pull quote</p>
                </aside>
                <ol start={2} type="a">
                    <li>Task</li>
                </ol>
                <checkbox checked>Checked task</checkbox>
                <checkbox>Open task</checkbox>
                <figure>
                    <img url="https://example.com/a.jpg" spoiler />
                    <figcaption>Caption</figcaption>
                </figure>
                <tg-button-row align="center">
                    <tg-button type="url" style="primary" url="https://t.me">
                        Open
                    </tg-button>
                </tg-button-row>
                <table bordered>
                    <caption>Scores</caption>
                    <tr>
                        <th>Player</th>
                        <th>Points</th>
                    </tr>
                    <tr>
                        <td>Alice</td>
                        <td>10</td>
                    </tr>
                </table>
                <details open>
                    <summary>More</summary>
                    <p>Hidden</p>
                </details>
                <tg-math-block>E=mc^2</tg-math-block>
                <tg-collage>
                    <img url="https://example.com/1.jpg" />
                </tg-collage>
                <tg-slideshow>
                    <video url="https://example.com/2.mp4" />
                </tg-slideshow>
                <tg-map lat={55.75} long={37.61} zoom={10} />
                <footer>End</footer>
            </>
        );

        const blocksMsg = render(tree);
        expect(blocksMsg.blocks?.length).toBeGreaterThan(10);

        const htmlRes = renderHtml(tree);
        expect(htmlRes.html).toContain('<h1>Heading</h1>');
        expect(htmlRes.html).toContain(
            '<tg-button type="url" style="primary" url="https://t.me">Open</tg-button>',
        );
        expect(htmlRes.html).toContain('<table bordered><caption>Scores</caption>');
        expect(htmlRes.html).toContain('<details open><summary>More</summary>');
        expect(htmlRes.html).toContain('<tg-map lat="55.75" long="37.61" zoom="10"></tg-map>');
    });

    it('supports unprefixed intrinsic aliases for all tg-* tags', () => {
        const tree = (
            <>
                <thinking>
                    <p>Thinking...</p>
                </thinking>
                <p>
                    <spoiler>secret</spoiler> <emoji emoji-id="5368324170671202286">🔥</emoji>{' '}
                    <time unix={1700000000} format="r">
                        now
                    </time>{' '}
                    <math>a^2</math> <reference name="sec">ref</reference>
                </p>
                <math-block>b^2</math-block>
                <voice url="https://example.com/v.ogg" />
                <animation url="https://example.com/a.mp4" />
                <document url="https://example.com/d.pdf" />
                <collage>
                    <img url="https://example.com/1.jpg" />
                </collage>
                <slideshow>
                    <video url="https://example.com/2.mp4" />
                </slideshow>
                <map lat={55.75} long={37.61} zoom={10} />
                <button-row align="center">
                    <button type="callback_data" data="ok" style="success">
                        OK
                    </button>
                </button-row>
            </>
        );

        const blocksMsg = render(tree, { draft: true });
        expect(blocksMsg.blocks?.[0]?.type).toBe('thinking');
        expect(blocksMsg.blocks?.[2]?.type).toBe('mathematical_expression');

        const htmlRes = renderHtml(tree, { draft: true });
        expect(htmlRes.html).toContain('<tg-thinking><p>Thinking...</p></tg-thinking>');
        expect(htmlRes.html).toContain('<tg-spoiler>secret</tg-spoiler>');
        expect(htmlRes.html).toContain(
            '<tg-button type="callback_data" style="success" data="ok">OK</tg-button>',
        );
    });
});
