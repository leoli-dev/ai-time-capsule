"""Package only named project files. Validate the public copy and all exported records."""
import csv
import json
from pathlib import Path
from struct import unpack
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]
release = root / "release"
source = json.loads((release / "完整档案.json").read_text(encoding="utf-8"))
events = source["events"]
lookup = {e["id"]: e for e in events}
all_files = [
    "阅读说明.md", "AI-时间胶囊.html", "AI-时间胶囊-里程碑.png", "事件索引.csv",
    "圣诞帖核查.md", "圣诞帖核查.csv", "问题索引.md", "问题索引.csv",
    "编年索引.md", "完整档案.json", "出处索引.csv", "事件追踪.md", "事件追踪.csv",
]

assert (release / "AI-时间胶囊.html").read_bytes() == (root / "dist/index.html").read_bytes()
png = (release / "AI-时间胶囊-里程碑.png").read_bytes()
assert png.startswith(b"\x89PNG\r\n\x1a\n")
width, height = unpack(">II", png[16:24])
assert width == 1920 and height > 2600
with (release / "事件索引.csv").open(encoding="utf-8-sig", newline="") as stream:
    records = list(csv.reader(stream))
assert len(records) == len(events) + 1 and len(lookup) == len(events)
index = (release / "编年索引.md").read_text(encoding="utf-8")
for row, event in zip(records[1:], events):
    assert len(row) == 10 and row[0].replace("-", "") == event["date"]
    assert row[1:5] == [event["id"],event["title"],source["categories"][event["cat"]]["label"],event["org"]]
    assert row[5:9] == [event["status"],event["intro"],event["insight"],"、".join(event["tags"])]
    assert event["intro"] in index and event["insight"] in index
    for title, url in event["sources"]:
        assert title+" "+url in row[9]
        assert url.replace("(", "%28").replace(")", "%29") in index
group_by_id = {key: group['name'] for group in source['reportTypes'].values() for key in group['ids']}
with (release / '事件追踪.csv').open(encoding='utf-8-sig', newline='') as stream:
    report_table = list(csv.reader(stream))
report_md = (release / '事件追踪.md').read_text(encoding='utf-8')
expected_rows = [row for row in records[1:] if row[1] in group_by_id]
assert len(report_table) - 1 == len(group_by_id) == len(expected_rows)
for row, event_row in zip(report_table[1:],expected_rows):
    assert row[:4]+row[5:] == event_row and row[4] == group_by_id[row[1]]
    event = lookup[row[1]]
    assert event['intro'] in report_md and event['insight'] in report_md
    for _, url in event['sources']:
        assert url.replace("(", "%28").replace(")", "%29") in report_md
for story in source['series']:
    assert story['title'] in report_md and story['overview'] in report_md
    chart = story['graphic']
    assert chart['scope'] in report_md and chart['title'] in report_md
    assert lookup[chart['source']]['sources'][0][1] in report_md
    for step, caption in story['steps']:
        assert caption+'　'+lookup[step]['title'] in report_md
print("Compared",len(group_by_id),"tracked records and both timelines.")
def table(name):
    with (release / name).open(encoding="utf-8-sig", newline="") as f:
        return list(csv.reader(f))[1:]

def url_markdown(url):
    return url.replace("(", "%28").replace(")", "%29")

issues = source["issues"]
question_rows = table("问题索引.csv")
question_notes = (release / "问题索引.md").read_text(encoding="utf-8")
assert len(question_rows) == sum(len(q['ids']) for q in issues)
assert set(r[5] for r in question_rows) == set(lookup)
for row, (issue,key) in zip(question_rows, [(q,i) for q in issues for i in q["ids"]]):
    e = lookup[key]
    assert row[:4] == [source["fields"][issue["field"]]["name"],issue["id"],issue["title"],issue["intro"]]
    assert row[4].replace("-","") == e["date"] and row[5:8] == [key,e["title"],e["status"]]
    assert row[8].split("\n") == [url for title,url in e["sources"]]
    assert issue["title"] in question_notes and issue["intro"] in question_notes and e["title"] in question_notes
    for _,url in e["sources"]:
        assert url_markdown(url) in question_notes

review = source["christmas"]
notes = (release / "圣诞帖核查.md").read_text(encoding="utf-8")
claim_rows = table("圣诞帖核查.csv")
assert len(claim_rows) == len(review["claims"]) == 18
for r in review["postTrail"] + review["witnesses"]:
    assert lookup[r["id"]]["sources"][0][1] in notes
for key in review["contextFiles"]:
    assert lookup[key]["intro"] in notes
for row,claim in zip(claim_rows,review["claims"]):
    assert row[:5] == [claim["firm"],str(claim["n"]),claim["ask"],review["verdicts"][claim["state"]]["label"],claim["note"]]
    assert row[5].split("\n") == [lookup[i]["title"] for i in claim["ids"]]
    assert set(row[6].split("\n")) == {url for i in claim["ids"] for title,url in lookup[i]["sources"]}
    assert row[7:9] == [lookup[review["postTrail"][i]["id"]]["sources"][0][1] for i in (0,2)]
    assert row[9] == source["asOf"] and claim["ask"] in notes and claim["note"] in notes
    for url in row[6].split("\n"):
        assert url_markdown(url) in notes
print(f"Compared {len(issues)} questions and {len(question_rows)} references to events; verified all 18 Christmas claims.")
checks = source["linkChecks"]
assert all(any(checks["responses"][url]==200 for _,url in event["sources"]) for event in events)
chapters = {}
for topic in source["topics"]:
    for section in topic["chapters"]:
        for key in section["ids"]:
            chapters.setdefault(key, []).append(topic["title"] + " / " + section["title"])
