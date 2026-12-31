"""Rebuild course trackers and the course index, attach the shared theme to every page, check links.

Run after adding or renaming a course:  python3 tools/build_site.py
Course trackers come from tools/problem_map.json; question details come from DSA_Problem_Tracker.html.
Safe to run repeatedly. Exits non-zero if an internal link is broken.
"""
import html
import json
import os
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parent.parent
TRACKS = [
    ("Core_Patterns", "Core patterns", "DSA_Core_Patterns_Mastery_Plan.html"),
    ("Tree", "Trees and tries", "DSA_Tree_Trie_Mastery_Plan.html"),
    ("Graph", "Graphs", "DSA_Graph_Mastery_Plan.html"),
    ("Applied_Patterns", "Applied patterns", "DSA_Applied_Patterns_Mastery_Plan.html"),
    ("Algorithm_Patterns", "Algorithm patterns", "DSA_Algorithm_Patterns_Mastery_Plan.html"),
]


def course_block(course):
    page = (course / "index.html").read_text(encoding="utf-8")
    heading = re.sub(r"<.*?>", "", re.search(r"<h1[^>]*>(.*?)</h1>", page, re.S).group(1))
    title = re.sub(r" Mastery( Guide)?( · .*)?$", "", heading)
    base = course.relative_to(ROOT).as_posix()
    lessons = {}
    for href, text in re.findall(r'href="(module-\d+\.html)"[^>]*>(.*?)</a>', page, re.S):
        lessons.setdefault(href, re.sub(r"^\d+ · ", "", re.sub(r"<.*?>", "", text)))
    items = "".join(f'<li><a href="{base}/{href}">{text}</a></li>' for href, text in lessons.items())
    extras = [("index.html", "Course roadmap"), ("practice.html", "Practice"), ("revision.html", "Revision card"),
              ("All_Modules.html", "Read on one page"), ("tracker.html", "Course tracker")]
    links = "".join(f'<a href="{base}/{f}">{label}</a>' for f, label in extras if (course / f).exists())
    return len(lessons), (f'<details class="course"><summary>{title}<span>{len(lessons)} lessons</span></summary>'
                          f'<ul>{items}</ul><div class="extras">{links}</div></details>')


def load_problems():
    text = (ROOT / "DSA_Problem_Tracker.html").read_text(encoding="utf-8")
    problems = {}
    for number, blind, level, row in re.findall(
            r'<tr data-id="(\d+)"[^>]*data-blind="(\d)" data-difficulty="(\w+)">(.*?)</tr>', text, re.S):
        url, name, about = re.search(r'<a href="([^"]+)"[^>]*>(.*?) <span.*?<small>LC \d+ · (.*?)</small>', row, re.S).groups()
        problems[int(number)] = {"blind": blind, "level": level, "url": url, "name": name, "about": about}
    return problems


def question_item(entry, problem, page, where):
    if "solution" in entry:
        name = entry["solution"]
        if not re.search(rf"(def|class) {name}\b", page):
            sys.exit(f"{where}: no {name} in the lesson")
        note = f"এই module-এ solution আছে: <code>{name}</code>" + (f" ({entry['part']})" if "part" in entry else "")
    else:
        note = f"একই technique, নিজে চেষ্টা করো: {entry['same']}"
    blind = '<span class="tag blind">Blind 75</span>' if problem["blind"] == "1" else ""
    options = "".join(f'<option value="{value}">{label}</option>' for value, label in [
        ("not-started", "Not started"), ("in-progress", "In progress"), ("solved", "Solved"), ("revision", "Needs revision")])
    return (f'<li><div><a class="title" href="{problem["url"]}" target="_blank" rel="noopener noreferrer">{problem["name"]}</a> '
            f'<span class="tag">{problem["level"]}</span> <span class="tag">NeetCode 150</span> {blind}'
            f'<p>LC {entry["id"]}: {problem["about"]}</p><p>{note}</p></div>'
            f'<select data-id="{entry["id"]}" data-blind="{problem["blind"]}" aria-label="Progress for {problem["name"]}">{options}</select></li>')


