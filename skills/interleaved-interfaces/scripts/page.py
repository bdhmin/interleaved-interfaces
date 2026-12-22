#!/usr/bin/env python3
"""Turn an answer (an HTML fragment) into one self-contained page, and check it.

    python3 page.py answer.html --open          write the page and open it
    python3 page.py answer.html -o out.html     write it somewhere in particular
    python3 page.py answer.html --check         only check it

Standard library only, Python 3.8 or newer. Problems are printed one per line;
the exit code is 1 when one of them would leave part of the page not working.
"""
import argparse
import base64
import hashlib
import html
import re
import sys
import tempfile
import webbrowser
from html.parser import HTMLParser
from pathlib import Path

ASSETS = Path(__file__).resolve().parent.parent / "assets"
VOID = set("area base br col embed hr img input link meta source track wbr".split())
SVG_LEAF = set("path circle rect line ellipse polygon polyline use stop image".split())
FUNCS = set("round floor ceil abs sqrt exp ln log sin cos tan atan2 min max clamp mix done count if".split())
WORDS = {"and", "or", "not", "pi", "e", "true", "false", "x"}
# data-* attributes that mean something here, so can't be the name of a value.
TAKEN = set("part let calc bind set do when drag ref name answer copy timer clock until fn scrub said ready notes".split())
TOKEN = re.compile(r"\s*(?:(\d+\.?\d*(?:e[+-]?\d+)?|\.\d+)|('[^']*'|\"[^\"]*\")|([A-Za-z_]\w*)|(<=|>=|!=|==|[-+*/^%=<>(),]))", re.I)
COMPARE = {"=", "==", "!="}


class Node:
    def __init__(self, tag, attrs, parent, line):
        self.tag, self.attrs, self.parent, self.line = tag, attrs, parent, line
        self.children, self.text = [], ""

    def up(self, test):
        node = self
        while node is not None and not test(node):
            node = node.parent
        return node

    def words(self):
        return self.text + "".join(c.words() for c in self.children)


class Tree(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.root = self.at = Node("root", {}, None, 0)
        self.all, self.texts, self.problems = [], [], []

    def handle_starttag(self, tag, attrs, closed=False):
        node = Node(tag, {k: (v if v is not None else "") for k, v in attrs}, self.at, self.getpos()[0])
        self.at.children.append(node)
        self.all.append(node)
        if not closed and tag not in VOID:
            self.at = node

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs, closed=tag in VOID or tag in SVG_LEAF or bool(self.at.up(lambda n: n.tag == "svg")))

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        node = self.at.up(lambda n: n.tag == tag)
        if node is None:
            self.problems.append((True, self.getpos()[0], f"</{tag}> closes nothing"))
            return
        while self.at is not node:
            if self.at.tag not in {"p", "li", "dt", "dd", "tr", "td", "th", "option"} | SVG_LEAF:
                self.problems.append((True, self.at.line, f"<{self.at.tag}> is never closed"))
            self.at = self.at.parent
        self.at = node.parent

    def handle_data(self, data):
        self.at.text += data
        self.texts.append((self.at, data, self.getpos()[0]))


def is_part(node):
    return "data-part" in node.attrs


def split(src):
    return [s.strip() for s in src.split(";") if s.strip()]


def braces(src):
    return re.findall(r"\{([^{}|]+)(?:\|\s*\w+\s*)?\}", src)


