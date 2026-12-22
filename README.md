# Interleaved Interfaces

Chat answers that read like a page from an interactive textbook. The text explains, the drawings sit beside it, and you can change the numbers in the sentences. It is a skill for Claude and other agents.

![An answer about how a lock works. Dragging the key in lines up the pins, changes the headline and frees the core to turn.](docs/lock.gif)

That is Claude Opus 5.6 answering "how does a pin tumbler lock work?" with this skill, on the first try and unedited. The key is dragged in, and the pins, the headline, the sentence and the second drawing follow. Pointing at "driver pin" in the text lights the driver pins.

[Try it with seven questions](https://bdhmin.github.io/interleaved-interfaces/), each answered three ways.

## Why a textbook?

A good textbook puts the drawing next to the paragraph that needs it, and works an example through in the text. In print, the example has the author's numbers and the drawing holds still. Here the page is written for your question, so the example has your numbers. When you change one, the sentences and the drawings follow.

Only the page is borrowed. An answer has no chapters, exercises or quizzes, and it is as short as the question allows. Asked "what's 18% of 62.40", it replies in a line.

## Why not add components to the text?

A chat app can also put a widget in a reply. When the text knows nothing about the widget, that is a textbook with a calculator clipped to the back. Here is one question answered both ways by the same model.

> is it worth paying an extra $300 a month on my mortgage? 380k left, 6.4%, 28 years to go

<table>
<tr><th width="50%">Text and a component</th><th width="50%">Interleaved</th></tr>
<tr>
<td valign="top"><img src="docs/mortgage-component.png" alt="A long text answer with a slider card at the end. The slider is at $600 while the table and sentences above still say $300."></td>
<td valign="top"><img src="docs/mortgage.gif" alt="An answer where changing $300 to $600 inside the sentence changes the headline, the graph and the later sentences."></td>
</tr>
</table>

On the left, the slider has been moved to $600. The card changed, but the table and the sentence above it still say $300 and $123,000, so the reader has two answers and has to work out which one is theirs. On the right, the $300 is changed in the sentence that says it. The headline becomes $189,000, the line on the graph bends, and the paragraph on investing the money instead is worked out again.

[The text-only reply](docs/mortgage-text.png) to the same question has the same facts, for $300 only.

The skill teaches four habits that make the difference:

- **The text explains, in order.** Read without touching anything, the page still answers the question. A new word is explained where it first appears.
- **The worked example is yours.** What the answer had to guess, such as your latitude or how many people are eating, sits in its sentence and can be typed over.
- **The drawing is the subject, and you can move it.** It shows the lock or the orbit, not boxes with labels. Where a value has a place in the drawing, you drag it there.
- **Words point at the drawing.** A part named in a sentence lights up in the picture, so there is no legend to match up.

<table>
<tr>
<td valign="top" width="50%"><img src="docs/aperture-interleave.png" alt="An answer about camera aperture with a lens opening and a photo whose background blurs as you drag along the f-numbers"></td>
<td valign="top" width="50%"><img src="docs/seasons-interleave.png" alt="An answer about seasons with an Earth to drag around its orbit and a sunbeam that spreads as the Sun gets lower"></td>
</tr>
<tr>
<td>Drag along the f-numbers. The lens opening, the blur behind the person, the headline and the advice change together.</td>
<td>Drag Earth around its year. The date, the height of the Sun, the beam and the length of the day follow, for the latitude in the sentence.</td>
</tr>
</table>

## Install

In Claude Code:

```
/plugin marketplace add bdhmin/interleaved-interfaces
/plugin install interleaved-interfaces@interleaved-interfaces
```

In Codex, Cursor, Gemini CLI and other agents that the [Skills CLI](https://github.com/vercel-labs/skills) supports:

```
npx skills add bdhmin/interleaved-interfaces
```

By hand, copy [`skills/interleaved-interfaces`](skills/interleaved-interfaces) into your agent's skills folder, such as `~/.claude/skills`.

It needs Python 3.8 or newer to build a page. There is nothing else to install.

## Use it

Ask as you normally would, and say you want it shown:

- "how does a differential work? show me"
- "how much paint do I need for a bedroom? make it something I can adjust"
- `/interleaved-interfaces:interleaved-interfaces why is the sky blue`

In a terminal the page opens in your browser and the reply is the answer in a sentence or two. A button that would send a message copies it instead, for you to paste.

Claude Code tends to answer everyday questions in plain text unless you ask for more. To get these answers by default, add this line to your `CLAUDE.md`:

```
When I ask a question whose answer depends on a number I might change, or has something to picture, answer with the interleaved-interfaces skill.
```

### What it costs

These answers are longer to write. For the six demo questions that became pages, the interleaved replies took 41 to 115 seconds and 4,700 to 13,000 output tokens on Opus 5.6 at high effort. The text replies took 7 to 11 seconds and 560 to 1,130 tokens. In a chat that [draws them as they arrive](#draw-it-in-your-own-chat), most of that wait is the model thinking before it writes. In three streamed runs the page began 24, 50 and 92 seconds in, and finished 11, 16 and 27 seconds after that. In Claude Code the page opens once it is finished.

## Draw it in your own chat

If you build a chat, you can draw these answers inside it, between your own messages. Give the model [`SKILL.md`](skills/interleaved-interfaces/SKILL.md) and its two references, tell it the chat draws `interleave` blocks, and pass each reply through [`embed/interleave-host.js`](embed/interleave-host.js):

```js
import { stream } from './embed/interleave-host.js';

const reply = stream(slot, { markdown: renderMarkdown, theme: 'dark', onAnswer: (text) => sendMessage(text) });
for await (const words of model) reply.write(words);
reply.end();
```

The page is drawn as it is written, and it works while it is. A value can be changed or a drawing dragged as soon as it appears, and what someone changed, ticked or started stays as the rest comes in. A tag that is only half here is never shown.

`renderMarkdown` takes a piece of markdown and returns an element. `onAnswer` is called when someone presses a button in the answer, with the sentence to send. `css` takes your own colours and font, for example `:root { --font: Georgia; --accent-ink: teal }`. Without one, answers are set in San Francisco on Apple devices and in Geist, which comes with the skill, everywhere else.

For a reply you already have in full, `split(reply)` cuts it into markdown and pages, and `mount(slot, source, options)` draws one page.

## How it works

The model writes HTML with no script in it. Everything that can change is an attribute, and one small runtime reads them:

```html
<div data-part="run" data-km="10" data-pace="6">
  <h1>You'll be out for <output data-calc="km * pace" data-format="minutes"></output></h1>
  <p>That is <input class="v" type="number" min="1" max="42" data-bind="km"> km at an easy pace.</p>
  <svg viewBox="0 0 340 60">
    <circle r="9" cy="40" data-set="cx: {20 + km / 42 * 300}" data-drag="km" data-range="0,42" data-track="20,320"/>
  </svg>
</div>
```

The field in the sentence and the circle in the drawing hold the same `km`, so changing either one changes the other and the headline. [`SKILL.md`](skills/interleaved-interfaces/SKILL.md) has the whole format.

[`scripts/page.py`](skills/interleaved-interfaces/scripts/page.py) puts an answer, the runtime and the stylesheet into one file. It also checks the answer first. It reports a name that isn't a value, a button that does nothing, a word that points at no shape, and a number left as plain text that a control can change.

Answers are written by a model, so they are treated as untrusted. Expressions go through a small parser and are never run as JavaScript. Each page carries a content security policy that allows only the runtime's own script. In a chat, each answer also gets a sandboxed frame, and pictures from the web are off unless you allow a site.

## Run the demo and the tests

The replies on the demo page are in [`demo/runs`](demo/runs) as they came. They were written with version 1.0.0 of the skill, before its instructions described a textbook page. `node demo/run.mjs` asks the questions again with the `claude` command, and `demo/run.mjs` holds the full prompt for each of the three ways.

```
npm install --no-save playwright && npx playwright install chromium
node test/run.mjs
```

To see the demo page locally, run `python3 -m http.server` in this folder and open `http://localhost:8000`.

## License

MIT. The bundled [Geist](https://github.com/vercel/geist-font) font is under the [SIL Open Font License](skills/interleaved-interfaces/assets/geist-LICENSE.txt).
