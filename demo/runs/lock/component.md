A pin tumbler lock has a cylinder (the **plug**) that rotates inside a fixed **housing**. Small spring-loaded pins cross the boundary between them, and only the right key moves them all out of the way.

- **Pin stacks:** Each chamber holds a **key pin** at the bottom, a **driver pin** above it, and a spring pushing both down. Key pins vary in length, and drivers are often about the same length.
- **No key:** The springs push the driver pins partway into the plug. They straddle the **shear line**, the gap between plug and housing, so the plug can't turn.
- **Right key:** Each cut lifts its stack so that the break between the two pins sits exactly at the shear line. With nothing crossing it, the plug turns and moves a cam or tailpiece that retracts the bolt or latch.
- **Wrong key:** A cut that's too high pushes a key pin up across the line. A cut that's too deep leaves a driver pin across it. One misaligned pin is enough to block the plug.

Try changing the key's cuts, then turning it:

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<style>
  body{margin:0;font:14px system-ui,sans-serif;color:#1f2933}
  .card{background:#f7f8fa;border:1px solid #d5dae1;border-radius:10px;padding:14px;max-width:560px;margin:auto;box-sizing:border-box}
  svg{display:block;width:100%;height:auto}
  .sliders{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin:8px 0}
  .sliders label{text-align:center;font-size:12px}
  input{width:100%;box-sizing:border-box;margin:4px 0 0}
  .row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
  button{font:inherit;padding:7px 12px;border:1px solid #9aa5b1;border-radius:6px;background:#fff;color:#1f2933;cursor:pointer}
  button.main{background:#245a9c;color:#fff;border-color:#245a9c}
  .bottom{display:flex;gap:14px;align-items:center;margin-top:10px}
  .bottom svg{width:96px;flex:none}
  #plug{transition:transform .5s;transform-origin:50px 50px}
  #status{line-height:1.4}
  .legend{font-size:12px;margin:6px 0}
  .dot{display:inline-block;width:10px;height:10px;border-radius:2px;margin:0 4px 0 10px}
</style>
</head>
<body>
<div class="card">
  <svg id="side" viewBox="0 0 520 230" role="img" aria-label="Side cutaway of a five-pin lock"></svg>
  <div class="legend">
    <span class="dot" style="background:#3e7cb1;margin-left:0"></span>Driver pin
    <span class="dot" style="background:#d9822b"></span>Key pin
    <span class="dot" style="background:#c62828"></span>Shear line
  </div>
  <div class="sliders" id="sliders"></div>
  <div class="row">
    <button class="main" id="turn">Turn key</button>
    <button id="correct">Use correct key</button>
    <button id="toggle">Remove key</button>
  </div>
  <div class="bottom">
    <svg viewBox="0 0 100 100" role="img" aria-label="Front view of the lock">
      <circle cx="50" cy="50" r="46" fill="#aeb7c2"/>
      <g id="plug">
        <circle cx="50" cy="50" r="29" fill="#e6c766" stroke="#8a6d1d"/>
        <rect x="46" y="29" width="8" height="38" rx="2" fill="#3a3222"/>
      </g>
    </svg>
    <div id="status" aria-live="polite"></div>
  </div>
</div>
<script>
const pins=[2,4,1,3,0];
let cuts=[2,1,3,3,4], inserted=true, turned=false;
const SHEAR=130, X=i=>130+i*75;
const $=id=>document.getElementById(id);
const box=$('sliders');
pins.forEach((_,i)=>{
  const l=document.createElement('label');
  l.textContent='Cut '+(i+1)+' depth';
  const s=document.createElement('input');
  s.type='range';s.min=0;s.max=4;s.step=1;s.value=cuts[i];
  s.oninput=()=>{cuts[i]=+s.value;turned=false;draw();};
  l.appendChild(s);box.appendChild(l);
});
const rect=(x,y,w,h,f,e='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${e}/>`;
function spring(x,a,b){
  let p=`M${x} ${a}`;
  for(let k=1;k<=8;k++)p+=` L${x+(k===8?0:(k%2?8:-8))} ${a+(b-a)*k/8}`;
  return `<path d="${p}" fill="none" stroke="#59636e" stroke-width="1.5"/>`;
}
function blocked(){
  return pins.map((p,i)=>!inserted||cuts[i]!==p?i+1:0).filter(Boolean);
}
function draw(){
  let s=rect(80,14,410,116,'#aeb7c2')+rect(80,130,410,86,'#e6c766');
  pins.forEach((_,i)=>{s+=rect(X(i)-13,24,26,172,'#fff');});
  s+=rect(80,150,395,60,'#fff');
  if(inserted){
    let d='M80 210 L80 150';
    cuts.forEach((c,i)=>{
      const y=150+9*c;
      d+=` L${X(i)-10} ${y} L${X(i)+10} ${y}`;
      if(i<4)d+=` L${X(i)+37} 150`;
    });
    d+=' L465 198 L455 210 Z';
    s+=`<path d="${d}" fill="#8d99a6" stroke="#59636e"/>`;
    s+='<circle cx="44" cy="180" r="36" fill="#8d99a6" stroke="#59636e"/><circle cx="32" cy="180" r="8" fill="#f7f8fa"/>';
  }
  pins.forEach((p,i)=>{
    const len=20+9*p, bottom=inserted?150+9*cuts[i]:195, top=bottom-len;
    s+=spring(X(i),25,top-54);
    s+=rect(X(i)-11,top-54,22,54,'#3e7cb1','rx="2"');
    s+=rect(X(i)-11,top,22,len,'#d9822b','rx="3"');
  });
  s+=`<line x1="80" x2="490" y1="${SHEAR}" y2="${SHEAR}" stroke="#c62828" stroke-width="2" stroke-dasharray="6 4"/>`;
  $('side').innerHTML=s;
  $('toggle').textContent=inserted?'Remove key':'Insert key';
  $('turn').disabled=!inserted;
  $('plug').style.transform=turned?'rotate(90deg)':'rotate(0deg)';
  const b=blocked();
  $('status').textContent=!inserted?'No key: driver pins cross the shear line, so the plug is locked.'
    :turned?'Unlocked: the plug has turned.'
    :b.length?'Blocked at pin '+b.join(', ')+'.'
    :'All pins are aligned at the shear line. Turn the key.';
}
$('turn').onclick=()=>{
  if(blocked().length){
    $('plug').style.transform='rotate(4deg)';
    setTimeout(draw,250);
  }else{turned=!turned;draw();}
};
$('correct').onclick=()=>{
  cuts=[...pins];inserted=true;turned=false;
  box.querySelectorAll('input').forEach((s,i)=>s.value=cuts[i]);
  draw();
};
$('toggle').onclick=()=>{inserted=!inserted;turned=false;draw();};
draw();
</script>
</body>
</html>
```

The front view below the controls shows the plug rotating. The side cutaway stays in the unturned position so you can see the pins.

This design can be picked because real locks have tiny manufacturing differences. Under light turning pressure, the pins tend to bind one at a time rather than all at once, so each can be lifted to the shear line individually. Higher-security locks counter this with specially shaped pins, tighter tolerances, or additional locking mechanisms.