def check(source):
    tree = Tree()
    tree.feed(source)
    out = tree.problems
    if tree.at is not tree.root:
        out.append((True, tree.at.line, f"<{tree.at.tag}> is never closed"))
    bad = lambda node, msg: out.append((True, node.line, msg))
    odd = lambda node, msg: out.append((False, node.line, msg))

    values, lets = {}, {}
    for part in filter(is_part, tree.all):
        fields = {k[5:]: v for k, v in part.attrs.items() if k.startswith("data-") and k[5:] not in TAKEN}
        for k in part.attrs:
            if k.startswith("data-") and k[5:] in TAKEN - {"part", "let", "notes"}:
                bad(part, f"a value can't be called {k[5:]}: that name is used by the format")
            if k.startswith("data-") and "-" in k[5:]:
                bad(part, f"{k}: write a value's name as one word, without hyphens")
        values[part] = fields
        lets[part] = []

    def names_of(part):
        return set() if part is None else {k.lower() for k in values[part]} | set(lets[part])

    def expression(node, part, src, extra=()):
        at, toks = 0, []
        src = src.strip()
        while at < len(src):
            m = TOKEN.match(src, at)
            if not m:
                bad(node, f'can\'t read "{src[at:]}" in "{src}"')
                return
            at = m.end()
            toks.append((m.group(3), m.group(0).strip()))
        if src.count("(") != src.count(")"):
            bad(node, f'brackets don\'t match in "{src}"')
        known = names_of(part) | WORDS | set(extra)
        for i, (name, _) in enumerate(toks):
            if not name:
                continue
            nxt = toks[i + 1][1] if i + 1 < len(toks) else ""
            prev = toks[i - 1][1] if i else ""
            if nxt == "(":
                if name not in FUNCS and name not in {"and", "or", "not"}:
                    bad(node, f'there is no function {name}() (in "{src}")')
                elif name in {"done", "count"} and i + 2 < len(toks):
                    known.add(toks[i + 2][1])
            elif name not in known and name.lower() not in known and prev not in COMPARE:
                where = f'data-part="{part.attrs["data-part"]}"' if part is not None else "no data-part around it"
                bad(node, f'"{name}" isn\'t a value here ({where}), in "{src}"; put words in single quotes')

    for part in values:
        for line in split(part.attrs.get("data-let", "")):
            m = re.match(r"^(\w+)\s*[:=]\s*(.+)$", line, re.S)
            if not m:
                bad(part, f'data-let can\'t read "{line}"')
                continue
            expression(part, part, m.group(2))
            lets[part].append(m.group(1))

    named = {w for n in tree.all for w in n.attrs.get("data-name", "").split()}
    ids = {n.attrs["id"] for n in tree.all if "id" in n.attrs}
    for n in tree.all:
        a, part = n.attrs, n.up(is_part)
        if n.tag in {"script", "iframe", "object", "embed", "form", "link"}:
            bad(n, f"<{n.tag}> doesn't run in an answer; use the data- attributes")
        for k in a:
            if re.match(r"on[a-z]+$", k):
                bad(n, f"{k}= doesn't run in an answer; use the data- attributes")
        if "data-calc" in a:
            expression(n, part, a["data-calc"])
            if n.words().strip():
                odd(n, f'<{n.tag} data-calc="{a["data-calc"]}"> is filled in by the page; leave it empty')
        if "data-when" in a:
            expression(n, part, a["data-when"])
        for key in ("data-bind", "data-drag", "data-scrub"):
            if key in a and a[key].lower() not in {k.lower() for k in (values.get(part) or {})}:
                bad(n, f'{key}="{a[key]}" needs data-{a[key].lower()} on the data-part around it')
        for key in ("data-answer", "data-copy", "data-timer", "data-labels", "data-y"):
            for e in braces(a.get(key, "")):
                expression(n, part, e)
        for line in split(a.get("data-set", "")):
            if ":" not in line:
                bad(n, f'data-set can\'t read "{line}"; write attribute: value with {{expressions}} in braces')
            for e in braces(line):
                expression(n, part, e)
        for rule in split(a.get("data-do", "")):
            m = re.match(r"^(\w+)\s*=\s*(.+)$", rule, re.S)
            if not m:
                bad(n, f'data-do can\'t read "{rule}"; write value = something')
                continue
            if m.group(1).lower() not in names_of(part):
                bad(n, f'data-do sets "{m.group(1)}", which isn\'t a value of the part')
            if not re.match(r"^[A-Za-z_]\w*$", m.group(2).strip()):
                expression(n, part, m.group(2))
        for f in split(a.get("data-fn", "")):
            expression(n, part, f, extra=("x",))
        if "data-ref" in a and a["data-ref"] not in named:
            bad(n, f'data-ref="{a["data-ref"]}" points at nothing; give a shape data-name="{a["data-ref"]}"')
        if "data-copy-from" in a and a["data-copy-from"].lstrip("#") not in ids:
            bad(n, f'data-copy-from="{a["data-copy-from"]}" isn\'t on the page')
        if n.tag == "button" and not any(k in a for k in ("data-do", "data-answer", "data-copy", "data-copy-from", "data-timer")):
            bad(n, f'the button "{n.words().strip()}" does nothing')
        if n.tag in {"input", "select", "textarea"} and "data-bind" not in a and not n.up(lambda p: "checks" in p.attrs.get("class", "").split()):
            bad(n, f"this <{n.tag}> changes nothing; add data-bind")
        if n.tag == "svg" and "viewbox" not in a:
            bad(n, "give the <svg> a viewBox")
        if n.tag == "svg" and "viewbox" in a and "inline" not in a.get("class", ""):
            box = [float(v) for v in re.findall(r"-?[\d.]+", a["viewbox"])]
            if len(box) == 4 and box[2] > 480:
                odd(n, f"the drawing is {box[2]:g} wide, so its words shrink on a phone; draw it about 340 wide")
        if n.tag == "img" and not a.get("alt"):
            odd(n, "say what the picture shows in alt")
        if n.tag == "a" and not a.get("href") and "href" not in a.get("data-set", ""):
            bad(n, f'the link "{n.words().strip()}" goes nowhere')

    # A number a control can change, left as plain text somewhere it won't follow.
    for part, fields in values.items():
        moving = {a.attrs[k].lower() for a in tree.all for k in ("data-bind", "data-drag", "data-scrub") if k in a.attrs and a.up(is_part) is part}
        for name, v in fields.items():
            if name.lower() not in moving or not re.match(r"^\d{2,}(\.\d+)?$", v):
                continue
            for node, text, line in tree.texts:
                if node.up(is_part) not in (part, None) or node.tag in {"style", "option", "button"} or node.up(lambda n: n.tag == "svg" or "data-when" in n.attrs):
                    continue
                if re.search(rf"(?<![\d.,:]){re.escape(v)}(?![\d:]|[.,]\d)", text):
                    out.append((False, line, f'"{v}" is plain text here, but the page can change {name}; use <output data-calc="{name}"></output>'))
    return sorted(set(out), key=lambda p: (not p[0], p[1]))


