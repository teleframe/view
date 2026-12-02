/** @jsxImportSource @teleframe/view/rich */
/**
 * @fileoverview Streaming Rich Message Draft (Thinking + draft: true) showcase
 * @module example/src/pages/rich-draft
 */

import {
    Bold,
    Button,
    ButtonRow,
    Footer,
    H2,
    Italic,
    Li,
    P,
    Thinking,
    Ul,
    render,
    renderHtml,
    type InputRichMessage,
    type RichHtmlResult,
} from '@teleframe/view/rich';

export interface RichDraftProps {
    step: number;
    thinkingSteps: string[];
    answerText: string;
    isFinal: boolean;
}

/**
 * Renders a streaming AI-style Rich Message draft using Thinking when `isFinal` is false,
 * and finalizes into a persistent Rich Message without Thinking when `isFinal` is true.
 */
export const RichDraftPage = ({ step, thinkingSteps, answerText, isFinal }: RichDraftProps) => {
    return (
        <>
            <H2>{isFinal ? '✅ Финальный Rich-ответ' : '🤖 Стриминг Rich-черновика...'}</H2>
            {!isFinal
                ? Thinking({
                      children: [
                          <P key="title">
                              <Bold>Ход рассуждений (шаг {step}):</Bold>
                          </P>,
                          <Ul key="steps">
                              {thinkingSteps.map((s, idx) => (
                                  <Li key={idx} checked={idx < thinkingSteps.length - 1}>
                                      {s}
                                  </Li>
                              ))}
                          </Ul>,
                      ],
                  })
                : null}
            <P>{answerText}</P>
            {isFinal ? (
                <ButtonRow align="center">
                    <Button type="callback_data" style="primary" data="rich_draft_start">
                        🔄 Запустить заново
                    </Button>
                    <Button type="callback_data" style="link" data="rich_overview">
                        ⬅️ Обзор Rich
                    </Button>
                </ButtonRow>
            ) : null}
            <Footer>
                <Italic>
                    {isFinal
                        ? 'Сохранено через sendRichMessage() (draft: false)'
                        : 'Временный предпросмотр через sendRichMessageDraft() (draft: true)'}
                </Italic>
            </Footer>
        </>
    );
};

export const compileRichDraftBlocks = (props: RichDraftProps): InputRichMessage => {
    return render(<RichDraftPage {...props} />, { draft: !props.isFinal });
};

export const compileRichDraftHtml = (props: RichDraftProps): RichHtmlResult => {
    return renderHtml(<RichDraftPage {...props} />, { draft: !props.isFinal });
};

export default RichDraftPage;
