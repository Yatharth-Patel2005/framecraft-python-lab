"""Run with python tests/check_lessons.py after installing requirements and Node.js."""
import json
import subprocess
from pathlib import Path

root = Path(__file__).resolve().parents[1]
source = (root / "public/exercises/lessons.js").read_text(encoding="utf-8")
export = """
console.log(JSON.stringify(lessons.map((lesson,i) => ({
  lesson, setup:starter(i), topic:tracks[track(i)], difficulty:level(i)
}))));
"""
cases = json.loads(subprocess.check_output(["node", "-"], input=source + export, text=True))
titles = set()
for number, case in enumerate(cases, 1):
    title, context, task, hint1, hint2, answer, steps, check, *_ = case["lesson"]
    if not all((title, context, task, hint1, hint2, answer, steps, check,
                case["topic"], case["difficulty"])) or title in titles:
        raise ValueError(f"Duplicate title or incomplete exercise {number}: {title}")
    titles.add(title)
    namespace = {}
    try:
        exec(case["setup"], namespace)
        exec(answer, namespace)
        if not eval(check, namespace):
            raise ValueError("Reference answer failed its own check")
    except Exception as exc:
        raise RuntimeError(f"Exercise {number}: {title}") from exc
print(f"Checked {len(cases)} exercises.")
