#!/usr/bin/env python3
"""محلل بيانات CSV أوفلاين وتوليد تقارير Markdown — رخصة MIT (منصة فُلك)"""

import csv
import json
import sys
from pathlib import Path
from statistics import mean


def analyze_csv(csv_path: Path) -> dict:
    with csv_path.open("r", encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)
        rows = list(reader)
        headers = reader.fieldnames or []

    numeric_summary = {}
    for col in headers:
        values = []
        for row in rows:
            raw = (row.get(col) or "").strip()
            try:
                values.append(float(raw))
            except ValueError:
                pass
        if values:
            numeric_summary[col] = {
                "count": len(values),
                "min": min(values),
                "max": max(values),
                "avg": round(mean(values), 3),
                "sum": round(sum(values), 3),
            }

    return {
        "file": csv_path.name,
        "total_rows": len(rows),
        "columns": headers,
        "numeric_summary": numeric_summary,
    }


def to_markdown(report: dict) -> str:
    lines = [
        f"# تقرير تحليل البيانات: `{report['file']}`",
        f"- **عدد الصفوف:** {report['total_rows']}",
        f"- **الأعمدة:** {', '.join(report['columns'])}",
        "",
        "## الملخص الإحصائي للأعمدة الرقمية",
        "| العمود | العدد | الأدنى | الأعلى | المتوسط | المجموع |",
        "| :--- | ---: | ---: | ---: | ---: | ---: |",
    ]
    for col, stats in report["numeric_summary"].items():
        lines.append(
            f"| {col} | {stats['count']} | {stats['min']} | {stats['max']} | {stats['avg']} | {stats['sum']} |"
        )
    return "\n".join(lines) + "\n"


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python3 arabic_csv_pdf_analyzer.py <data.csv>")
        sys.exit(1)
    target = Path(sys.argv[1])
    res = analyze_csv(target)
    print(to_markdown(res))
    out_json = target.with_suffix(".summary.json")
    out_json.write_text(json.dumps(res, ensure_ascii=False, indent=2), encoding="utf-8")
