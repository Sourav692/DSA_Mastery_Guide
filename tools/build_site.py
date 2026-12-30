"""Rebuild the course index in index.html, attach the shared theme to every page, check links.

Run after adding or renaming a course:  python3 tools/build_site.py
Safe to run repeatedly. Exits non-zero if an internal link is broken.
"""
import html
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
              ("All_Modules.html", "Read on one page")]
    links = "".join(f'<a href="{base}/{f}">{label}</a>' for f, label in extras if (course / f).exists())
    return len(lessons), (f'<details class="course"><summary>{title}<span>{len(lessons)} lessons</span></summary>'
                          f'<ul>{items}</ul><div class="extras">{links}</div></details>')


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
    text = re.sub(r"\d+ courses in", f"{courses} courses in", text)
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
    build_index()
    attach_theme()
    check_links()
