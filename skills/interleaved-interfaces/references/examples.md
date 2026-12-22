# Four whole answers

Each shows a different size and shape. Copy the thinking, not the layout.

## A mechanism: the drawing explains, and it moves

Asked "why is it easier to pedal in a low gear?"

The answer depends on two numbers, the teeth in front and the teeth behind, so
both are values in the sentence. What the reader would have to picture is two
sprockets and a chain, so that is the drawing. Changing a number redraws the
sprocket, and each word lights the one it names.

```interleave
<p class="say">You push for a shorter distance per turn, so each push asks less of your legs, and you need more turns to get there.</p>
<div data-part="gear" data-front="34" data-back="28" data-let="ratio: front / back; metres: ratio * 2.1; rf: front * 1.25; rb: back * 1.25">
<h1>In this gear, one turn of the pedals moves you <output data-calc="round(metres, 1)"></output> m</h1>
<figure class="wide">
<svg viewBox="0 0 340 150" role="img" aria-label="Two sprockets joined by a chain">
<path fill="none" stroke="var(--faint)" stroke-width="3" stroke-dasharray="5 3" data-set="d: M90 {75 - rf} L260 {75 - rb} A{rb} {rb} 0 0 1 260 {75 + rb} L90 {75 + rf} A{rf} {rf} 0 0 1 90 {75 - rf}"/>
<g data-name="front"><circle cx="90" cy="75" fill="var(--accent-soft)" stroke="var(--accent-ink)" stroke-width="2" data-set="r: {rf - 3}"/><text x="90" y="79" text-anchor="middle"><tspan data-calc="front"></tspan> teeth</text></g>
<g data-name="back"><circle cx="260" cy="75" fill="var(--paper-2)" stroke="var(--ink)" stroke-width="2" data-set="r: {rb - 3}"/><text x="260" y="79" text-anchor="middle"><tspan data-calc="back"></tspan></text></g>
</svg>
<figcaption>Pedals on the left, back wheel on the right.</figcaption>
</figure>
<p>The <span data-ref="front">front ring</span> has <input class="v" type="number" min="22" max="54" data-bind="front" aria-label="Front teeth"> teeth and the <span data-ref="back">back cog</span> has <input class="v" type="number" min="11" max="50" data-bind="back" aria-label="Back teeth">. The chain moves both by the same number of teeth, so one turn in front spins the wheel <output data-calc="round(ratio, 2)"></output> times.</p>
<p><span data-when="ratio < 1.3">That is a climbing gear: easy to turn, slow to travel.</span><span data-when="ratio >= 1.3 and ratio < 2.6">That is a middle gear for flat roads.</span><span data-when="ratio >= 2.6">That is a fast gear, and starting from a stop in it is hard work.</span></p>
<aside class="note"><b>The wheel</b> A road wheel rolls about 2.1 m per turn.</aside>
</div>
```

## A choice: the picture is the calculator

Asked "what size TV should I get for my living room?"

The size turns on one thing they know and didn't say: how far away they sit. So
the assumption is in the first sentence, and the drawing lets them move the sofa.

```interleave
<div data-part="tv" data-feet="8" data-let="small: 2 * feet * 12 * tan(15 * pi / 180) / 0.872; big: 2 * feet * 12 * tan(20 * pi / 180) / 0.872; sofa: 40 + feet * 18; half: small * 0.55">
<p class="say">I took your sofa to be <input class="v" type="number" min="4" max="15" data-bind="feet" aria-label="Feet from the TV"> feet from the wall.</p>
<h1>Get a <output data-calc="if(small < 46, 43, if(small < 52, 50, if(small < 60, 55, if(small < 69, 65, if(small < 79, 75, 85)))))"></output>-inch, or one size up if you mostly watch films</h1>
<figure class="wide">
<svg viewBox="0 0 340 130" role="img" aria-label="The room from above, with the TV on the left and the sofa on the right">
<path fill="var(--accent-soft)" data-set="d: M30 {65 - half} L{sofa} 65 L30 {65 + half} Z"/>
<path stroke="var(--ink)" stroke-width="5" stroke-linecap="round" data-set="d: M28 {65 - half} V{65 + half}"/>
<g data-drag="feet" data-range="4,15" data-track="112,310" data-set="transform: translate({sofa} 65)" aria-label="The sofa"><rect x="-4" y="-24" width="24" height="48" rx="6" fill="var(--card)" stroke="var(--ink)" stroke-width="1.5"/><path d="M12 -24 V24" stroke="var(--ink)" stroke-width="1.5"/></g>
<text y="122" text-anchor="middle" data-set="x: {(sofa + 30) / 2}"><tspan data-calc="feet"></tspan> ft</text>
</svg>
<figcaption>Drag the sofa to where yours is.</figcaption>
</figure>
<p>At that distance a <output data-calc="round(small)"></output>-inch screen fills 30° of your view, which is comfortable for everyday TV. A cinema seat is nearer 40°, which here takes <output data-calc="round(big)"></output> inches.</p>
<div class="ask"><p>Shall I pick models?</p><button data-answer="Suggest three TVs for a sofa {feet} feet away.">Suggest three</button></div>
</div>
```

## A short one: two lines and what to do with them

Asked "I need to be at the airport at 6:40 tomorrow, when do I leave? it's 35 min away"

There is nothing to draw. The answer is a time, it depends on two values, and
the next step is a press.

```interleave
<div data-part="leave" data-be="400" data-drive="35" data-spare="10" data-let="go: be - drive - spare; wake: go - 60">
<p class="say">Leave at <b><output data-calc="go" data-format="clock"></output></b>. That is <input class="v" type="number" min="5" max="180" data-bind="drive" aria-label="Minutes of driving"> minutes of driving and <input class="v" type="number" min="0" max="60" data-bind="spare" aria-label="Minutes to spare"> to spare before <input class="v" type="time" data-bind="be" aria-label="Time to be there">.</p>
<p><button data-answer="Set an alarm for {wake | clock}.">Set an alarm for <output data-calc="wake" data-format="clock"></output></button></p>
</div>
```

## A follow-up: what changed, with the last one a press away

Asked for a shorter message, then "a bit warmer".

```interleave
<div data-part="note" data-v="2">
<p class="say">Warmer, for eight more words.</p>
<div class="chips"><button data-do="v = 1">1 · shorter</button><button data-do="v = 2">2 · warmer</button></div>
<div data-when="v = 2"><div class="draft"><p>Would you have time for a quick chat next week? It'd be great to catch up.</p></div>
<p><del>Do you have time to meet</del> <ins>Would you have time for a quick chat</ins> next week? <ins>It'd be great to catch up.</ins></p></div>
<div data-when="v = 1"><div class="draft"><p>Do you have time to meet next week?</p></div></div>
<div class="ask"><p>Send it as it is?</p><button data-answer="Send version {v}.">Send this one</button><button data-answer="Make version {v} a little more formal.">More formal</button></div>
</div>
```
