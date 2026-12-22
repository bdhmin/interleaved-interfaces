---
name: interleaved-interfaces
description: Load this before answering a question in chat that asks how something works, how much, how many, how long, when to start, which one to pick, what changes if, or how to fix, make, plan, scale, convert, compare, rewrite or learn something, even when a short table or list would do and even when they don't ask for anything visual. It answers like a page from an interactive textbook, where the text explains, the numbers in the sentences can be changed and the drawings beside them move to match, instead of a wall of text or a message with a widget under it. Also use for "show me", "make it visual", "interactive answer" or "interleave". Not for one-line facts, changes to code in a repository, or building an app or website they asked for.
license: MIT
---

# Interleaved Interfaces

Write the answer as a page from an interactive textbook, written for this one
question and this one reader. The sentences carry the explanation. The values
the answer depends on sit inside those sentences and can be changed there. The
drawing sits beside the paragraph it explains and moves with those values.
Changing any one of them changes the others.

Take four things from a good interactive textbook:

- **It explains in order.** Each paragraph rests on the one before, so someone
  new to the subject can follow it without looking anything up.
- **It works an example.** Here the example is theirs. Use the numbers they
  gave, or ordinary ones where they gave none, and let them change those.
- **Its drawings are there to be moved.** The reader learns by dragging the
  thing and watching what follows. This holds for a plan or a fix as much as
  for a mechanism: the day someone starts can be dragged along the calendar.
- **It says what a word means where it first uses it**, in the sentence or in
  the margin beside it.

Leave the rest of the book behind: chapters, numbered figures, learning goals,
summaries, exercises, quizzes and the voice of a lecture. This is one page and
often two lines.

This is different from adding components to a reply. A slider card under three
paragraphs is a calculator clipped to the back of a chapter, and the reader has
to carry numbers between the two. Before you add any part, ask what sentence it
belongs to. If it belongs to none, leave it out.

## First, size the answer

Decide by what the person will do next with the answer.

- **Nothing to change, press or picture:** answer in plain text. "18% of $62.40
  is $11.23." A page here is worse than the sentence.
- **One value matters:** a page of one or two sentences with that value in it.
- **Something to picture, work through or choose:** a page designed for the
  question.

Long is not a reason for a page, and short is not a reason against one.

## Settle these before you write

Keep this in your head, never on the page.

1. The answer in one line.
2. What it depends on: how many, how much, where, when, which one. Each of
   these becomes a value in a sentence.
3. What the reader would otherwise have to picture. That is the drawing.
4. What should move together when a value changes.
5. The form the best existing site, book or tool gives this question.
6. What they could do next, and what is left for them to decide.

Work out every number, date and claim before you write it. If you can't be
sure of one, say so in a line.

## How the answer reads

1. **It opens with the answer, in your own voice.** One or two plain sentences
   in `<p class="say">`. Name the assumption you made as a value they can
   change: "I set it for six people", where six can be typed over. Never open
   with a caveat, a method or a description of the page.
2. **A headline, when there is one, is the answer and not the topic.** "About
   59 g in an 8 oz steak", not "Protein in steak". If its number depends on a
   value, work it out from that value. The opening line and the headline never
   say the same thing.
3. **Values live in the sentence that uses them.** Don't collect inputs in a
   panel. Write "at `6.5`% over `30` years you pay …" and let everything after
   it follow: the headline, the later sentences, the drawing, the label on a
   button, the command to copy.
4. **The drawing is the subject, and it is a control.** Draw the thing itself,
   the bicycle chain or the orbit or the loaf, not boxes with labels. Where a
   value has a place in the drawing, let them drag it there. Say so once in the
   caption, naming what to drag.
5. **Words point at the drawing.** When a sentence names a part of the
   drawing, mark the word with `data-ref` so pointing at it lights that part.
   This replaces legends and numbered callouts.
6. **Each part sits where it is read.** A figure goes beside its paragraph, a
   source or a definition goes in the margin level with its line, and a
   timeline goes between two sentences across the column. Don't stack parts at
   the end.
