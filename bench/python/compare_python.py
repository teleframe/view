#!/usr/bin/env python3
"""Cross-ecosystem Python benchmark suite mirroring W1-W4 from suite-competitors.tsx.

Measures:
  - aiogram.utils.formatting (ENTITIES & HTML) if installed
  - jinja2 autoescaped Template (HTML) if installed
  - Python stdlib html.escape + f-string (HTML baseline)

Supports `--json` for machine-readable output consumed by bench/src/run-python.ts.
"""

from __future__ import annotations

import html
import json
import statistics
import sys
import time
from typing import Any, Callable

try:
    import aiogram
    from aiogram.utils.formatting import (
        BlockQuote,
        Bold,
        Code,
        Italic,
        Pre,
        Text,
        TextLink,
        as_list,
    )

    HAS_AIOGRAM = True
    AIOGRAM_VERSION: str | None = getattr(aiogram, "__version__", "unknown")
except Exception:
    HAS_AIOGRAM = False
    AIOGRAM_VERSION = None

try:
    import jinja2

    HAS_JINJA2 = True
    JINJA2_VERSION: str | None = getattr(jinja2, "__version__", "unknown")
except Exception:
    HAS_JINJA2 = False
    JINJA2_VERSION = None


UNSAFE_NAME = 'John & Co <Dev> "VIP"'
EMOJI = "🚀"
UNSAFE_URL = "https://ops.example.com/deploys/42?env=prod&mode=canary"
UNSAFE_CODE = 'x < y && y > 0 ? "ok" : \'err\''

LIST_ITEMS = [
    {
        "id": idx + 1,
        "key": f"svc_{idx}_<prod>&{idx}",
        "status": "healthy" if idx % 3 == 0 else ("canary <1>" if idx % 3 == 1 else "idle & warm"),
    }
    for idx in range(50)
]

XSS_STRESS = (
    f'{EMOJI} {UNSAFE_NAME} <script>alert("xss&1")</script> & \'quoted\' > raw ' * 18
)

_sink = 0


def consume(value: Any) -> None:
    global _sink
    if isinstance(value, str):
        _sink += len(value)
    elif isinstance(value, tuple):
        text, entities = value
        _sink += len(text) + len(entities)
    elif isinstance(value, dict):
        _sink += len(value.get("text", "")) + len(value.get("entities", ()))


