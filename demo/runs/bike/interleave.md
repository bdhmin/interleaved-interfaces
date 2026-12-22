```interleave
<div data-part="skip" data-sym="every" data-w="2" data-speed="11" data-let="pct: w / 16 / 12 * 100; limit: if(speed >= 11, 0.5, 0.75); px: 170 + w * 40">
<p class="say">When a chain skips only under hard load, wear is the usual reason: the chain rides up over teeth that no longer hold it. I assumed yours skips <select class="v" data-bind="sym" aria-label="When it skips"><option value="every">in most gears</option><option value="some">on one or two cogs</option><option value="beat">in a steady rhythm</option><option value="fresh">since I fitted a new chain</option></select>.</p>
<h1><span data-when="sym = every">Measure the chain before you adjust anything</span><span data-when="sym = some">Test the cable, then measure the chain</span><span data-when="sym = beat">Look for a stiff link</span><span data-when="sym = fresh">Your old cogs are probably worn out</span></h1>

<div data-when="sym = some">
<p>Turn the barrel adjuster, where the gear cable meets the rear derailleur or the shifter, a quarter turn and ride the same gear hard on a safe, flat stretch. If the skip gets better or worse, it's cable tension, so keep going in the direction that helped. If nothing changes, those cogs are likely worn, and the chain tells you how far.</p>
</div>

<div data-when="sym = every or sym = some">
<p>Pull the lower or upper run of chain tight and put a ruler's zero on the centre of one pin. Count 12 full links, each one a wide pair of plates plus a narrow pair. On a new chain, <span data-ref="pin">the pin</span> there sits exactly on <span data-ref="mark">12 inches</span>.</p>
<figure class="wide">
<svg viewBox="0 0 340 126" role="img" aria-label="A magnified chain pin above a ruler near the 12 inch mark">
<rect x="0" y="84" width="340" height="42" fill="var(--paper-2)"/>
<path d="M0 84 H340 M130 84 V94 M210 84 V94 M250 84 V98 M290 84 V94" stroke="var(--muted)" stroke-width="1.5" fill="none"/>
<g data-name="mark"><path d="M170 84 V102" stroke="var(--ink)" stroke-width="3"/><text x="170" y="118" text-anchor="middle">12 in</text></g>
<text x="210" y="114" text-anchor="middle">+1/16</text>
<text x="250" y="114" text-anchor="middle">+1/8</text>
<text x="292" y="114" text-anchor="middle">+3/16</text>
<g data-name="pin" data-drag="w" data-range="0,3" data-track="170,290" data-step="1" data-set="transform: translate({px} 40)" aria-label="Where the pin lands">
<path d="M0 -28 A28 28 0 0 1 0 28 C-40 28 -60 18 -100 18 L-340 18 V-18 L-100 -18 C-60 -18 -40 -28 0 -28 Z" fill="var(--paper-3)" stroke="var(--ink)" stroke-width="1.5"/>
<path d="M0 10 V44" stroke="var(--accent-ink)" stroke-width="2" stroke-dasharray="4 3"/>
<circle r="10" fill="var(--accent-ink)"/>
</g>
</svg>
<figcaption>The end of the twelfth link, magnified. Drag the pin to where yours lands.</figcaption>
</figure>
<p>If it lands <select class="v" data-bind="w" aria-label="Pin position"><option value="0">right on 12 inches</option><option value="1">1/16 inch past</option><option value="2">1/8 inch past</option><option value="3">3/16 inch past</option></select> on a bike with <input class="v" type="number" min="5" max="13" data-bind="speed" aria-label="Number of rear cogs"> rear cogs,
<span data-when="pct >= 1"><b>replace the chain and the rear cogs together</b>. A chain this long has usually worn the cogs to match, and a new chain would skip on them.</span>
<span data-when="pct >= limit and pct < 1"><b>replace the chain</b> and try it on the cogs you have. If the new one skips, the cogs need replacing too.</span>
<span data-when="pct < limit"><b>the chain is still within its limit</b>, so look elsewhere.</span></p>
<p data-when="pct < limit and sym = every">Check the front ring for teeth hooked like shark fins. If the pedals lurch forward while the chain stays put on its teeth, the freehub inside the rear wheel is slipping, which is a job for a shop.</p>
<p data-when="pct < limit and sym = some">Look for hooked or thinned teeth on the cogs that skip. If they look healthy, have a shop check whether the derailleur hanger is bent.</p>
</div>

<div data-when="sym = beat">
<p>Pedal backwards slowly by hand and watch the chain pass the two small wheels on the rear derailleur. A stiff link stays kinked and makes the derailleur arm twitch each time it comes round.</p>
<p>Oil that link and flex it gently from side to side until it bends freely. If a plate is cracked or a pin sticks out, stop riding on it and replace the chain. If every link moves freely, look for a bent or damaged tooth.</p>
</div>

<div data-when="sym = fresh">
<p>Old cogs wear to the shape of the old, longer chain, so a new chain can't seat fully and climbs over the teeth when you push. If it skips mainly on the cogs you use most, replace the rear cogs.</p>
<p>If it skips everywhere, first check that the chain matches your number of gears and that the joining link isn't stiff.</p>
</div>

<p>Until it's fixed, stay seated and use an easier gear on climbs. A skip while you're standing can throw you off the pedals.</p>

<div class="ask" data-when="(sym = every or sym = some) and pct >= limit"><p>Does yours measure like this?</p><button data-answer="My chain is {w}/16 inch past 12 inches on a bike with {speed} rear cogs. Help me choose the right replacement parts.">Yes, help me choose parts</button></div>
</div>
```
