```interleave
<p class="say">That's a very common guess, but Earth is actually closest to the Sun in early January, in the middle of the northern winter.</p>
<div data-part="seasons" data-day="356" data-lat="40" data-hemi="1" data-tilt="23.4" data-let="p: 2 * pi * (day - 355) / 365; r: 125 * 66 / sqrt((66 * cos(p)) ^ 2 + (125 * sin(p)) ^ 2); ex: 170 + r * cos(p); ey: 105 - r * sin(p); spin: 0 - p * 180 / pi; s: lat * hemi * pi / 180; dec: 0 - tilt * cos(p); high: 90 - abs(lat * hemi - dec); hr: high * pi / 180; foot: min(26 / sin(hr), 170); bx: 110 * cos(hr); by: 110 * sin(hr); c: clamp(0 - tan(s) * tan(dec * pi / 180), -1, 1); ac: abs(c); arc: sqrt(1 - ac) * (1.5707288 - 0.2121144 * ac + 0.074261 * ac ^ 2 - 0.0187293 * ac ^ 3); light: if(c < 0, pi - arc, arc) * 1440 / pi; month: if(day <= 31, 'January', if(day <= 59, 'February', if(day <= 90, 'March', if(day <= 120, 'April', if(day <= 151, 'May', if(day <= 181, 'June', if(day <= 212, 'July', if(day <= 243, 'August', if(day <= 273, 'September', if(day <= 304, 'October', if(day <= 334, 'November', 'December'))))))))))); before: if(day <= 31, 0, if(day <= 59, 31, if(day <= 90, 59, if(day <= 120, 90, if(day <= 151, 120, if(day <= 181, 151, if(day <= 212, 181, if(day <= 243, 212, if(day <= 273, 243, if(day <= 304, 273, if(day <= 334, 304, 334)))))))))))">
<h1>Seasons come from Earth's tilt: the half leaning toward the Sun gets higher sun and longer days</h1>
<figure class="wide">
<svg viewBox="0 0 340 210" role="img" aria-label="Earth on its orbit around the Sun, with its axis leaning the same way all year">
<ellipse cx="170" cy="105" rx="125" ry="66" fill="none" stroke="var(--line)" stroke-width="2"/>
<g fill="none" stroke="var(--faint)" stroke-width="1.5">
<path d="M0 -20 V20" data-set="transform: translate(45 105) rotate({tilt})"/>
<path d="M0 -20 V20" data-set="transform: translate(295 105) rotate({tilt})"/>
<path d="M0 -20 V20" data-set="transform: translate(170 39) rotate({tilt})"/>
<path d="M0 -20 V20" data-set="transform: translate(170 171) rotate({tilt})"/>
</g>
<circle data-name="sun" cx="170" cy="105" r="14" fill="#f2b233"/>
<text x="78" y="109">June</text>
<text x="262" y="109" text-anchor="end">December</text>
<text x="170" y="82" text-anchor="middle">March</text>
<text x="170" y="135" text-anchor="middle">September</text>
<g data-drag="day" data-range="0,365" data-around="170,105" data-from="-10" data-turn="left" data-step="1" data-set="transform: translate({ex} {ey})" aria-label="Earth, by day of the year">
<path data-name="axis" d="M0 -29 V29" stroke="var(--ink)" stroke-width="2.5" stroke-linecap="round" data-set="transform: rotate({tilt})"/>
<circle r="22" fill="#4f93d2"/>
<path d="M0 -22 A22 22 0 0 1 0 22 Z" fill="#12233d" fill-opacity="0.7" data-set="transform: rotate({spin})"/>
<g data-set="transform: rotate({tilt})"><path data-name="place" stroke="#ffffff" stroke-width="2.5" data-set="d: M{0 - 22 * cos(s)} {0 - 22 * sin(s)} H{22 * cos(s)}"/></g>
</g>
</svg>
<figcaption>Drag Earth around its orbit. Sizes and distances are not to scale.</figcaption>
</figure>
<p>The <span data-ref="axis">axis</span> points the same way all year. So the north leans toward the <span data-ref="sun">Sun</span> in June and away from it in December, and the south does the opposite.</p>
<div class="chips"><button data-do="day = 172">June 21</button><button data-do="day = 355">December 21</button></div>
<figure class="beside">
<svg viewBox="0 0 260 140" role="img" aria-label="A beam of noon sunlight spreading over the ground">
<path fill="#f2b233" fill-opacity="0.4" data-set="d: M{165 - foot / 2} 115 L{165 + foot / 2} 115 L{165 + foot / 2 - bx} {115 - by} L{165 - foot / 2 - bx} {115 - by} Z"/>
<path d="M10 115 H250" stroke="var(--line)" stroke-width="3"/>
<path data-name="patch" stroke="#d98b12" stroke-width="6" data-set="d: M{165 - foot / 2} 115 H{165 + foot / 2}"/>
<text x="165" y="135" text-anchor="middle">ground it lights</text>
</svg>
<figcaption>The width of the beam stays the same. Only its angle changes.</figcaption>
</figure>
<p>On <output data-calc="month"></output> <output data-calc="max(1, day - before)"></output>, at <span data-ref="place">latitude</span> <input class="v" type="number" min="0" max="55" data-bind="lat" aria-label="Latitude in degrees">° <select class="v" data-bind="hemi" aria-label="Hemisphere"><option value="1">north</option><option value="-1">south</option></select>, the noon Sun stands <output data-calc="round(high)"></output>° high. Its light <span data-ref="patch">spreads over</span> <output data-calc="round(1 / sin(hr), 1)"></output> times the ground it would cover from straight overhead, and more spread means less heating.</p>
<p>Daylight lasts about <output data-calc="round(light / 10) * 10" data-format="minutes"></output>, which sets how long the ground has to warm up.</p>
<p>Now try it with the axis upright:</p>
<div class="chips"><button data-do="tilt = 23.4">Tilted 23.4°</button><button data-do="tilt = 0">No tilt</button></div>
<p data-when="tilt = 0">Every place gets about 12 hours of daylight and the same noon Sun all year, so the seasons all but vanish.</p>
<h2>What distance does do</h2>
<p>Earth's distance varies by only about 3%, which makes sunlight about 7% stronger at the closest point than at the farthest. That affects the whole planet at once, so it can't explain why Australia has summer while Canada has winter.</p>
</div>
```