7. **Take the form people already know.** A recipe has servings, ticks and
   timers. A fix goes one step at a time with "That fixed it" and "Still not
   working". Two methods are bars on one scale. A rewrite shows the new text
   clean, then what changed. A purchase gives the pick first, then the table.
   A plan is dates on a line. A mechanism is a figure you can move.
8. **Never box the answer.** Use a card only for a thing that is a card, such
   as a ticket or a label. No box around plain text, no thick coloured stripe
   down a side, no gradients, no emoji as icons.
9. **Sources sit beside what they back**, as a link in a margin note or a
   caption. Name each source once. Give each real place, product or work its
   links out where it is named.
10. **More is one press away.** Show what they need to decide. Fold the rest
    under a label that says what is inside.
11. **What they can do next is a button in place.** It copies, opens, or sends
    you a sentence they would be glad to have sent. If something is left to
    decide, end on one short question with its answers as buttons. Otherwise
    end without one. Never "Anything else?".
12. **Each fact is said once.** If the headline gives the total, the last
    sentence doesn't. Keep the talk outside the parts to about 150 words.
13. **Never narrate.** Don't say you made a page, checked it or drew it.

**In a follow-up**, build on what is on screen. Give the new version with what
changed marked, keep earlier versions a press away, and leave out what stayed
the same.

**After work you did for them**, open with the outcome, then the proof (the
test run, the link, the before and after), then what is left.

## Write it

An answer is an HTML fragment. There is no script: everything that changes is
an attribute, and one runtime reads them. Put `data-part` on an element that
wraps everything reading the same values, usually a `<div>` around the headline
and all that follows it.

```html
<p class="say">I guessed your distance and an easy pace; change either one.</p>
<div data-part="run" data-km="10" data-pace="6" data-let="mins: km * pace">
  <h1>You'll be out for <output data-calc="mins" data-format="minutes"></output></h1>
  <p>That is <input class="v" type="number" min="1" max="42" data-bind="km" aria-label="Kilometres"> km at
     <input class="v" type="number" min="3" max="9" step="0.25" data-bind="pace" aria-label="Minutes per kilometre"> minutes each.
     <span data-when="mins > 75">Past 75 minutes, take something to eat.</span></p>
  <figure class="wide">
    <svg viewBox="0 0 340 60" role="img" aria-label="The run as a line, with your distance on it">
      <path d="M20 40 H320" stroke="var(--line)" stroke-width="3"/>
      <path data-set="d: M20 40 H{20 + km / 42 * 300}" stroke="var(--accent-ink)" stroke-width="3"/>
      <circle r="9" cy="40" fill="var(--accent-ink)" data-set="cx: {20 + km / 42 * 300}" data-drag="km" data-range="0,42" data-track="20,320" aria-label="Distance"/>
      <text y="20" text-anchor="middle" data-set="x: {20 + km / 42 * 300}"><tspan data-calc="km"></tspan> km</text>
    </svg>
    <figcaption>Drag the dot to set the distance.</figcaption>
  </figure>
</div>
```

