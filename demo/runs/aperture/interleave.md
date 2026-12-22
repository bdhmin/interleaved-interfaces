```interleave
<p class="say">The f-number sets how wide the hole in your lens opens, and it runs backwards. f/2.8 is a wide hole: about 8 times the light of f/8, and a blurrier background. f/8 is a small hole: less light, but more of the scene in focus.</p>
<div data-part="aperture" data-stop="0" data-let="n: 2 ^ ((stop + 3) / 2); fnum: if(stop = 0, 2.8, if(stop = 1, 4, if(stop = 2, 5.6, if(stop = 3, 8, if(stop = 4, 11, 16))))); h: 2500 / (n * 0.03); near: 2000 * h / (h + 1950); far: 2000 * h / (h - 1950); deep: round((far - near) / 50) * 5; shut: if(stop = 4, 60, if(stop = 5, 30, 1000 / 2 ^ stop)); open: 2.828 / n; dot: 30 + stop * 56">
<h1>At f/<output data-calc="fnum"></output>, a zone about <output data-calc="deep"></output> cm deep looks sharp</h1>
<div class="chips"><button data-do="stop = 0">f/2.8</button><button data-do="stop = 3">f/8</button></div>
<figure class="wide">
<svg viewBox="0 0 340 208" role="img" aria-label="A lens opening on the left and the photo it takes on the right, above a scale of f-numbers">
<defs><clipPath id="ap-lens"><circle r="50"/></clipPath><clipPath id="ap-photo"><rect x="130" y="15" width="200" height="120" rx="4"/></clipPath></defs>
<g transform="translate(62 75)">
<circle r="54" fill="#17191c"/>
<circle r="50" fill="#44484f"/>
<g clip-path="url(#ap-lens)"><g data-set="transform: scale({open})">
<path d="M20 34.6 L-120 277 M-20 34.6 L-300 34.6 M-40 0 L-180 -242.5 M-20 -34.6 L120 -277 M20 -34.6 L300 -34.6 M40 0 L180 242.5" stroke="#1f2226" stroke-width="1.5" vector-effect="non-scaling-stroke" fill="none"/>
<path data-name="hole" d="M40 0 L20 34.6 L-20 34.6 L-40 0 L-20 -34.6 L20 -34.6 Z" fill="#f7e6ae"/>
</g></g>
</g>
<g clip-path="url(#ap-photo)">
<g data-name="back" data-set="style: filter: blur({4 * open}px)">
<rect x="110" y="0" width="240" height="105" fill="#c5dfee"/>
<rect x="110" y="98" width="240" height="60" fill="#8fb077"/>
<path d="M152 105 V90 M184 105 V92 M284 105 V92 M314 105 V90" stroke="#60462f" stroke-width="5"/>
<path d="M152 32 L170 92 H134 Z M184 50 L198 94 H170 Z M284 46 L299 94 H269 Z M314 28 L333 92 H295 Z" fill="#3f7050"/>
</g>
<g data-name="person">
<path d="M209 70 C206 36 254 36 251 70 L253 91 H207 Z" fill="#4a2f22"/>
<rect x="223" y="82" width="14" height="22" fill="#c98f6b"/>
<path d="M188 137 C188 108 208 100 223 99 Q230 107 237 99 C252 100 272 108 272 137 Z" fill="#c9503f"/>
<ellipse cx="230" cy="70" rx="16" ry="20" fill="#dda37e"/>
<path d="M213 66 C215 45 245 45 247 66 C238 63 232 59 229 54 C225 61 219 64 213 66 Z" fill="#4a2f22"/>
<circle cx="224" cy="70" r="1.8" fill="#26201d"/><circle cx="236" cy="70" r="1.8" fill="#26201d"/>
<path d="M224 79 Q230 84 236 79" fill="none" stroke="#7d3e31" stroke-width="1.6" stroke-linecap="round"/>
</g>
</g>
<path d="M30 168 H310" stroke="var(--line)" stroke-width="3"/>
<path d="M30 163 V173 M86 163 V173 M142 163 V173 M198 163 V173 M254 163 V173 M310 163 V173" stroke="var(--muted)" stroke-width="1.5"/>
<g fill="var(--muted)" font-size="12" text-anchor="middle"><text x="30" y="197">f/2.8</text><text x="86" y="197">f/4</text><text x="142" y="197">f/5.6</text><text x="198" y="197">f/8</text><text x="254" y="197">f/11</text><text x="310" y="197">f/16</text></g>
<circle cy="168" r="9" fill="var(--accent-ink)" data-set="cx: {dot}" data-drag="stop" data-range="0,5" data-track="30,310" data-step="1" aria-label="f-number"/>
</svg>
<figcaption>Drag the dot along the f-numbers. The blur is exaggerated so it shows at this size.</figcaption>
</figure>
<p>On a 50 mm lens, f/<select class="v" data-bind="stop" aria-label="f-number"><option value="0" selected>2.8</option><option value="1">4</option><option value="2">5.6</option><option value="3">8</option><option value="4">11</option><option value="5">16</option></select> makes the <span data-ref="hole">hole</span> about <output data-calc="round(50 / n)"></output> mm across. The number is a divisor, 50 ÷ <output data-calc="fnum"></output>, which is why a bigger one means a smaller hole.</p>
<aside class="note"><b>The sharp zone</b> Worked out for a full-frame camera with a 50 mm lens, focused 2 m away. Moving closer or zooming in makes it thinner.</aside>
<p><b>Focus.</b> The <span data-ref="person">person</span> you focus on stays sharp at any setting. What changes is how quickly things in front of and <span data-ref="back">behind them</span> go soft.</p>
<p><b>Light.</b> A smaller hole needs a longer exposure. On a bright overcast day at ISO 100, this one needs roughly 1/<output data-calc="shut" data-format="plain"></output> of a second. <span data-when="stop >= 4">That is slow enough for a moving person to smear.</span></p>
<p><b>Good for.</b> <span data-when="stop <= 1">One person against a soft background, or a dim room. Focus on the eyes, because there is little room for error.</span><span data-when="stop = 2 or stop = 3">Groups, street scenes and everyday shots where you want more than one thing sharp.</span><span data-when="stop = 4">Landscapes, where you want near and far both sharp.</span><span data-when="stop = 5">Scenes that need the most depth. Fine detail starts to soften slightly at openings this small, so use it only when you need it.</span></p>
<p><b>Try it.</b> Turn the mode dial to A (Av on Canon and Pentax): you pick the f-number and the camera picks the shutter speed. Photograph someone 2 m away, with the background far behind them, at f/2.8 and then f/8. If your lens won't go down to 2.8, as many starter zooms won't, use its lowest number.</p>
<div class="ask"><p>What do you want to shoot first?</p><button data-answer="Give me starting camera settings for portraits of people.">People</button><button data-answer="Give me starting camera settings for landscapes.">Landscapes</button><button data-answer="Give me starting camera settings for indoor and low-light photos.">Indoors, low light</button></div>
</div>
```