def build_trackers():
    problems = load_problems()
    courses = json.loads((ROOT / "tools/problem_map.json").read_text(encoding="utf-8"))
    link = '<a href="tracker.html" data-page="tracker">Course tracker</a>'
    for folder, modules in courses.items():
        course = ROOT / folder
        for path in course.glob("*.html"):
            text = path.read_text(encoding="utf-8")
            if path.name != "tracker.html" and link not in text:
                # Sidebar and mobile menu only; the top bar has no room on phones.
                text = re.sub(r'(<(?:nav class="sidebar"|details class="mobile-menu").*?)(</nav>)', rf"\1{link}\2", text, flags=re.S)
                path.write_text(text, encoding="utf-8")
        lessons = {p.stem.split("-")[1]: p for p in course.glob("module-*.html")}
        if set(lessons) != set(modules):
            sys.exit(f"{folder}: problem_map.json modules do not match the lesson files")
        sections, used, empty = [], {}, 0
        for number in sorted(modules, key=int):
            page = lessons[number].read_text(encoding="utf-8")
            title = re.sub(r"<.*?>", "", re.search(r"<h1[^>]*>(.*?)</h1>", page, re.S).group(1))
            if "none" in modules[number]:
                empty += 1
                outside = [n for n in re.findall(r"LC (\d+) \(", modules[number]["none"]) if int(n) in problems]
                if outside:
                    sys.exit(f"{folder} module {number}: LC {outside} is in NeetCode 150")
                body = ('<p class="none"><strong>NeetCode 150 বা Blind 75-এ এই module-এর নিজস্ব কোনো question নেই।</strong> '
                        f'{modules[number]["none"]}</p>')
            else:
                items = []
                for entry in modules[number]["questions"]:
                    used[entry["id"]] = problems[entry["id"]]
                    items.append(question_item(entry, problems[entry["id"]], page, f"{folder} module {number}"))
                body = f'<ul>{"".join(items)}</ul>'
            sections.append(f'<section class="track-module"><h2><a href="module-{number}.html">{title}</a></h2>{body}</section>')
        blind = sum(p["blind"] == "1" for p in used.values())
        shell = (course / "index.html").read_text(encoding="utf-8")
        name = re.sub(r"<.*?>", "", re.search(r"<h1[^>]*>(.*?)</h1>", shell, re.S).group(1))
        up = "../" * len(Path(folder).parts)
        content = (
            '<section class="lesson" id="tracker"><header class="hero"><h1 tabindex="-1">Course tracker</h1>'
            f'<p>{name}: কোন module NeetCode 150 আর Blind 75-এর কোন question-এর সাথে যুক্ত।</p></header>'
            f'<dl class="track-stats"><div><dt>NeetCode 150 solved</dt><dd><span id="solved-all">0</span> / {len(used)}</dd></div>'
            f'<div><dt>Blind 75 solved</dt><dd><span id="solved-blind">0</span> / {blind}</dd></div>'
            f'<div><dt>Question নেই এমন module</dt><dd>{empty} / {len(modules)}</dd></div></dl>'
            '<p>Blind 75-এর সব question NeetCode 150-তেও আছে। একই question একাধিক module-এ থাকলে উপরের হিসাবে একবারই গোনা হয়। '
            f'Progress <a href="{up}DSA_Problem_Tracker.html">main tracker</a>-এর সাথে shared।</p>'
            f'<p id="save-status" role="status"></p>{"".join(sections)}</section>')
        shell = re.sub(r'<section[^>]* id="index">.*</section>(?=\s*</main>)', lambda m: content, shell, flags=re.S)
        shell = shell.replace(' aria-current="page"', "").replace('data-page="tracker"', 'data-page="tracker" aria-current="page"')
        shell = re.sub(r"<title>.*?</title>", f"<title>Course tracker | {name}</title>", shell, flags=re.S)
        shell = shell.replace("</head>", f'<link rel="stylesheet" href="{up}assets/course-tracker.css"></head>')
        shell = re.sub(r'<script src="[^"]*course\.js[^"]*" defer>', f'<script src="{up}assets/course-tracker.js" defer>', shell)
        if 'id="tracker"' not in shell or "course-tracker.js" not in shell:
            sys.exit(f"{folder}: index.html does not have the expected layout")
        (course / "tracker.html").write_text(shell, encoding="utf-8")
        print(f"{folder}: {len(used)} NeetCode 150, {blind} Blind 75, {empty} of {len(modules)} modules without a question")


