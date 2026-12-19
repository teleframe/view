/**
 * @fileoverview Interactive Rich button component (`<tg-button>`)
 * @module @teleframe/view/rich/components/buttons/button
 */

import { markTag } from '@core';
import type { RichButtonTagProps } from '../../jsx-types.ts';
import type { RichElement } from '../shared.ts';

/**
 * Interactive button inside a `<ButtonRow>` (`<tg-button>`).
 *
 * Key attributes:
 * - `type`: `'callback_data'` (default) | `'url'` | `'web_app'` | `'login_url'` | `'copy_text'` | `'switch_inline_query'` | `'switch_inline_query_current_chat'` | `'switch_inline_query_chosen_chat'` | `'disabled'`
 * - `style`: `'primary'` | `'success'` | `'danger'` | `'link'`
 * - `data`: payload (1-64 bytes) when `type="callback_data"`
 * - `url`: target link when `type="url"`, `"web_app"`, or `"login_url"`
 * - `text` / `copyText`: text copied to clipboard when `type="copy_text"`
 * - `query`: pre-filled inline query for `switch_inline_query*` types
 * - `forwardText`, `requestWriteAccess`: options for `type="login_url"`
 *
 * @example
 * ```tsx
 * <ButtonRow align="center">
 *     <Button type="callback_data" data="order:confirm" style="success">
 *         Confirm
 *     </Button>
 *     <Button type="url" url="https://example.com/docs" style="primary">
 *         Docs
 *     </Button>
 *     <Button type="copy_text" text="PROMO-2026" style="primary">
 *         Copy Code
 *     </Button>
 *     <Button type="web_app" url="https://app.example.com">
 *         Open App
 *     </Button>
 *     <Button type="disabled">Unavailable</Button>
 * </ButtonRow>
 * ```
 *
 * @param props - Button configuration and label (`children` or `text`)
 * @returns Rich element representing `<tg-button>`
 */
export function Button(props: RichButtonTagProps): RichElement {
    const { key, ...rest } = props ?? {};
    return {
        type: 'tg-button',
        props: rest,
        ...(key !== undefined ? { key } : {}),
    };
}

/**
 * Functional helper for `<Button>`.
 */
export const button = Button;
markTag(Button, 'tg-button');
