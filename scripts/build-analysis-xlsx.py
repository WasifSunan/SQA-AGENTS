#!/usr/bin/env python3
"""Build the requirements-analysis Excel workbook from qa-doc-analyst's requirements.json.

Usage:
    build-analysis-xlsx.py <requirements.json> [--app NAME] [--owner NAME] [--config qa-config.json] [--out PATH]

App name / owner: --app/--owner, else qa-config.json (app_name, report_owner), else the first
source document's file name / "QA Team".
Default output: <dir of requirements.json>/<AppName>_Requirements_Analysis_<YYYY-MM-DD>.xlsx

Sheets: Summary, Requirements, Gaps & Ambiguities, Test Cases, Traceability Matrix, Bug Tracker.
"""
import argparse, collections, datetime, json, pathlib, re, sys

try:
    from openpyxl import Workbook
    from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
    from openpyxl.utils import get_column_letter
    from openpyxl.worksheet.datavalidation import DataValidation
except ImportError:
    sys.exit("openpyxl is not installed. Run: pip install openpyxl")

BUG_COLUMNS = [
    "ID", "Date", "Module", "Submodule", "Issue Type", "Severity", "Score", "Confidence", "QA Status",
    "Issue", "Attachment", "QA Test Iteration", "Last Tested Date", "QA comment1", "QA comment2",
    "Environment", "Build / APK Version", "Assigned Dev", "Dev Status", "Dev Comment", "Dev Fix Date",
    "Fix Version", "Fix Iteration",
]  # must match qa-reporter's 23-column Bug Tracker

HEAD_FILL = PatternFill("solid", fgColor="1F4E78")
HEAD_FONT = Font(bold=True, color="FFFFFF")
THIN = Side(style="thin", color="BFBFBF")
BORDER = Border(left=THIN, right=THIN, top=THIN, bottom=THIN)
WRAP = Alignment(wrap_text=True, vertical="top")
COLOURS = {
    "positive": "E2EFDA", "negative": "FCE4D6", "security": "F8CBAD",
    "High": "F8CBAD", "Medium": "FFF2CC", "Low": "E2EFDA",
    "Covered": "E2EFDA", "NOT COVERED": "FF7C80",
}


def split_ids(value, prefix):
    """'REQ-001, REQ-002 ...' -> ['REQ-001', 'REQ-002']; also expands 'REQ-003 to REQ-005'."""
    text = value if isinstance(value, str) else ", ".join(value or [])
    ids = re.findall(rf"{prefix}-\d+", text)
    for a, b in re.findall(rf"{prefix}-(\d+)\s*(?:to|-|–)\s*{prefix}-(\d+)", text):
        width = len(a)
        ids += [f"{prefix}-{n:0{width}d}" for n in range(int(a), int(b) + 1)]
    return list(dict.fromkeys(ids))


def table(ws, headers, rows, widths, colour_cols=()):
    ws.append(headers)
    for c in ws[1]:
        c.fill, c.font, c.border = HEAD_FILL, HEAD_FONT, BORDER
        c.alignment = Alignment(wrap_text=True, vertical="center")
    for r in rows:
        ws.append(r)
    for row in ws.iter_rows(min_row=2):
        for c in row:
            c.alignment, c.border = WRAP, BORDER
        for i in colour_cols:
            if row[i].value in COLOURS:
                row[i].fill = PatternFill("solid", fgColor=COLOURS[row[i].value])
    for i, w in enumerate(widths, 1):
        ws.column_dimensions[get_column_letter(i)].width = w
    ws.freeze_panes = "A2"
    ws.auto_filter.ref = f"A1:{get_column_letter(len(headers))}{max(ws.max_row, 2)}"


