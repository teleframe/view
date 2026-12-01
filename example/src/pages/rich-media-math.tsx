/** @jsxImportSource @teleframe/view/rich */
/**
 * @fileoverview Rich Messages Media, Collage, Slideshow, LaTeX Math & Map showcase
 * @module example/src/pages/rich-media-math
 */

import {
    Bold,
    Code,
    Figcaption,
    Figure,
    Footer,
    H2,
    H3,
    Hr,
    Img,
    Italic,
    P,
    Button,
    ButtonRow,
    Collage,
    Map,
    Math,
    MathBlock,
    Slideshow,
    Video,
    render,
    renderHtml,
    type InputRichMessage,
    type RichHtmlResult,
} from '@teleframe/view/rich';

/**
 * Demonstrates Stage 2 media containers (<Collage>, <Slideshow>, <Figure>/<Figcaption>),
 * inline & block LaTeX formulas (<Math>, <MathBlock>), and interactive maps (<Map>).
 */
export const RichMediaMathPage = () => {
    return (
        <>
            <H2>🖼️ Media Galleries, LaTeX Math &amp; Maps</H2>
            <H3>1. LaTeX Mathematical Expressions</H3>
            <P>
                Inline formula: Einstein&apos;s mass-energy equivalence <Math>E = mc^2</Math> and
                Euler&apos;s identity <Math>{'e^{i\pi} + 1 = 0'}</Math>.
            </P>
            <MathBlock>{'\int_{-\infty}^{\infty} e^{-x^2}\,dx = \sqrt{\pi}'}</MathBlock>
            <Hr />
            <H3>2. Collage &amp; Slideshow Containers</H3>
            <P>
                Group multiple photos and videos into a <Code>&lt;Collage&gt;</Code> grid or a
                swipeable <Code>&lt;Slideshow&gt;</Code>:
            </P>
            <Collage>
                <Img url="https://telegram.org/img/t_logo.png" />
                <Video url="https://telegram.org/example/video.mp4" spoiler />
            </Collage>
            <Slideshow>
                <Figure>
                    <Img url="https://telegram.org/img/t_logo.png" />
                    <Figcaption>Slide 1 — Vector Brand Asset</Figcaption>
                </Figure>
                <Figure>
                    <Img url="https://telegram.org/img/SiteAndroid.jpg" />
                    <Figcaption>Slide 2 — Mobile Client Preview</Figcaption>
                </Figure>
            </Slideshow>
            <Hr />
            <H3>3. Embedded Map Location (&lt;Map&gt;)</H3>
            <P>
                Validated WGS84 coordinates (<Bold>lat</Bold> -90..90, <Bold>long</Bold> -180..180,
                zoom 0..24):
            </P>
            <Map lat={59.3293} long={18.0686} zoom={14} />
            <ButtonRow align="center">
                <Button type="callback_data" style="primary" data="rich_tables">
                    ⬅️ Tables
                </Button>
                <Button type="callback_data" style="success" data="rich_buttons_hub">
                    Next: Rich Buttons ➡️
                </Button>
            </ButtonRow>
            <Footer>
                <Italic>Stage 2 Media, Math &amp; Map Showcase</Italic>
            </Footer>
        </>
    );
};

export const compileRichMediaMathBlocks = (): InputRichMessage => render(<RichMediaMathPage />);
export const compileRichMediaMathHtml = (): RichHtmlResult => renderHtml(<RichMediaMathPage />);

export default RichMediaMathPage;
