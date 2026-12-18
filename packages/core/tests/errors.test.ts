import { describe, expect, it } from 'bun:test';
import { TelegramLimitError } from '../../native/lib/validation/limits';
import { TelegramNestingError } from '../../native/lib/validation/rules';
import { RichLimitError, RichValidationError } from '../../rich/lib/errors';
import { TeleframeError, TelegramSecurityError, TelegramValidationError } from '../lib/errors';

describe('packages/core errors', () => {
    it('TeleframeError supports Symbol.hasInstance across bundled copies', () => {
        const err = new TeleframeError('boom');
        expect(err instanceof TeleframeError).toBe(true);
        expect(err instanceof Error).toBe(true);

        const fakeBundledCopy = { [Symbol.for('teleframe.error')]: true, message: 'copy' };
        expect(fakeBundledCopy instanceof TeleframeError).toBe(true);
        expect((null as unknown) instanceof TeleframeError).toBe(false);
        expect(('str' as unknown) instanceof TeleframeError).toBe(false);
    });

    it('TelegramSecurityError extends TeleframeError', () => {
        const err = new TelegramSecurityError('unsafe url');
        expect(err instanceof TelegramSecurityError).toBe(true);
        expect(err instanceof TeleframeError).toBe(true);
        expect(err.name).toBe('TelegramSecurityError');
    });

    it('enforces strict instanceof isolation across all 7 error classes', () => {
        const entries = [
            { name: 'TeleframeError', ctor: TeleframeError, instance: new TeleframeError('base') },
            {
                name: 'TelegramSecurityError',
                ctor: TelegramSecurityError,
                instance: new TelegramSecurityError('security'),
            },
            {
                name: 'TelegramValidationError',
                ctor: TelegramValidationError,
                instance: new TelegramValidationError('validation'),
            },
            {
                name: 'TelegramLimitError',
                ctor: TelegramLimitError,
                instance: new TelegramLimitError('limit', 'message', 5000, 4096),
            },
            {
                name: 'TelegramNestingError',
                ctor: TelegramNestingError,
                instance: new TelegramNestingError('nesting', 'code', 'b', 'code > b'),
            },
            {
                name: 'RichLimitError',
                ctor: RichLimitError,
                instance: new RichLimitError('rich limit', 'utf8_bytes', 200000, 100000),
            },
            {
                name: 'RichValidationError',
                ctor: RichValidationError,
                instance: new RichValidationError('rich validation'),
            },
        ] as const;

        for (const subject of entries) {
            expect(subject.instance instanceof Error).toBe(true);
            expect(subject.instance instanceof TeleframeError).toBe(true);
            expect(subject.instance instanceof subject.ctor).toBe(true);

            for (const other of entries) {
                if (other.ctor === TeleframeError || other.ctor === subject.ctor) {
                    continue;
                }
                expect(subject.instance instanceof other.ctor).toBe(false);
            }
        }
    });

    it('supports cross-realm brand matching only for its own subclass symbol', () => {
        const fakeSecurityCopy = {
            [Symbol.for('teleframe.error')]: true,
            [Symbol.for('teleframe.error.security')]: true,
            message: 'copy',
        };
        expect(fakeSecurityCopy instanceof TeleframeError).toBe(true);
        expect(fakeSecurityCopy instanceof TelegramSecurityError).toBe(true);
        expect(fakeSecurityCopy instanceof TelegramValidationError).toBe(false);
        expect(fakeSecurityCopy instanceof TelegramLimitError).toBe(false);
        expect(fakeSecurityCopy instanceof TelegramNestingError).toBe(false);
        expect(fakeSecurityCopy instanceof RichLimitError).toBe(false);
        expect(fakeSecurityCopy instanceof RichValidationError).toBe(false);
    });
});
