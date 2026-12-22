```interleave
<div data-part="pizza" data-eat="1140" data-people="5" data-fridge="20" data-let="flour: people * 150; mix: 4320 + eat - 240 - fridge * 60; mx: 320 - (fridge + 4) * 5.5556; sat: 320 - eat / 60 * 5.5556; fri: sat - 133.33; last: eat + (people - 1) * 10">
<p class="say">I took 7 as <input class="v" type="time" data-bind="eat" aria-label="Time to eat"> in the evening, with a 12-inch pizza each for <input class="v" type="number" min="1" max="12" data-bind="people" aria-label="People"> people. A slow rise in the fridge gives the best flavour and leaves little to do on the day.</p>
<h1>Make the dough <span data-when="mix >= 4320">Saturday</span><span data-when="mix >= 2880 and mix < 4320">Friday</span><span data-when="mix < 2880">Thursday</span> at <output data-calc="mix % 1440" data-format="clock"></output></h1>
<p>Mix and knead for about 15 minutes, leave it covered on the counter for 45, then give it <input class="v" type="number" min="8" max="48" data-bind="fridge" aria-label="Hours in the fridge"> hours in <span data-ref="cold">the fridge</span>. Anything from 8 to 48 works, so start when it suits you. <span data-when="fridge < 16">Under 16 hours it will taste a little plainer.</span></p>
<aside class="note"><b>Shops</b> Friday is Christmas Day, so buy flour, yeast and toppings by Thursday.</aside>
<figure class="wide">
<svg viewBox="0 0 340 112" role="img" aria-label="A line from Thursday to Saturday, with the dough at its start, the fridge in the middle and the pizza at the end">
<path d="M20 44 H320" stroke="var(--line)" stroke-width="3"/>
<path data-name="cold" stroke="var(--accent-soft)" stroke-width="24" data-set="d: M{mx + 5.56} 44 H303.3"/>
<text y="22" text-anchor="middle" data-set="x: {(mx + 308.9) / 2}"><tspan data-calc="fridge"></tspan> h in the fridge</text>
<g data-name="pie"><circle cx="322" cy="44" r="14" fill="#c98a4b"/><circle cx="322" cy="44" r="11" fill="#f0c95c"/><circle cx="318" cy="40" r="2.6" fill="#b8402f"/><circle cx="327" cy="43" r="2.6" fill="#b8402f"/><circle cx="320" cy="49" r="2.6" fill="#b8402f"/></g>
<circle r="13" cy="44" fill="#f1e2c4" stroke="#a98a5b" stroke-width="2" data-set="cx: {mx}" data-drag="fridge" data-range="8,48" data-track="253.3,31.1" data-step="1" aria-label="When you make the dough"/>
<text y="76" text-anchor="middle" data-set="x: {mx}"><tspan data-calc="mix % 1440" data-format="clock"></tspan></text>
<text x="338" y="76" text-anchor="end"><tspan data-calc="eat" data-format="clock"></tspan></text>
<path stroke="var(--faint)" stroke-width="1" data-set="d: M{fri} 88 V108 M{sat} 88 V108"/>
<text y="104" text-anchor="middle" fill="var(--muted)" data-set="x: {(20 + fri) / 2}">Thu</text>
<text y="104" text-anchor="middle" fill="var(--muted)" data-set="x: {(fri + sat) / 2}">Fri</text>
<text y="104" text-anchor="middle" fill="var(--muted)" data-set="x: {(sat + 320) / 2}">Sat</text>
</svg>
<figcaption>Drag the dough to change when you make it.</figcaption>
</figure>
<h2>What goes in</h2>
<p><b><output data-calc="flour"></output> g</b> bread flour, <b><output data-calc="round(flour * 0.65)"></output> g</b> cool water, <b><output data-calc="round(flour * 0.025)"></output> g</b> salt, <b><output data-calc="round(flour * 0.02)"></output> g</b> olive oil and <b><output data-calc="round(flour * 0.004, 1)"></output> g</b> instant yeast (about <output data-calc="round(flour * 0.004 / 3.1, 1)"></output> tsp).</p>
<h2>On Saturday</h2>
<ol class="line">
<li><b><output data-calc="eat - 180" data-format="clock"></output></b>Out of the fridge; shape <output data-calc="people"></output> <span data-when="people = 1">ball</span><span data-when="people > 1">balls</span> and cover</li>
<li><b><output data-calc="eat - 60" data-format="clock"></output></b>Oven on as hot as it goes, with a stone or upturned tray inside</li>
<li><b><output data-calc="eat - 20" data-format="clock"></output></b>Stretch and top the first one</li>
<li class="mark"><b><output data-calc="eat - 10" data-format="clock"></output></b>First pizza in, for 8 to 10 minutes</li>
</ol>
<p data-when="people > 1">Baking one at a time, <span data-ref="pie">the last pizza</span> comes out around <output data-calc="last" data-format="clock"></output>. Slice and share each as it lands. The balls are ready when they look puffy and a poke springs back slowly; a cold kitchen can add half an hour.</p>
<p data-when="people = 1">The ball is ready when it looks puffy and a poke springs back slowly; a cold kitchen can add half an hour.</p>
<details><summary>Do it all on Saturday instead</summary>
<p>Use <output data-calc="round(flour * 0.008, 1)"></output> g of yeast and lukewarm water. Mix at <output data-calc="eat - 270" data-format="clock"></output>, let it rise on the counter for about 2 hours, and shape the balls at <output data-calc="eat - 135" data-format="clock"></output>. The oven and baking times stay the same.</p>
</details>
<p><button data-answer="Give me toppings and a full shopping list for {people} pizzas.">Get toppings and a shopping list</button></p>
</div>
```
