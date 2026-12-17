/**
 * @fileoverview Throttled, diff-aware streaming draft controller for @teleframe/view/rich/helpers.
 * @module @teleframe/view/rich/helpers/stream
 */

import { render, renderFinal } from '../render.ts';
import type { InputRichMessage } from '../types/index.ts';
import { isSameRichMessage } from './diff.ts';

/** Configuration options for `createRichDraftStream()`. */
export interface RichDraftStreamOptions {
    /** Positive integer identifier for the draft stream (random 32-bit integer if omitted) */
    draftId?: number;
    /** Minimum interval in milliseconds between consecutive draft sends (default: `700`) */
    minIntervalMs?: number;
    /** Callback invoked to deliver a compiled draft `InputRichMessage` */
    sendDraft: (draftId: number, payload: InputRichMessage) => Promise<unknown>;
    /** Callback invoked by `complete()` to deliver the final `InputRichMessage` (without `<Thinking>`) */
    sendFinal: (payload: InputRichMessage) => Promise<unknown>;
}

/** Controller returned by `createRichDraftStream()` for throttled draft streaming and finalization. */
export interface RichDraftStreamController {
    /** Stable identifier passed to `sendDraft()` for every update in this stream */
    readonly draftId: number;
    /**
     * Renders `node` with `{ draft: true }` and sends it via `sendDraft()` unless it equals
     * the last sent draft or falls within `minIntervalMs` of the previous send.
     *
     * @param node - JSX element, array, primitive, or functional tree
     * @returns `true` when the draft was sent, `false` when deduplicated or throttled
     */
    update(node: unknown): Promise<boolean>;
    /**
     * Compiles `node` with `renderFinal()` (stripping `<Thinking>` blocks automatically)
     * and delivers it via `sendFinal()`.
     *
     * @param node - Final JSX element, array, primitive, or functional tree
     * @returns Promise resolving to the value returned by `sendFinal()`
     */
    complete(node: unknown): Promise<unknown>;
}

const DEFAULT_MIN_INTERVAL_MS = 700;

const createDraftId = (): number => Math.floor(Math.random() * 0x7fffffff) + 1;

/**
 * Creates a throttled, diff-aware streaming controller for Telegram Rich Message drafts.
 *
 * - `update(node)` compiles with `render(node, { draft: true })`, skips identical payloads
 *   using `isSameRichMessage()`, and throttles updates to `minIntervalMs` (default `700`).
 * - `complete(node)` compiles with `renderFinal(node)` (stripping `<Thinking>` blocks) and
 *   returns the result of `sendFinal(payload)`.
 *
 * @param options - Draft stream callbacks and optional `draftId` / `minIntervalMs`
 * @returns Controller exposing `draftId`, `update()`, and `complete()`
 */
export const createRichDraftStream = (
    options: RichDraftStreamOptions,
): RichDraftStreamController => {
    const draftId = options.draftId ?? createDraftId();
    const minIntervalMs = options.minIntervalMs ?? DEFAULT_MIN_INTERVAL_MS;
    let lastDraft: InputRichMessage | undefined;
    let lastSentAt = 0;

    return {
        get draftId(): number {
            return draftId;
        },

        async update(node: unknown): Promise<boolean> {
            const payload = render(node, { draft: true });
            if (isSameRichMessage(lastDraft, payload)) {
                return false;
            }
            const now = Date.now();
            if (lastSentAt > 0 && now - lastSentAt < minIntervalMs) {
                return false;
            }
            await options.sendDraft(draftId, payload);
            lastDraft = payload;
            lastSentAt = now;
            return true;
        },

        async complete(node: unknown): Promise<unknown> {
            const payload = renderFinal(node);
            return await options.sendFinal(payload);
        },
    };
};