def build_index():
    out, courses, total = [], 0, 0
    for folder, name, plan in TRACKS:
        built = [course_block(p.parent) for p in sorted((ROOT / folder).glob("[0-9]*/index.html"))]
        count = sum(n for n, _ in built)
        courses, total = courses + len(built), total + count
        out.append(f'<div class="track"><div><h3>{name}</h3><p>{count} lessons</p>'
                   f'<p><a href="{folder}/{plan}">Study plan</a></p></div>\n<div>' + "\n".join(b for _, b in built) + "</div></div>")
    path = ROOT / "index.html"
    text = path.read_text(encoding="utf-8")
    text = re.sub(r"(<!-- courses:start -->).*?(\s*<!-- courses:end -->)",
                  lambda m: m[1] + "\n" + "\n".join(out) + m[2], text, flags=re.S)
    text = re.sub(r"\d+( lessons in| data structures| lessons with)", lambda m: f"{total}{m[1]}", text)
    text = re.sub(r"\d+ courses in \w+ tracks", f"{courses} courses in {len(TRACKS)} tracks", text)
    path.write_text(text, encoding="utf-8")
    print(f"{courses} courses, {total} lessons")


def pages():
    return [p for p in ROOT.rglob("*.html") if not any(part.startswith(".") for part in p.relative_to(ROOT).parts)]


def attach_theme():
    changed = 0
    for path in pages():
        text = path.read_text(encoding="utf-8")
        if "assets/site.css" in text:
            continue
        up = Path(os.path.relpath(ROOT, path.parent)).as_posix() + "/"
        up = "" if up == "./" else up
        home = f'<a class="home" href="{up}index.html">DSA Mastery</a>'
        text = text.replace("</head>", f'<link rel="icon" href="{up}assets/favicon.svg" type="image/svg+xml">'
                                       f'<link rel="stylesheet" href="{up}assets/site.css"></head>', 1)
        for anchor in ('<div class="top-inner">', "<body><header><div>"):
            if anchor in text:
                text = text.replace(anchor, anchor + home, 1)
                break
        else:
            text = text.replace('<p class="eyebrow">DSA Mastery Guide</p>', f'<p class="eyebrow">{home}</p>', 1)
        if home not in text:
            sys.exit(f"No header found for the home link: {path}")
        path.write_text(text, encoding="utf-8")
        changed += 1
    print(f"theme attached to {changed} pages")


class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links, self.ids = [], set()

    def handle_starttag(self, tag, attrs):
        for key, value in attrs:
            if key == "id":
                self.ids.add(value)
            elif key in ("href", "src") and value:
                self.links.append(value)


def check_links():
    parsed = {}
    for path in pages():
        parsed[path] = Links()
        parsed[path].feed(path.read_text(encoding="utf-8"))
    broken = []
    for path, page in parsed.items():
        for link in page.links:
            url = urlsplit(html.unescape(link))
            if url.scheme or url.netloc:
                continue
            target = (path.parent / unquote(url.path)).resolve() if url.path else path
            if not target.exists() or (url.fragment and target in parsed and url.fragment not in parsed[target].ids):
                broken.append(f"{path.relative_to(ROOT)}: {link}")
    print(f"{len(parsed)} pages, {sum(len(p.links) for p in parsed.values())} links, {len(broken)} broken")
    if broken:
        sys.exit("\n".join(broken))


if __name__ == "__main__":
    build_trackers()
    build_index()
    attach_theme()
    check_links()