def page(source, title):
    css = (ASSETS / "interleave.css").read_text("utf-8")
    for name in ("geist.woff2", "geist-ext.woff2"):
        css = css.replace(f'"{name}"', "data:font/woff2;base64," + base64.b64encode((ASSETS / name).read_bytes()).decode())
    js = (ASSETS / "interleave.js").read_text("utf-8")
    digest = base64.b64encode(hashlib.sha256(js.encode("utf-8")).digest()).decode()
    policy = f"default-src 'none'; img-src https: data:; font-src data:; style-src 'unsafe-inline'; script-src 'sha256-{digest}'; base-uri 'none'; form-action 'none'"
    return (
        "<!doctype html>\n<html lang=\"en\">\n<head>\n<meta charset=\"utf-8\">\n"
        f"<meta http-equiv=\"Content-Security-Policy\" content=\"{policy}\">\n"
        "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n"
        f"<title>{html.escape(title)}</title>\n<style>\n{css}</style>\n</head>\n<body class=\"alone\">\n"
        f"<main class=\"il\">\n{source.strip()}\n</main>\n<script>{js}</script>\n</body>\n</html>\n"
    )


def title_of(source):
    m = re.search(r"<h1\b[^>]*>(.*?)</h1>", source, re.S) or re.search(r"<p\b[^>]*>(.*?)</p>", source, re.S)
    words = html.unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", m.group(1)))).strip() if m else ""
    return words[:80] or "Answer"


def main():
    ap = argparse.ArgumentParser(description="Make an answer page from an HTML fragment, and check it.")
    ap.add_argument("answer", help="the fragment, or - to read it from standard input")
    ap.add_argument("-o", "--out", help="where to write the page (default: a file in the temporary folder)")
    ap.add_argument("--open", action="store_true", help="open the page in the browser")
    ap.add_argument("--check", action="store_true", help="only check it")
    args = ap.parse_args()
    source = sys.stdin.read() if args.answer == "-" else Path(args.answer).read_text("utf-8")
    fenced = re.search(r"^(`{3,}|~{3,})interleave[^\n]*\n(.*?)^\1\s*$", source, re.S | re.M)
    if fenced:
        source = fenced.group(2)
    problems = check(source)
    for broken, line, msg in problems:
        print(f"{'fix' if broken else 'look'}  line {line}: {msg}")
    if not args.check:
        if args.out:
            out = Path(args.out)
        else:
            name = "answer" if args.answer == "-" else re.sub(r"[^\w-]+", "-", Path(args.answer).stem)
            out = Path(tempfile.gettempdir()) / "interleave" / f"{name}.html"
        if args.answer != "-" and out.resolve() == Path(args.answer).resolve():
            sys.exit("The page would overwrite the answer. Give another name with -o.")
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(page(source, title_of(source)), "utf-8")
        print(out)
        if args.open and not webbrowser.open(out.resolve().as_uri()):
            print("Couldn't open a browser here. Open the file above.")
    sys.exit(1 if any(p[0] for p in problems) else 0)


if __name__ == "__main__":
    main()