def dropdown(ws, col, options, rows):
    dv = DataValidation(type="list", formula1='"' + ",".join(options) + '"', allow_blank=True)
    ws.add_data_validation(dv)
    dv.add(f"{col}2:{col}{max(rows + 1, 2)}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("json")
    ap.add_argument("--app")
    ap.add_argument("--owner")
    ap.add_argument("--config", default="qa-config.json")
    ap.add_argument("--out")
    a = ap.parse_args()

    src = pathlib.Path(a.json)
    d = json.loads(src.read_text())
    R, G, S = d.get("requirements", []), d.get("gaps", []), d.get("scenarios", [])
    docs = d.get("source_documents", [])
    cfg = {}
    if pathlib.Path(a.config).is_file():
        cfg = json.loads(pathlib.Path(a.config).read_text())
    app = a.app or cfg.get("app_name") or (pathlib.Path(docs[0]).stem.split("_")[0] if docs else "App")
    owner = a.owner or cfg.get("report_owner") or "QA Team"
    today = datetime.date.today().isoformat()
    safe = re.sub(r"[^\w-]+", "_", app).strip("_")
    out = pathlib.Path(a.out) if a.out else src.parent / f"{safe}_Requirements_Analysis_{today}.xlsx"

    req_ids = {r["id"] for r in R}
    req_module = {r["id"]: r.get("module", "") for r in R}
    cov = collections.defaultdict(list)
    for s in S:
        for rid in split_ids(s.get("req", ""), "REQ"):
            cov[rid].append(s["id"])
    gaps_by_req = collections.defaultdict(list)
    for g in G:
        for rid in split_ids(g.get("related_req", ""), "REQ"):
            gaps_by_req[rid].append(g["id"])
    unknown_refs = sorted({rid for rid in cov if rid not in req_ids})

    def tc_module(s):
        ids = split_ids(s.get("req", ""), "REQ")
        return req_module.get(ids[0], "") if ids else ""

    def gap_module(g):
        if g.get("module"):
            return g["module"]
        ids = split_ids(g.get("related_req", ""), "REQ")
        return req_module.get(ids[0], "") if ids else ""

    wb = Workbook()

    # Summary
    ws = wb.active
    ws.title = "Summary"
    ws["A1"] = f"QA Observation Report by {owner}"
    ws["A1"].font = Font(bold=True, size=16, color="1F4E78")
    ws["A2"] = app
    ws["A2"].font = Font(bold=True, size=13)
    ws["A3"] = f"Requirements analysis - {today}"
    ws["A4"] = "Source: " + "; ".join(pathlib.Path(p).name for p in docs)
    kinds = collections.Counter(s.get("kind", "") for s in S)
    uncovered = [r["id"] for r in R if not cov.get(r["id"])]
    metrics = [
        ("Requirements", len(R)), ("Gaps / ambiguities", len(G)), ("Test scenarios", len(S)),
        ("  Positive", kinds["positive"]), ("  Negative", kinds["negative"]), ("  Security", kinds["security"]),
        ("Requirements with no scenario", len(uncovered)),
    ]
    row = 6
    for j, h in enumerate(["Metric", "Count"], 1):
        c = ws.cell(row, j, h)
        c.fill, c.font = HEAD_FILL, HEAD_FONT
    for k, v in metrics:
        row += 1
        ws.cell(row, 1, k).border = BORDER
        ws.cell(row, 2, v).border = BORDER
    if uncovered:
        ws.cell(row, 2).fill = PatternFill("solid", fgColor=COLOURS["NOT COVERED"])

    mods = collections.OrderedDict()
    blank = lambda: {"req": 0, "High": 0, "Medium": 0, "Low": 0, "gap": 0, "tc": 0}
    for r in R:
        m = mods.setdefault(r.get("module", "") or "Unassigned", blank())
        m["req"] += 1
        p = r.get("priority", "")
        if p in m:
            m[p] += 1
    for g in G:
        mods.setdefault(gap_module(g) or "Unassigned", blank())["gap"] += 1
    for s in S:
        mods.setdefault(tc_module(s) or "Unassigned", blank())["tc"] += 1
    row += 2
    for j, h in enumerate(["Module", "Requirements", "High", "Medium", "Low", "Gaps", "Test scenarios"], 1):
        c = ws.cell(row, j, h)
        c.fill, c.font = HEAD_FILL, HEAD_FONT
    for name, v in mods.items():
        row += 1
        for j, val in enumerate([name, v["req"], v["High"], v["Medium"], v["Low"], v["gap"], v["tc"]], 1):
            ws.cell(row, j, val).border = BORDER

    row += 2
    ws.cell(row, 1, "Top gaps for the product owner").font = Font(bold=True, size=12)
    for g in G[:10]:
        row += 1
        ws.cell(row, 1, g["id"]).alignment = WRAP
        c = ws.cell(row, 2, g.get("question", ""))
        c.alignment = WRAP
        ws.merge_cells(start_row=row, start_column=2, end_row=row, end_column=7)
        ws.row_dimensions[row].height = 48
    if unknown_refs:
        row += 2
        ws.cell(row, 1, "Warning: scenarios reference unknown requirement IDs: " + ", ".join(unknown_refs)).font = Font(color="C00000")
    ws.column_dimensions["A"].width = 34
    for col in "BCDEFG":
        ws.column_dimensions[col].width = 16

    # Requirements
    table(wb.create_sheet("Requirements"),
          ["ID", "Module", "Type", "Requirement", "Priority", "Source", "Linked scenarios", "Coverage"],
          [[r["id"], r.get("module", ""), r.get("type", ""), r.get("text", ""), r.get("priority", ""),
            r.get("source", ""), ", ".join(cov.get(r["id"], [])), "Covered" if cov.get(r["id"]) else "NOT COVERED"]
           for r in R],
          [10, 22, 14, 70, 10, 22, 30, 13], colour_cols=(4, 7))

    # Gaps
    wsg = wb.create_sheet("Gaps & Ambiguities")
    table(wsg, ["ID", "Module", "Related requirements", "Question for product owner", "Impact", "Status", "PO answer"],
          [[g["id"], gap_module(g), g.get("related_req", "") if isinstance(g.get("related_req"), str)
            else ", ".join(g.get("related_req") or []), g.get("question", ""), g.get("impact", ""), "Open", ""] for g in G],
          [10, 22, 22, 70, 45, 11, 40])
    dropdown(wsg, "F", ["Open", "Answered", "Closed"], len(G))

    # Test cases
    wst = wb.create_sheet("Test Cases")

    def steps(v):
        return "\n".join(f"{i}. {x}" for i, x in enumerate(v, 1)) if isinstance(v, list) else (v or "")

    table(wst, ["TC ID", "Requirement", "Module", "Type", "Title", "Preconditions", "Steps", "Expected result",
                "Actual result", "Status", "Bug ID", "Remarks"],
          [[s["id"], s.get("req", ""), tc_module(s), s.get("kind", ""), s.get("title", ""), s.get("preconditions", ""),
            steps(s.get("steps")), s.get("expected", ""), "", "Not Run", "", ""] for s in S],
          [9, 12, 20, 10, 40, 30, 50, 45, 30, 11, 10, 20], colour_cols=(3,))
    dropdown(wst, "J", ["Not Run", "Pass", "Fail", "Blocked", "N/A"], len(S))

    # Traceability
    table(wb.create_sheet("Traceability Matrix"),
          ["Requirement", "Module", "Priority", "Requirement text", "# Scenarios", "Scenario IDs", "Related gaps", "Coverage"],
          [[r["id"], r.get("module", ""), r.get("priority", ""), r.get("text", ""), len(cov.get(r["id"], [])),
            ", ".join(cov.get(r["id"], [])), ", ".join(gaps_by_req.get(r["id"], [])),
            "Covered" if cov.get(r["id"]) else "NOT COVERED"] for r in R],
          [10, 22, 10, 60, 11, 40, 20, 13], colour_cols=(2, 7))

    # Bug tracker (empty, same columns as qa-reporter)
    table(wb.create_sheet("Bug Tracker"), BUG_COLUMNS, [],
          [9, 12, 18, 18, 12, 10, 8, 12, 11, 50, 25, 10, 13, 30, 20, 14, 16, 14, 12, 25, 13, 12, 11])

    out.parent.mkdir(parents=True, exist_ok=True)
    wb.save(out)
    print(out)
    print(f"requirements={len(R)} gaps={len(G)} scenarios={len(S)} uncovered={len(uncovered)}"
          + (f" unknown_req_refs={','.join(unknown_refs)}" if unknown_refs else ""))


if __name__ == "__main__":
    main()