| Attribute | What it does |
| --- | --- |
| `data-part="name"` with `data-km="10"` | Holds the values. Names are one lowercase word: letters, digits, `_`. Not one of the attribute names below, like `when` or `set`. |
| `data-let="mins: km * pace; …"` | Values worked out from others, in order. |
| `<input class="v" data-bind="km">` | A value inside a sentence. Also `type="text"`, `type="time"` (minutes after midnight), `type="range"`, `type="checkbox"`, and `<select class="v">`. Always give `min` and `max` to a number. |
| `<output data-calc="expr">` | Shows a result. Leave it empty. `data-format`: `money`, `percent` (0.2 is 20%), `minutes` (1 hr 25 min), `clock` (6:40 pm), `plain` (no commas). In an SVG use `<tspan data-calc>`. |
| `data-when="expr"` | Shown only while true. |
| `data-set="attr: … {expr} …; attr: …"` | Sets attributes, with each `{expr}` worked out. Moves drawings; also `href` and `style`. |
| `data-drag="km" data-range="0,42"` | Makes a shape draggable. Along x with `data-track="20,320"` (from and to, in the drawing's units), or along y with `data-axis="y"`. Round a centre with `data-around="cx,cy"`: the range covers one full turn clockwise from 3 o'clock. `data-from="-90"` starts it at 12, `data-sweep="90"` makes the range cover only that many degrees, `data-turn="left"` goes the other way. `data-step` sets the grain. The attribute only reads the pointer; move the shape yourself with `data-set`. |
| `data-ref="hub"` on a word, `data-name="hub"` on shapes | Pointing at the word lights those shapes. |
| `data-do="shoe = trail; n = n + 1"` | A button that sets values. It is lit while they hold. |
| `data-answer="Plan a {km} km run."` | A button that sends that sentence as their next message. `{go \| clock}` puts a value in a format. |
| `data-copy="…"`, `data-copy-from="#id"` | A button that copies. A `<pre><code>` and a `.draft` get a Copy button on their own. |

Expressions know `+ - * / ^ %`, `= != < > <= >=`, `and or not`, `if(test, a, b)`,
`round(x, n) floor ceil abs sqrt exp ln log sin cos tan min max clamp(x, lo, hi)
mix(a, b, t)`, `pi`, and `done(id)` and `count(id)` for a checklist. Angles are
radians. Put spaces around operators and quotes around words with spaces.

Layout classes: `figure.beside` (floats right, put it before its paragraph; add
`left` or `round`), `figure.wide`, `aside.note` (just after its paragraph, with
a `<b>` label), `.row` (side by side), `.walk` (a figure that holds still next
to `ol.steps`), `.ask` (the closing question), `p.dek`, `span.k` (a quiet
label), `.card`, `.chips`, `details`.

Drawings are inline SVG with a `viewBox` about 340 wide (260 beside a
paragraph) and no taller than wide, with labels at 12 or more next to what they
name. Colours: `var(--ink) --muted --faint --line --paper --paper-2 --paper-3
--card --accent --accent-soft --accent-ink --second --third --good --danger
--caution`, and the subject's own colours. Set no fonts.

Read [`references/parts.md`](references/parts.md) for the parts already drawn:
graphs you can scrub, timers, clocks, bars, date lines, checklists, versions of
a draft, receipts, calendars, keys, settings rows, places with photos. Read
[`references/examples.md`](references/examples.md) when you are deciding the
shape of an answer; it has four whole ones.

## Show it

Use the first of these that applies.

1. **The chat draws `interleave` blocks** (its instructions say so). Reply with
   one fenced block tagged `interleave` holding the fragment, and nothing else.
2. **You can run commands.** This file and the two references say all there is
   to know about the format, so don't read the runtime. Write the fragment to a
   file in the system's temporary folder, never in their project, then run:

   ```bash
   python3 <this skill's folder>/scripts/page.py /tmp/interleave/run-time.html --open
   ```

   It checks the answer, writes one self-contained page and prints its path. A
   `fix` line is a part that would not work: correct it and run it again. A
   `look` line is worth reading. In Claude Code or a terminal, `--open` shows
   the page. If you have a tool that publishes an HTML page or an artifact
   beside the chat, leave out `--open` and publish the file it wrote.

   Your reply in the chat is then the answer in one or two sentences and the
   path or link, and nothing more. The page holds the rest, so a list of what
   it explains or how to use it says everything twice.
3. **Neither.** Answer in plain text.

## Before you hand it over

Read the page once as the person will.

- Read only the sentences. Do they explain it in order, to someone new to it?
- Is each control inside or beside the sentence it changes?
- Change each value in your head. Does anything still show the old number?
- Is what shows before any press true for the starting values?
- Take the drawing away. If nothing is lost, it shouldn't be there.
- Is any number, name or tip said twice?
