# Parts already drawn

Markup for things that come up often. Reach for one when it fits the question;
draw the subject yourself in SVG when none does. Values, expressions and
layout classes are in `SKILL.md`.

## Contents

- [Graphs](#graphs)
- [Time](#time)
- [Amounts, dates and steps](#amounts-dates-and-steps)
- [Fixes, one step at a time](#fixes-one-step-at-a-time)
- [Text to take away](#text-to-take-away)
- [Commands and work](#commands-and-work)
- [Looks people know](#looks-people-know)
- [Real places, products and works](#real-places-products-and-works)

## Graphs

A graph of one or more formulas in `x`, which can use the part's values. The
axes, the ticks and the key are drawn for you.

```html
<figure class="plot wide" data-fn="start * (1 + rate / 100) ^ x; start"
  data-x="0,40" data-labels="invested at {rate}%;kept as cash"
  data-xlabel="years" data-scrub="years"></figure>
```

`data-scrub="years"` lets them press or drag across the graph to set that value,
and marks it with a line. `data-step` sets its grain. `data-y="0,100"` fixes the
vertical range, which you want when a change should look like a change.
`data-x` and `data-y` can hold `{expressions}`. Name what the graph shows in the
sentence before it or a `figcaption`.

For measured data, draw the SVG yourself and label the points that matter.

## Time

```html
<button data-timer="6:30">6:30</button>            a timer: press to start, press to pause
<button data-timer="{mins}:00">Start</button>      its length follows a value
<time data-clock="Asia/Seoul"></time>              the time there now; data-show="day" adds the weekday
<time data-until="2027-01-21T23:59"></time>        a live countdown
```

Any wait in a recipe, a fix or a routine is a timer. To plan backwards from a
time, bind a `type="time"` input and show the results with `data-format="clock"`:

```html
<p>To eat at <input class="v" type="time" data-bind="eat" aria-label="Dinner time">, start the rice at
<output data-calc="eat - 35" data-format="clock"></output>.</p>
```

## Amounts, dates and steps

```html
<div class="bars" style="--max: 60"><span>Oven</span><i style="--v: 50"></i><b>50 min</b>
  <span>Air fryer</span><i class="on" style="--v: 35"></i><b>35 min</b></div>
```

Three children a row. `i.on` is the one that applies to them. Every number a
part holds or works out reaches its styles as `--name`, so `style="--v: var(--mins)"`
grows with the value.

```html
<ol class="line"><li class="past"><b>Jan 21</b>Abstract</li><li class="now"><b>Today</b>Draft two</li><li class="mark"><b>Mar 3</b>Submit</li></ol>
<ol class="steps"><li>…</li></ol>
<div class="walk"><figure>…</figure><ol class="steps">…</ol></div>
<ul class="checks" id="pack"><li><label><input type="checkbox"> Passport</label></li></ul>
<output data-calc="count(pack) - done(pack)"></output> left to pack
```

`ol.line` runs across the column on a desk and down it on a phone.

## Fixes, one step at a time

```html
<div data-part="fix" data-at="1">
  <div data-when="at = 1"><h2>Turn the cable around</h2><p>…</p></div>
  <div data-when="at = 2"><h2>Try the other port</h2><p>…</p></div>
  <p><button data-answer="That fixed it.">That fixed it</button><button data-when="at < 2" data-do="at = at + 1">Still not working</button></p>
</div>
```

If a symptom tells you where to start, ask for it first with buttons that set
`at`, or let them press the place on a drawing of the thing.

## Text to take away

```html
<div class="draft"><p>The finished text, clean and whole.</p></div>
<p><del>We are reaching out to see whether</del> <ins>Would you have time</ins> …</p>
```

A draft gets a Copy button. What changed goes under it, never inside it. For
versions, keep a value and one block for each:

```html
<div class="chips"><button data-do="v = 1">1 · shorter</button><button data-do="v = 2">2 · warmer</button></div>
<div data-when="v = 1">…</div><div data-when="v = 2">…</div>
```

`<div class="versions-side"><div>…</div><div>…</div></div>` puts them side by side.

## Commands and work

```html
<pre id="serve"><code>python3 -m http.server <output data-calc="port" data-format="plain"></output></code></pre>
<a data-set="href: http://localhost:{port}">Open it</a>
<code class="copy">2ee9a59</code>
<pre class="term"><code><span class="cmd">free -h</span>Mem: 11Gi total, 6.3Gi used</code></pre>
<pre class="diff"><code><del>- old line</del>
<ins>+ new line</ins></code></pre>
```

One command per block, in the order to run them. `pre.term` is what a command
printed, as evidence, so it has no Copy button.

## Looks people know

```html
<kbd>⌘</kbd> <kbd>K</kbd>
<ul class="settings"><li class="go"><span>Privacy</span><span>On</span></li><li class="here"><span>Location</span><span class="switch on"></span></li></ul>
<dl class="receipt"><dt>Food</dt><dd>$34</dd><dt class="total">Each</dt><dd>$57.33</dd></dl>
<div class="cal" style="--start: 3"><b>December 2026</b><ol><li class="wd">S</li><!-- seven of these --><li>1</li><li class="past">2</li><li class="today">3</li><li class="mark">4</li></ol></div>
<div class="facts"><h4>Nutrition Facts</h4><p>Serving <b>8 oz</b></p><p class="thick big"><span>Calories</span><span>450</span></p><p><b>Protein</b> <b>59 g</b></p><p class="sub"><span>Saturated fat</span><span>7 g</span></p></div>
<div class="event"><span class="date">Jan<b>21</b></span><span class="what">Paper due</span><span class="when">Thu, 11:59 pm</span><span class="where">Submission site</span><span class="acts"><button data-answer="Remind me the day before.">Remind me</button></span></div>
<div class="cite"><a href="https://doi.org/…">Title</a><span class="who">Authors · Venue Year</span><span class="gist">Why it fits.</span><button data-copy="@article{…}">Copy BibTeX</button></div>
<span class="swatch" style="background: #b5651d"></span>
```

`--start` is the column of the 1st, where 1 is Sunday. A `.switch` is a picture
of a setting; for one that changes the page, use a checkbox with `data-bind`.

## Real places, products and works

```html
<div class="items">
  <div class="item"><img class="thumb" src="https://…" alt="The counter at Arsicault">
    <h3>Arsicault <small>$$ · Richmond</small></h3>
    <p>The croissant to cross town for; go before ten.</p>
    <nav class="out" data-q="Arsicault Bakery San Francisco" data-map="Arsicault Bakery, 397 Arguello Blvd, San Francisco" data-site="https://…"></nav>
    <details><summary>Hours and what to get</summary><dl><dt>Hours</dt><dd>7 to 2</dd><dt>Get</dt><dd>Kouign-amann</dd></dl></details>
  </div>
</div>
<div class="photos"><figure><img src="https://…" alt="…"><figcaption>What it shows, and whose photo</figcaption></figure></div>
```

`nav.out` draws Photos and Search from `data-q`, plus Map, Website and Menu when
you give `data-map`, `data-site` and `data-menu`. Use only picture addresses a
tool gave you or you have opened, and never a made-up one. A picture that fails
to load is taken off the page.