def measure(
    workload: str,
    library: str,
    mode: str,
    fn: Callable[[], Any],
    iterations: int = 3000,
    rounds: int = 7,
) -> dict[str, Any]:
    warmup = min(iterations // 4, 1500)
    for _ in range(warmup):
        consume(fn())

    round_micros: list[float] = []
    for _ in range(rounds):
        start_ns = time.perf_counter_ns()
        for _ in range(iterations):
            consume(fn())
        elapsed_ns = time.perf_counter_ns() - start_ns
        round_micros.append(elapsed_ns / 1000.0 / iterations)

    median_micros = statistics.median(round_micros)
    min_micros = min(round_micros)
    max_micros = max(round_micros)
    ops_per_sec = round(1_000_000.0 / median_micros) if median_micros > 0 else 0

    return {
        "workload": workload,
        "library": library,
        "mode": mode,
        "iterations": iterations,
        "rounds": rounds,
        "opsPerSec": ops_per_sec,
        "medianMicros": round(median_micros, 4),
        "minMicros": round(min_micros, 4),
        "maxMicros": round(max_micros, 4),
    }


def assert_html(label: str, output: str, expected: str) -> None:
    if expected not in output:
        raise AssertionError(f"{label}: expected {expected!r} in output")
    if "<script>" in output or "<Dev>" in output:
        raise AssertionError(f"{label}: unescaped tag detected")


def assert_entities(label: str, result: tuple[str, list[Any]], expected: str) -> None:
    text, entities = result
    if expected not in text:
        raise AssertionError(f"{label}: expected {expected!r} in text")
    if not entities:
        raise AssertionError(f"{label}: expected non-empty entities")


def run_all() -> dict[str, Any]:
    results: list[dict[str, Any]] = []
    seq = 0

    def next_seq() -> int:
        nonlocal seq
        seq += 1
        return seq

    # Pre-compiled jinja2 templates (standard production usage)
    if HAS_JINJA2:
        env = jinja2.Environment(autoescape=True)
        t_w1 = env.from_string(
            "{{ emoji }} <b>Hello {{ name }}</b> — <i>order #{{ n }}</i> ( <code>tok_{{ n }}</code>)"
        )
        t_w2 = env.from_string(
            "<b>{{ emoji }} Deploy #{{ n }} — {{ name }}</b>\n"
            "Service: <code>api-gw-{{ n }}</code> | Env: <b>prod</b>\n"
            "Status: <i>canary healthy (p95 14ms)</i>\n"
            'Links: <a href="{{ url }}">Dashboard</a> · <a href="https://status.example.com">Status</a>\n'
            "<blockquote>Owner: <b>{{ name }}</b> | Sha: <code>9f4c2e1</code></blockquote>\n"
            '<pre><code class="language-ts">{{ code }}</code></pre>'
        )
        t_w3 = env.from_string(
            "{% for item in items %}• <b>#{{ item.id }}</b> <code>{{ item.key }}</code> <i>{{ item.status }}</i>\n{% endfor %}"
        )
        t_w4 = env.from_string("<b>{{ text }}</b> <i>{{ emoji }}</i>")

    # ---- W1: Simple Notification ----
    w1_name = "W1: Simple Notification"
    if HAS_AIOGRAM:

        def w1_aiogram_entities() -> tuple[str, list[Any]]:
            n = next_seq()
            node = Text(
                f"{EMOJI} ",
                Bold(f"Hello {UNSAFE_NAME}"),
                " — ",
                Italic(f"order #{n}"),
                " ( ",
                Code(f"tok_{n}"),
                ")",
            )
            return node.render()

        assert_entities("W1 aiogram", w1_aiogram_entities(), UNSAFE_NAME)
        results.append(measure(w1_name, "aiogram.utils.formatting", "ENTITIES", w1_aiogram_entities, 4000))

    if HAS_JINJA2:

        def w1_jinja() -> str:
            n = next_seq()
            return t_w1.render(emoji=EMOJI, name=UNSAFE_NAME, n=n)

        assert_html("W1 jinja2", w1_jinja(), "John &amp; Co &lt;Dev&gt;")
        results.append(measure(w1_name, "jinja2 (autoescape)", "HTML", w1_jinja, 4000))

    def w1_stdlib() -> str:
        n = next_seq()
        return (
            f"{EMOJI} <b>{html.escape(f'Hello {UNSAFE_NAME}')}</b> — "
            f"<i>order #{n}</i> ( <code>tok_{n}</code>)"
        )

    assert_html("W1 html.escape", w1_stdlib(), "John &amp; Co &lt;Dev&gt;")
    results.append(measure(w1_name, "stdlib html.escape + f-string", "HTML", w1_stdlib, 8000))

    # ---- W2: Production Deploy Card ----
    w2_name = "W2: Production Deploy Card"
    if HAS_AIOGRAM:

        def w2_aiogram_entities() -> tuple[str, list[Any]]:
            n = next_seq()
            node = Text(
                Bold(f"{EMOJI} Deploy #{n} — {UNSAFE_NAME}"),
                "\nService: ",
                Code(f"api-gw-{n}"),
                " | Env: ",
                Bold("prod"),
                "\nStatus: ",
                Italic("canary healthy (p95 14ms)"),
                "\nLinks: ",
                TextLink("Dashboard", url=UNSAFE_URL),
                " · ",
                TextLink("Status", url="https://status.example.com"),
                "\n",
                BlockQuote("Owner: ", Bold(UNSAFE_NAME), " | Sha: ", Code("9f4c2e1")),
                "\n",
                Pre(UNSAFE_CODE, language="ts"),
            )
            return node.render()

        assert_entities("W2 aiogram", w2_aiogram_entities(), UNSAFE_NAME)
        results.append(measure(w2_name, "aiogram.utils.formatting", "ENTITIES", w2_aiogram_entities, 2500))

    if HAS_JINJA2:

        def w2_jinja() -> str:
            n = next_seq()
            return t_w2.render(
                emoji=EMOJI, n=n, name=UNSAFE_NAME, url=UNSAFE_URL, code=UNSAFE_CODE
            )

        assert_html("W2 jinja2", w2_jinja(), "John &amp; Co &lt;Dev&gt;")
        results.append(measure(w2_name, "jinja2 (autoescape)", "HTML", w2_jinja, 3000))

    def w2_stdlib() -> str:
        n = next_seq()
        esc_name = html.escape(UNSAFE_NAME)
        esc_url = html.escape(UNSAFE_URL, quote=True)
        esc_code = html.escape(UNSAFE_CODE)
        return (
            f"<b>{EMOJI} Deploy #{n} — {esc_name}</b>\n"
            f"Service: <code>api-gw-{n}</code> | Env: <b>prod</b>\n"
            "Status: <i>canary healthy (p95 14ms)</i>\n"
            f'Links: <a href="{esc_url}">Dashboard</a> · <a href="https://status.example.com">Status</a>\n'
            f"<blockquote>Owner: <b>{esc_name}</b> | Sha: <code>9f4c2e1</code></blockquote>\n"
            f'<pre><code class="language-ts">{esc_code}</code></pre>'
        )

    assert_html("W2 html.escape", w2_stdlib(), "John &amp; Co &lt;Dev&gt;")
    results.append(measure(w2_name, "stdlib html.escape + f-string", "HTML", w2_stdlib, 6000))

    # ---- W3: 50-Item Dynamic List ----
    w3_name = "W3: 50-Item Dynamic List"
    if HAS_AIOGRAM:

        def w3_aiogram_entities() -> tuple[str, list[Any]]:
            node = as_list(
                *[
                    Text(
                        "• ",
                        Bold(f"#{item['id']}"),
                        " ",
                        Code(item["key"]),
                        " ",
                        Italic(item["status"]),
                    )
                    for item in LIST_ITEMS
                ]
            )
            return node.render()

        assert_entities("W3 aiogram", w3_aiogram_entities(), "svc_49_<prod>&49")
        results.append(measure(w3_name, "aiogram.utils.formatting", "ENTITIES", w3_aiogram_entities, 600))

    if HAS_JINJA2:

        def w3_jinja() -> str:
            return t_w3.render(items=LIST_ITEMS)

        assert_html("W3 jinja2", w3_jinja(), "svc_49_&lt;prod&gt;&amp;49")
        results.append(measure(w3_name, "jinja2 (autoescape)", "HTML", w3_jinja, 1000))

    def w3_stdlib() -> str:
        return "".join(
            f"• <b>#{item['id']}</b> <code>{html.escape(item['key'])}</code> <i>{html.escape(item['status'])}</i>\n"
            for item in LIST_ITEMS
        )

    assert_html("W3 html.escape", w3_stdlib(), "svc_49_&lt;prod&gt;&amp;49")
    results.append(measure(w3_name, "stdlib html.escape + f-string", "HTML", w3_stdlib, 2500))

    # ---- W4: Heavy XSS / Escaping Stress ----
    w4_name = "W4: Heavy XSS / Escaping Stress"
    if HAS_AIOGRAM:

        def w4_aiogram_entities() -> tuple[str, list[Any]]:
            node = Text(Bold(XSS_STRESS), " ", Italic(EMOJI))
            return node.render()

        assert_entities("W4 aiogram", w4_aiogram_entities(), '<script>alert("xss&1")</script>')
        results.append(measure(w4_name, "aiogram.utils.formatting", "ENTITIES", w4_aiogram_entities, 3000))

    if HAS_JINJA2:

        def w4_jinja() -> str:
            return t_w4.render(text=XSS_STRESS, emoji=EMOJI)

        assert_html("W4 jinja2", w4_jinja(), "&lt;script&gt;")
        results.append(measure(w4_name, "jinja2 (autoescape)", "HTML", w4_jinja, 3000))

    def w4_stdlib() -> str:
        return f"<b>{html.escape(XSS_STRESS)}</b> <i>{html.escape(EMOJI)}</i>"

    assert_html("W4 html.escape", w4_stdlib(), "&lt;script&gt;")
    results.append(measure(w4_name, "stdlib html.escape + f-string", "HTML", w4_stdlib, 8000))

    return {
        "python_version": sys.version.split()[0],
        "packages": {
            "aiogram": AIOGRAM_VERSION,
            "jinja2": JINJA2_VERSION,
        },
        "results": results,
        "sink": _sink,
    }


def main() -> None:
    payload = run_all()
    if "--json" in sys.argv:
        print(json.dumps(payload))
        return

    print(
        f"Python {payload['python_version']} | aiogram={payload['packages']['aiogram']} | jinja2={payload['packages']['jinja2']}"
    )
    print("-" * 100)
    print(f"{'Workload':<32} | {'Library':<30} | {'Mode':<8} | {'μs/op':>10} | {'ops/s':>12}")
    print("-" * 100)
    for row in payload["results"]:
        print(
            f"{row['workload']:<32} | {row['library']:<30} | {row['mode']:<8} | "
            f"{row['medianMicros']:>10.2f} | {row['opsPerSec']:>12,}"
        )


if __name__ == "__main__":
    main()
