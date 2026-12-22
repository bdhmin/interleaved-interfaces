Seasons come from Earth's tilt, not its distance from the Sun. Earth's axis leans about 23.4° and points the same way in space all year, so each hemisphere leans toward the Sun for part of the orbit and away from it half a year later.

Leaning toward the Sun warms a hemisphere in two ways:

- **More direct light:** the Sun climbs higher, so its energy is concentrated on less ground.
- **Longer days:** there is more time to heat up and less time to cool off.

Move the date to see this, then set the tilt to 0° and watch the seasons nearly vanish.

```html
<!DOCTYPE html>
<html><head><meta charset="utf-8"><style>
body{margin:0;font:14px system-ui,sans-serif;color:#e8ecf4}
.c{background:#141b2d;border-radius:12px;padding:16px;max-width:600px;margin:auto;box-sizing:border-box}
svg{width:100%;display:block}
label{display:block;margin-top:10px}
input{width:100%;accent-color:#ffc94d;margin:6px 0 0}
table{width:100%;border-collapse:collapse;margin-top:14px}
th,td{text-align:left;padding:6px 4px;border-top:1px solid #33405e}
th{font-weight:600}.n{color:#ffb35c}.s{color:#7fe0c3}
p{margin:12px 0 0;color:#b9c3d8}
</style></head><body><div class="c">
<svg viewBox="0 0 560 230" role="img" aria-label="Sunlight arriving from the left at a tilted Earth">
<g stroke="#ffc94d" stroke-width="2" opacity=".7">
<path d="M20 45H285M20 80H258M20 115H248M20 150H258M20 185H285"/></g>
<text x="20" y="30" fill="#ffc94d" font-size="14">Sunlight</text>
<circle cx="340" cy="115" r="85" fill="#3f83d6"/>
<path d="M340 30A85 85 0 0 1 340 200Z" fill="#0a1020" opacity=".65"/>
<g id="g"><path d="M340 8V222" stroke="#fff" stroke-width="2"/>
<path d="M255 115H425" stroke="#fff" stroke-dasharray="4 4" opacity=".6"/>
<path d="M275 60H405" stroke="#ffb35c" stroke-width="3"/>
<path d="M275 170H405" stroke="#7fe0c3" stroke-width="3"/></g>
<text x="450" y="65" fill="#ffb35c" font-size="14">40° North</text>
<text x="450" y="175" fill="#7fe0c3" font-size="14">40° South</text>
</svg>
<label>Date: <b id="dt"></b><input id="d" type="range" min="1" max="365" value="172"></label>
<label>Axis tilt: <b id="tt"></b><input id="t" type="range" min="0" max="23.4" step="0.1" value="23.4"></label>
<table><tr><th></th><th class="n">40° North</th><th class="s">40° South</th></tr>
<tr><td>Noon Sun height</td><td id="an"></td><td id="as"></td></tr>
<tr><td>Daylight</td><td id="hn"></td><td id="hs"></td></tr>
<tr><td>Solar energy per day*</td><td id="en"></td><td id="es"></td></tr></table>
<p>Distance to Sun: <b id="r"></b></p>
<p>*Per square meter at the top of the atmosphere. Side view, not to scale; it shows only the lean toward or away from the Sun.</p>
</div><script>
const $=i=>document.getElementById(i),R=Math.PI/180;
function u(){
 const d=+$('d').value,t=+$('t').value;
 const dec=Math.asin(Math.sin(t*R)*Math.sin(2*Math.PI*(d-80)/365));
 const k=1-.0167*Math.cos(2*Math.PI*(d-3)/365);
 $('dt').textContent=new Date(Date.UTC(2025,0,d)).toLocaleDateString('en-US',{month:'long',day:'numeric',timeZone:'UTC'});
 $('tt').textContent=t.toFixed(1)+'°';
 $('g').setAttribute('transform','rotate('+(-dec/R)+' 340 115)');
 for(const [s,l] of [['n',40*R],['s',-40*R]]){
  const H=Math.acos(Math.max(-1,Math.min(1,-Math.tan(l)*Math.tan(dec))));
  const e=24*1.361/Math.PI/(k*k)*(H*Math.sin(l)*Math.sin(dec)+Math.cos(l)*Math.cos(dec)*Math.sin(H));
  $('a'+s).textContent=(90-Math.abs(l-dec)/R).toFixed(0)+'°';
  $('h'+s).textContent=(24*H/Math.PI).toFixed(1)+' hours';
  $('e'+s).textContent=e.toFixed(1)+' kWh';
 }
 $('r').textContent=(149.6*k).toFixed(1)+' million km';
}
$('d').oninput=$('t').oninput=u;u();
</script></body></html>
```

Your assumption is a common one, and the distance does change, but only by about 3% over the year. Two facts show it isn't the main cause:

- Earth is **closest** to the Sun in early January, during the northern winter.
- The hemispheres have **opposite seasons** at the same time, even though the whole planet is at essentially the same distance.

By contrast, at 40° north the tilt means about three times as much incoming solar energy per day in late June as in late December.
