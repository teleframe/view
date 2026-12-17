/**
 * @fileoverview Single-pass zero-clone compiler from Telegram JSX trees to text and MessageEntity[]
 * @module @teleframe/view/native/entities/compiler
 */

import { assertFiniteNumber, isThenable, TeleframeError, TelegramValidationError } from '@core';
import { RAW_HTML_TYPE } from '../components/raw-html/index.ts';
import { normalizeInteger, validateCodeLanguage } from '../sanitizer/index.ts';
import type { NativeRenderable } from '../tags/base.ts';
import { stripTelegramHtml } from '../validation/limits.ts';
import {
    checkNestingFlags,
    enterNestingFlags,
    getNestingPathBase,
    NEST_CODE,
    popNestingPath,
    pushNestingPath,
    resolveElementTag,
    restoreNestingPathBase,
} from '../validation/rules.ts';
import { buildTagEntityObject, isEntityTag } from './tag-entity.ts';
import type { MessageEntity, PreMessageEntity, RenderResult } from './types.ts';

const MAX_DEPTH = 64;

const throwRecursionError = (depth: number): never => {
    throw new TeleframeError(
        `Maximum component resolution depth (${MAX_DEPTH}) exceeded. Check for recursive components or circular arrays.`,
        { scope: 'TeleFrame', code: 'RECURSION', depth, actual: depth, limit: MAX_DEPTH },
    );
};

const throwAsyncError = (): never => {
    throw new TelegramValidationError(
        'Async function components are not supported. Await async data before calling render().',
    );
};

/**
 * Compiles a JSX/functional element tree directly into `{ text, entities }` in a single pass.
 *
 * Uses inline component evaluation, numeric bitmask nesting validation, and pre-order entity
 * slot reservation so `entities` is emitted in `(offset ASC, length DESC, depth ASC)` order
 * without intermediate tree cloning or sorting.
 */
export const compileToEntities = (tree: NativeRenderable): RenderResult => {
    let text = '';
    const entities: MessageEntity[] = [];
    const pathBase = getNestingPathBase();

    const traverse = (node: unknown, flags: number, depth: number): void => {
        if (depth > MAX_DEPTH) {
            throwRecursionError(depth);
        }

        if (node === null || node === undefined || typeof node === 'boolean') return;

        if (typeof node === 'string') {
            text += node;
            return;
        }

        if (typeof node === 'number') {
            text += String(assertFiniteNumber(node));
            return;
        }

        if (typeof node === 'bigint') {
            text += String(node);
            return;
        }

        if (Array.isArray(node)) {
            for (let i = 0; i < node.length; i++) {
                traverse(node[i], flags, depth + 1);
            }
            return;
        }

        if (isThenable(node)) {
            throwAsyncError();
        }

        if (typeof node === 'object' && 'type' in (node as Record<string, unknown>)) {
            const element = node as { type: unknown; props?: Record<string, unknown> };

            if (typeof element.type === 'function') {
                const evaluated = (element.type as (p: unknown) => unknown)(element.props ?? {});
                if (isThenable(evaluated)) {
                    throwAsyncError();
                }
                traverse(evaluated, flags, depth + 1);
                return;
            }

            if (element.type === RAW_HTML_TYPE) {
                pushNestingPath('unknown');
                checkNestingFlags('unknown', flags, pathBase);
                popNestingPath();
                text += stripTelegramHtml(String(element.props?.html ?? ''));
                return;
            }

            if (typeof element.type === 'string') {
                const tag = element.type.toLowerCase();
                const props = element.props ?? {};
                const resolvedTag = resolveElementTag(tag, props);

                pushNestingPath(resolvedTag);
                checkNestingFlags(resolvedTag, flags, pathBase);

                if (tag === 'br') {
                    text += '\n'.repeat(normalizeInteger(props.count ?? props.lines, 1, 1, 100));
                    popNestingPath();
                    return;
                }

                const nextFlags = enterNestingFlags(flags, resolvedTag);

                if (tag === 'pre' || tag === 'codeblock') {
                    let language = props.language;
                    let preChildren = props.children;
                    let innerDepth = depth + 1;

                    while (
                        preChildren &&
                        typeof preChildren === 'object' &&
                        'type' in (preChildren as Record<string, unknown>) &&
                        typeof (preChildren as { type: unknown }).type === 'function'
                    ) {
                        if (innerDepth > MAX_DEPTH) throwRecursionError(innerDepth);
                        const fnEl = preChildren as {
                            type: (p: unknown) => unknown;
                            props?: Record<string, unknown>;
                        };
                        const evaluated = fnEl.type(fnEl.props ?? {});
                        if (isThenable(evaluated)) throwAsyncError();
                        preChildren = evaluated;
                        innerDepth++;
                    }

                    let unwrappedCode = false;
                    if (
                        preChildren &&
                        typeof preChildren === 'object' &&
                        'type' in (preChildren as Record<string, unknown>)
                    ) {
                        const inner = preChildren as {
                            type: unknown;
                            props?: Record<string, unknown>;
                        };
                        if (inner.type === 'code' || inner.type === 'mono') {
                            const cp = inner.props ?? {};
                            const cls = (cp.class ?? cp.className) as string | undefined;
                            if (typeof cls === 'string' && cls.startsWith('language-')) {
                                language = cls.slice('language-'.length);
                            } else if (cp.language !== undefined && cp.language !== null) {
                                language = cp.language;
                            }
                            preChildren = cp.children;
                            unwrappedCode = true;
                        }
                    }

                    const validatedLanguage = validateCodeLanguage(language);
                    const preStart = text.length;
                    const slot = entities.length;
                    entities.push(null as unknown as MessageEntity);

                    if (unwrappedCode) {
                        pushNestingPath('code');
                        checkNestingFlags('code', nextFlags, pathBase);
                        traverse(preChildren, nextFlags | NEST_CODE, innerDepth + 1);
                        popNestingPath();
                    } else {
                        traverse(preChildren, nextFlags, innerDepth);
                    }

                    const preLen = text.length - preStart;
                    if (preLen > 0) {
                        const preEnt: PreMessageEntity = {
                            type: 'pre',
                            offset: preStart,
                            length: preLen,
                        };
                        if (validatedLanguage) {
                            preEnt.language = validatedLanguage;
                        }
                        entities[slot] = preEnt;
                    } else {
                        entities.pop();
                    }

                    popNestingPath();
                    return;
                }

                if (isEntityTag(tag, props)) {
                    const startOffset = text.length;
                    const slot = entities.length;
                    entities.push(null as unknown as MessageEntity);
                    traverse(props.children, nextFlags, depth + 1);
                    const length = text.length - startOffset;
                    if (length > 0) {
                        const entity = buildTagEntityObject(tag, props, startOffset, length);
                        if (entity !== undefined) {
                            entities[slot] = entity;
                        } else {
                            entities.pop();
                        }
                    } else {
                        entities.pop();
                    }
                } else {
                    traverse(props.children, nextFlags, depth + 1);
                }

                popNestingPath();
            }
        }
    };

    try {
        traverse(tree, 0, 0);
    } finally {
        restoreNestingPathBase(pathBase);
    }

    return { text, entities };
};
