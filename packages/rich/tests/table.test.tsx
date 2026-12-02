/** @jsxImportSource @teleframe/view/rich */
import { describe, expect, it } from 'bun:test';
import {
    Caption,
    P,
    render,
    renderHtml,
    RichLimitError,
    RichValidationError,
    Table,
    Td,
    Th,
    Tr,
} from '../lib';

describe('packages/rich Table & Caption validation (Stage 2)', () => {
    it('normalizes Caption to first child inside <table> in HTML and caption field in blocks', () => {
        const tree = (
            <Table bordered striped>
                <Tr>
                    <Th>Name</Th>
                    <Th>Score</Th>
                </Tr>
                <Tr>
                    <Td>Alice</Td>
                    <Td>100</Td>
                </Tr>
                <Caption>Results</Caption>
            </Table>
        );

        const htmlRes = renderHtml(tree);
        expect(htmlRes.html.startsWith('<table bordered striped><caption>Results</caption>')).toBe(
            true,
        );

        const blocksRes = render(tree);
        expect(blocksRes.blocks?.[0]).toMatchObject({
            type: 'table',
            is_bordered: true,
            is_striped: true,
            caption: 'Results',
        });
    });

    it('throws RichValidationError when both caption prop and <Caption> child are passed', () => {
        expect(() =>
            render(
                <Table caption="Prop">
                    <Caption>Child</Caption>
                    <Tr>
                        <Td>A</Td>
                    </Tr>
                </Table>,
            ),
        ).toThrow(RichValidationError);
    });

    it('enforces 20 column limit with colspan and active rowspan', () => {
        expect(() =>
            render(
                <Table>
                    <Tr>
                        <Td rowspan={2} colspan={5}>
                            Span
                        </Td>
                        <Td colspan={15}>15</Td>
                    </Tr>
                    <Tr>
                        <Td colspan={15}>Row 2 (5 + 15 = 20)</Td>
                    </Tr>
                </Table>,
            ),
        ).not.toThrow();

        try {
            render(
                <Table>
                    <Tr>
                        <Td rowspan={2} colspan={5}>
                            Span
                        </Td>
                        <Td colspan={15}>15</Td>
                    </Tr>
                    <Tr>
                        <Td colspan={16}>Row 2 (5 + 16 = 21)</Td>
                    </Tr>
                </Table>,
            );
            throw new Error('Expected RichLimitError');
        } catch (err) {
            expect(err instanceof RichLimitError).toBe(true);
            expect((err as RichLimitError).limitType).toBe('table_columns');
        }
    });

    it('throws RichValidationError on rowspan overflow or block elements inside Td', () => {
        expect(() =>
            render(
                <Table>
                    <Tr>
                        <Td rowspan={3}>Overflow</Td>
                    </Tr>
                    <Tr>
                        <Td>Row 2</Td>
                    </Tr>
                </Table>,
            ),
        ).toThrow(RichValidationError);

        expect(() =>
            render(
                <Table>
                    <Tr>
                        <Td>
                            <P>Block inside cell</P>
                        </Td>
                    </Tr>
                </Table>,
            ),
        ).toThrow(RichValidationError);
    });
});
