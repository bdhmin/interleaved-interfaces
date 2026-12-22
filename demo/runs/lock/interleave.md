```interleave
<p class="say">Spring-loaded pins drop across the joint between the lock's core and its housing, which fastens the two together. The right key lifts each pin to exactly the height where nothing crosses that joint.</p>
<div data-part="lock" data-push="45" data-off="0" data-turn="0" data-let="out: (100 - push) * 2; cut: 124 + off; u1: 90 + out; u2: 130 + out; u3: 170 + out; u4: 210 + out; u5: 250 + out; y1: min(148, max(112, 120 - abs(u1 - 90), 132 - abs(u1 - 130), cut - abs(u1 - 170), 136 - abs(u1 - 210), 128 - abs(u1 - 250), u1 - 142)); y2: min(148, max(112, 132 - abs(u2 - 130), cut - abs(u2 - 170), 136 - abs(u2 - 210), 128 - abs(u2 - 250), u2 - 142)); y3: min(148, max(112, cut - abs(u3 - 170), 136 - abs(u3 - 210), 128 - abs(u3 - 250), u3 - 142)); y4: min(148, max(112, 136 - abs(u4 - 210), 128 - abs(u4 - 250), u4 - 142)); y5: min(148, max(112, 128 - abs(u5 - 250), u5 - 142)); t1: y1 - 20; t2: y2 - 32; t3: y3 - 24; t4: y4 - 36; t5: y5 - 28; b1: if(abs(t1 - 100) > 1, 1, 0); b2: if(abs(t2 - 100) > 1, 1, 0); b3: if(abs(t3 - 100) > 1, 1, 0); b4: if(abs(t4 - 100) > 1, 1, 0); b5: if(abs(t5 - 100) > 1, 1, 0); jam: b1 + b2 + b3 + b4 + b5; turned: if(jam = 0, turn, min(turn, 2))">
<h1><span data-when="jam > 1"><output data-calc="jam"></output> pins are holding it locked</span><span data-when="jam = 1">One pin is enough to hold it locked</span><span data-when="jam = 0">Every pin is lined up, so the core can turn</span></h1>
<figure class="wide">
<svg viewBox="0 0 330 196" role="img" aria-label="A lock cut open from the side, with a key sliding in under five spring-loaded pin stacks">
<defs><clipPath id="lockview"><rect x="0" y="0" width="330" height="196"/></clipPath></defs>
<rect x="64" y="14" width="256" height="178" rx="5" fill="var(--paper-3)" stroke="var(--line)" data-name="housing"/>
<rect x="64" y="100" width="256" height="78" fill="var(--accent-soft)" stroke="var(--line)" data-name="core"/>
<path d="M82 22 H98 V112 H122 V22 H138 V112 H162 V22 H178 V112 H202 V22 H218 V112 H242 V22 H258 V112 H298 V162 H64 V112 H82 Z" fill="var(--paper)"/>
<text x="291" y="62" text-anchor="middle" font-size="12">housing</text>
<text x="291" y="174" text-anchor="middle" font-size="12">core</text>
<g clip-path="url(#lockview)">
<g data-name="key" data-set="transform: translate({0 - out} 0)">
<rect x="3" y="106" width="58" height="60" rx="18" fill="#c9a24b" stroke="#8a6a22"/>
<circle cx="22" cy="136" r="7" fill="var(--paper)" stroke="#8a6a22"/>
<path fill="#c9a24b" stroke="#8a6a22" data-set="d: M58 112 H82 L90 120 L98 112 H110 L130 132 L150 112 H{170 - (cut - 112)} L170 {cut} L{170 + cut - 112} 112 H186 L210 136 L234 112 L250 128 L260 118 L290 148 L280 160 H58 Z"/>
</g>
</g>
<g data-name="spring" fill="none" stroke="var(--muted)" stroke-width="1.5">
<path data-set="d: M90 22 l5 {(t1 - 58) / 6} l-10 {(t1 - 58) / 6} l10 {(t1 - 58) / 6} l-10 {(t1 - 58) / 6} l10 {(t1 - 58) / 6} l-5 {(t1 - 58) / 6}"/>
<path data-set="d: M130 22 l5 {(t2 - 58) / 6} l-10 {(t2 - 58) / 6} l10 {(t2 - 58) / 6} l-10 {(t2 - 58) / 6} l10 {(t2 - 58) / 6} l-5 {(t2 - 58) / 6}"/>
<path data-set="d: M170 22 l5 {(t3 - 58) / 6} l-10 {(t3 - 58) / 6} l10 {(t3 - 58) / 6} l-10 {(t3 - 58) / 6} l10 {(t3 - 58) / 6} l-5 {(t3 - 58) / 6}"/>
<path data-set="d: M210 22 l5 {(t4 - 58) / 6} l-10 {(t4 - 58) / 6} l10 {(t4 - 58) / 6} l-10 {(t4 - 58) / 6} l10 {(t4 - 58) / 6} l-5 {(t4 - 58) / 6}"/>
<path data-set="d: M250 22 l5 {(t5 - 58) / 6} l-10 {(t5 - 58) / 6} l10 {(t5 - 58) / 6} l-10 {(t5 - 58) / 6} l10 {(t5 - 58) / 6} l-5 {(t5 - 58) / 6}"/>
</g>
<g data-name="driver" fill="var(--second)">
<rect x="83" width="14" height="35" data-set="y: {t1 - 36}"/>
<rect x="123" width="14" height="35" data-set="y: {t2 - 36}"/>
<rect x="163" width="14" height="35" data-set="y: {t3 - 36}"/>
<rect x="203" width="14" height="35" data-set="y: {t4 - 36}"/>
<rect x="243" width="14" height="35" data-set="y: {t5 - 36}"/>
</g>
<g data-name="keypin" fill="var(--accent-ink)">
<path data-set="d: M83 {t1} H97 V{y1 - 7} L90 {y1} L83 {y1 - 7} Z"/>
<path data-set="d: M123 {t2} H137 V{y2 - 7} L130 {y2} L123 {y2 - 7} Z"/>
<path data-set="d: M163 {t3} H177 V{y3 - 7} L170 {y3} L163 {y3 - 7} Z"/>
<path data-set="d: M203 {t4} H217 V{y4 - 7} L210 {y4} L203 {y4 - 7} Z"/>
<path data-set="d: M243 {t5} H257 V{y5 - 7} L250 {y5} L243 {y5 - 7} Z"/>
</g>
<path d="M64 100 H320" stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="4 3" data-name="joint"/>
<g stroke="var(--danger)" stroke-width="4" stroke-linecap="round">
<path d="M81 100 H99" data-set="opacity: {b1}"/>
<path d="M121 100 H139" data-set="opacity: {b2}"/>
<path d="M161 100 H179" data-set="opacity: {b3}"/>
<path d="M201 100 H219" data-set="opacity: {b4}"/>
<path d="M241 100 H259" data-set="opacity: {b5}"/>
</g>
<circle cy="151" r="7" fill="var(--card)" stroke="var(--ink)" stroke-width="2" data-set="cx: {276 - out}" data-drag="push" data-range="0,100" data-track="76,276" data-step="1" aria-label="How far the key is in"/>
</svg>
<figcaption>Drag the dot near the key's tip to slide it in. Red marks a pin crossing the joint.</figcaption>
</figure>
<p>The key goes into the <span data-ref="core">core</span>, which has to spin inside the fixed <span data-ref="housing">housing</span>. Each stack has a <span data-ref="spring">spring</span> pushing down on a <span data-ref="driver">driver pin</span>, which rests on a <span data-ref="keypin">key pin</span>. With the key <input class="v" type="number" min="0" max="100" data-bind="push" aria-label="Percent of the way in">% of the way in, the pins ride up and down over its <span data-ref="key">ridges</span>.</p>
<h2>Why only one key fits</h2>
<p>The key pins have different lengths, and each cut in the key matches one of them: a long pin needs a deep cut. Then the gap between the key pin and the driver lands right on the <span data-ref="joint">joint</span>, called the shear line. Try a key whose middle cut is slightly off:</p>
<div class="chips"><button data-do="off = 0; push = 100; turn = 0">Right key</button><button data-do="off = 0 - 6; push = 100; turn = 0">Cut too shallow</button><button data-do="off = 6; push = 100; turn = 0">Cut too deep</button></div>
<p data-when="off < 0 and push = 100">The middle key pin is pushed up into the housing, so it blocks the core.</p>
<p data-when="off > 0 and push = 100">The middle driver pin hangs down into the core, so it blocks the turn.</p>
<h2>Then it turns</h2>
<figure class="beside">
<svg viewBox="0 0 260 200" role="img" aria-label="The lock sliced through its middle pin, seen from the front, with a core that turns when unlocked">
<g fill="var(--paper-3)"><circle cx="130" cy="139" r="56"/><rect x="106" y="14" width="48" height="90" rx="5"/></g>
<rect x="122" y="22" width="16" height="82" fill="var(--paper)"/>
<g data-set="transform: rotate({turned} 130 139)">
<circle cx="130" cy="139" r="39" fill="var(--accent-soft)" stroke="var(--ink)"/>
<path d="M122 101 H138 V148 H136 V162 H124 V148 H122 Z" fill="var(--paper)"/>
<rect x="126" width="8" fill="#c9a24b" stroke="#8a6a22" data-set="y: {y3}; height: {160 - y3}; opacity: {if(u3 < 290, 1, 0)}"/>
<path fill="var(--accent-ink)" data-set="d: M123 {t3} H137 V{y3 - 7} L130 {y3} L123 {y3 - 7} Z"/>
<circle cx="130" cy="170" r="7" fill="var(--card)" stroke="var(--ink)" stroke-width="2" data-drag="turn" data-range="0,90" data-around="130,139" data-from="90" data-sweep="90" data-step="1" aria-label="Turn the core"/>
</g>
<rect x="123" width="14" height="35" fill="var(--second)" data-set="y: {t3 - 36}"/>
<path fill="none" stroke="var(--muted)" stroke-width="1.5" data-set="d: M130 22 l5 {(t3 - 58) / 6} l-10 {(t3 - 58) / 6} l10 {(t3 - 58) / 6} l-10 {(t3 - 58) / 6} l10 {(t3 - 58) / 6} l-5 {(t3 - 58) / 6}"/>
</svg>
<figcaption>A slice through the middle pin. Drag the dot clockwise to turn the core.</figcaption>
</figure>
<p>Turn the key <input class="v" type="number" min="0" max="90" data-bind="turn" aria-label="Degrees of turn">°. <span data-when="jam > 0">For now the core only wiggles, because at least one pin still crosses the joint. Choose the right key above to free it.</span><span data-when="jam = 0">The key pins travel round with the core while the drivers stay behind in the housing. A piece on the back of the core turns too, and moves the bolt or latch.</span></p>
<details><summary>Why it can be picked</summary><p>The holes are never perfectly aligned. If you twist the core lightly, one pin usually binds before the others. Lift that pin to the joint and the core shifts a hair, leaving a ledge that holds its driver up. Then the next pin binds, and so on until none are left.</p></details>
</div>
```
