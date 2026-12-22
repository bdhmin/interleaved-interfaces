Aperture is the opening in your lens that lets light in. The f-number tells you its size, and it runs backwards: **a smaller number means a bigger hole**.

| | f/2.8 | f/8 |
|---|---|---|
| Opening | Wide | Narrow |
| Light | 8× more | Less |
| Background | Blurrier | Sharper |
| Good for | Portraits, dim rooms | Landscapes, groups |

Drag the slider to see both effects:

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<style>
  body{margin:0;font-family:system-ui,sans-serif;background:transparent}
  .card{max-width:520px;margin:auto;padding:16px;box-sizing:border-box;background:#1d222b;color:#eef1f5;border-radius:12px}
  .scene{width:100%;display:block;border-radius:8px}
  .row{display:flex;gap:16px;align-items:center;margin-top:14px}
  .row svg{width:84px;flex:none}
  .info{flex:1;font-size:14px;line-height:1.6}
  .f{font-size:24px;font-weight:700}
  input{width:100%;margin:14px 0 4px;accent-color:#ffc065}
  .ends{display:flex;justify-content:space-between;font-size:12px;color:#b4bdca}
</style>
</head>
<body>
<div class="card">
  <svg class="scene" viewBox="0 0 400 210" role="img" aria-label="A person in front of trees and lights, with background blur that changes with aperture">
    <defs>
      <filter id="b" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur id="g" stdDeviation="6"/></filter>
    </defs>
    <rect width="400" height="210" fill="#58799c"/>
    <g filter="url(#b)">
      <rect x="-30" y="-30" width="460" height="190" fill="#58799c"/>
      <rect x="-30" y="150" width="460" height="90" fill="#4c7050"/>
      <g fill="#6b4a35"><rect x="50" y="105" width="10" height="55"/><rect x="118" y="112" width="8" height="45"/><rect x="292" y="108" width="9" height="50"/><rect x="354" y="102" width="10" height="58"/></g>
      <g fill="#2f5b3e"><path d="M55 30 90 120H20z"/><path d="M122 55 150 122H94z"/><path d="M296 45 326 120H266z"/><path d="M359 28 396 118H322z"/></g>
      <g fill="#ffe08a"><circle cx="25" cy="60" r="4"/><circle cx="85" cy="48" r="4"/><circle cx="145" cy="42" r="4"/><circle cx="205" cy="40" r="4"/><circle cx="265" cy="42" r="4"/><circle cx="325" cy="48" r="4"/><circle cx="382" cy="60" r="4"/></g>
    </g>
    <path d="M140 210c0-46 24-62 60-62s60 16 60 62z" fill="#d9573f"/>
    <rect x="188" y="128" width="24" height="30" rx="10" fill="#d99f78"/>
    <ellipse cx="200" cy="103" rx="29" ry="35" fill="#edb58c"/>
    <path d="M169 103c-4-52 66-52 62 0-6-18-18-24-31-24s-25 6-31 24z" fill="#3b2820"/>
    <circle cx="189" cy="104" r="3" fill="#2b1d18"/><circle cx="211" cy="104" r="3" fill="#2b1d18"/>
    <path d="M189 119q11 9 22 0" fill="none" stroke="#8c4236" stroke-width="2.5" stroke-linecap="round"/>
  </svg>

  <input id="s" type="range" min="0" max="6" step="1" value="1" aria-label="Aperture">
  <div class="ends"><span>Wide opening</span><span>Narrow opening</span></div>

  <div class="row">
    <svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="#0c0f14" stroke="#7d8897" stroke-width="3"/><circle id="hole" cx="50" cy="50" r="30" fill="#fff2cf"/></svg>
    <div class="info" aria-live="polite">
      <div class="f" id="f"></div>
      <div id="light"></div>
      <div id="shutter"></div>
    </div>
  </div>
</div>
<script>
  const stops=[2,2.8,4,5.6,8,11,16];
  const light=["16× the light of f/8","8× the light of f/8","4× the light of f/8","2× the light of f/8","Baseline light","½ the light of f/8","¼ the light of f/8"];
  const shutter=["1/2000","1/1000","1/500","1/250","1/125","1/60","1/30"];
  const $=id=>document.getElementById(id);
  function draw(){
    const i=+$("s").value,n=stops[i];
    $("g").setAttribute("stdDeviation",(18/n).toFixed(2));
    $("hole").setAttribute("r",(86/n).toFixed(1));
    $("f").textContent="f/"+n;
    $("light").textContent=light[i];
    $("shutter").textContent="Same brightness at: "+shutter[i]+" s shutter";
    $("s").setAttribute("aria-valuetext","f/"+n);
  }
  $("s").addEventListener("input",draw);
  draw();
</script>
</body>
</html>
```

The photo stays equally bright in the demo because the shutter speed changes to compensate. Your camera does the same in aperture priority mode, within its limits. That's the tradeoff: at f/8 in dim light, the slower shutter can blur movement, or the camera may raise ISO and add noise.

**Try it yourself:** set the dial to **A** or **Av**, stand close to an object with the background far behind it, and focus on the object. Take one shot at f/2.8 and one at f/8. If your lens doesn't go to f/2.8, use its lowest number. Many kit lenses start around f/3.5 to f/5.6, so zooming in and getting closer will help you get more blur.
