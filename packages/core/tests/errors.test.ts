import { describe, expect, it } from 'bun:test';
import { TeleframeError, TelegramSecurityError } from '../lib/errors';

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
});