with (release / "出处索引.csv").open(encoding="utf-8-sig", newline="") as stream:
    citations = list(csv.reader(stream))[1:]
assert len(citations) == sum(len(e["sources"]) for e in events)
expected = [(e, title, url) for e in events for title,url in e["sources"]]
for row, (event,title,url) in zip(citations,expected):
    assert len(row) == 9 and row[0].replace("-", "") == event["date"]
    assert row[1:6] == [event["id"],event["title"],title,url.split("/")[2],url]
    assert row[6:8] == ([checks["date"],str(checks["responses"][url])] if url in checks["responses"] else ["",""])
    assert row[8] == "　·　".join(chapters.get(event["id"],[]))
print("Compared", len(citations), "citations, article links, check dates and HTTP response codes.")
for i, topic in enumerate(source["topics"], start=1):
    md_name = f'研究专题/{i:02d} {topic["title"]}.md'
    all_files.append(md_name)
    content = (release / md_name).read_text(encoding="utf-8")
    assert topic["question"] in content and topic["after"] in content
    pos = 0
    for chapter in topic["chapters"]:
        assert chapter["note"] in content
        for key in chapter["ids"]:
            event = lookup[key]
            pos = content.index(event["intro"], pos) + len(event["intro"])
            assert event["insight"] in content
            for _, url in event["sources"]:
                assert url.replace("(", "%28").replace(")", "%29") in content

def bundle(name, paths, base, prefix):
    dest = release / name
    with ZipFile(dest, "w", compression=ZIP_DEFLATED, compresslevel=7) as pack:
        for relative in sorted(paths):
            pack.write(base / relative, arcname=prefix+"/"+relative)
    with ZipFile(dest) as result:
        assert result.testzip() is None
        assert len(result.infolist()) == len(paths)
        for f in result.infolist():
            assert not f.filename.startswith("/") and ".." not in Path(f.filename).parts
            assert not any(part in f.filename for part in ["node_modules/",".DS_Store",".env","__pycache__"])
    print(name, len(paths), "files,", dest.stat().st_size, "bytes")

assert source["locale"] == "zh" and len(source["yearInReview"]) == 5
all_files.extend(["LICENSE", "THIRD-PARTY-NOTICES.txt"])
for lang in ("en", "fr"):
    files = ["README.md", "milestones.png", "archive.json", "events.csv", "timeline.md", "sources.csv",
             "reports.csv", "reports.md", "questions.csv", "questions.md", "christmas.csv", "christmas.md"]
    edition = json.loads((release / lang / "archive.json").read_text(encoding="utf-8"))
    assert edition["locale"] == lang and edition["asOf"] == source["asOf"]
    assert edition["highlights"] == source["highlights"]
    assert len(edition["events"]) == len(events)
    assert len(edition["issues"]) == len(issues)
    assert len(edition["topics"]) == len(source["topics"])
    translated_rows = table(lang + "/events.csv")
    assert len(translated_rows) == len(events)
    assert len(table(lang + "/christmas.csv")) == len(review["claims"])
    assert len(table(lang + "/sources.csv")) == len(citations)
    assert len(table(lang + "/questions.csv")) == len(question_rows)
    assert len(table(lang + "/reports.csv")) == len(expected_rows)
    timeline = (release / lang / "timeline.md").read_text(encoding="utf-8")
    guide = (release / lang / "README.md").read_text(encoding="utf-8")
    for year, story in edition["yearInReview"].items():
        assert story["events"] == source["yearInReview"][year]["events"]
        assert story["summary"] in guide and story["music"] in guide
    for entry in edition["events"] + edition["issues"]:
        assert len(set(entry["tags"])) == len(entry["tags"]), (lang, entry["id"])
    for a, b, row in zip(events, edition["events"], translated_rows):
        for field in ("id", "date", "cat", "art"):
            assert a[field] == b[field]
        assert [r[1] for r in a["sources"]] == [r[1] for r in b["sources"]]
        assert b["title"] == row[2] and b["intro"] == row[6] and b["insight"] == row[7]
        assert ", ".join(b["tags"]) == row[8]
        assert b["title"] in timeline and b["intro"] in timeline and b["insight"] in timeline
    for topic in edition["topics"]:
        name = "essays/" + topic["id"] + ".md"
        files.append(name)
        essay = (release / lang / name).read_text(encoding="utf-8")
        assert topic["question"] in essay and topic["title"] in guide
        assert all(c["note"] in essay for c in topic["chapters"])
    all_files.extend(lang + "/" + name for name in files)
    print("Compared", lang, "translations, annual summaries, sources and exports.")
bundle("ChronoAI-研究资料.zip", all_files, release, "AI-时间胶囊")
bundle("ChronoAI-research.zip", all_files, release, "ChronoAI")
code = [
    "README.md", "README.zh-CN.md", "README.fr.md", "LICENSE", ".gitignore", "THIRD-PARTY-NOTICES.txt", "index.html", "package.json",
    "package-lock.json", "tsconfig.json", "vite.config.ts", "vitest.config.ts",
]
for folder in ("src","scripts","research","tests","assets","public"):
    for file in (root / folder).rglob("*"):
        if file.is_file() and (not file.name.startswith(".") or file.name == ".nojekyll") and "__pycache__" not in file.parts:
            code.append(str(file.relative_to(root)))
bundle("ChronoAI-source.zip", code, root, "ai-time-capsule")
print(f"Compared all {len(events)} events and {len(source['topics'])} reading paths across exports.")
