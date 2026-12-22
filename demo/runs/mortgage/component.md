**Yes, probably, if you already have an emergency fund, no higher-interest debt, and are getting any full employer retirement match.** Paying extra is effectively a guaranteed 6.4% return, which is hard to beat without taking risk.

Assuming a fixed rate and a standard principal-and-interest loan:

| | Current | With extra $300/mo |
|---|---:|---:|
| Principal + interest | ~$2,434/mo | ~$2,734/mo |
| Time to payoff | 28 years | ~21 years 2 months |
| Remaining interest | ~$438,000 | ~$315,000 |

You'd save about **$123,000 in interest** and finish nearly **7 years early**.

**When something else should come first**
- **Employer match:** this usually beats prepaying by a wide margin.
- **Credit cards or other debt above 6.4%:** pay that first.
- **Thin cash cushion:** build up 3-6 months of expenses. Extra payments are hard to get back without selling or borrowing.
- **Long-term investing:** stocks may earn more over 20+ years, especially in a tax-advantaged account, but that isn't guaranteed. Splitting the $300 is reasonable.

If you itemize and deduct mortgage interest, your effective return from prepaying is somewhat below 6.4%.

If you go ahead, check for a prepayment penalty and make sure the extra is applied **to principal**, not to future payments. If rates fall, refinancing could also help, and you can still pay extra afterward.

Try other amounts here:

```html
<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
body{font-family:system-ui,sans-serif;margin:0;padding:12px;background:#fff;color:#1f2937}
.card{max-width:480px;border:1px solid #d1d5db;border-radius:12px;padding:18px}
label{display:flex;justify-content:space-between;font-weight:600}
input{width:100%;margin:16px 0;accent-color:#2563eb}
.row{display:flex;justify-content:space-between;padding:9px 0;border-top:1px solid #e5e7eb}
.row b{text-align:right}
</style>
</head>
<body>
<div class="card">
<label for="extra"><span>Extra per month</span><span id="amount"></span></label>
<input id="extra" type="range" min="0" max="1500" step="50" value="300">
<div aria-live="polite">
<div class="row"><span>Paid off in</span><b id="time"></b></div>
<div class="row"><span>Time saved</span><b id="saved"></b></div>
<div class="row"><span>Interest saved</span><b id="interest"></b></div>
</div>
</div>
<script>
const P=380000,r=.064/12,N=336;
const payment=P*r/(1-Math.pow(1+r,-N));
const baseInterest=payment*N-P;
const $=id=>document.getElementById(id);
const money=x=>'$'+Math.round(x).toLocaleString('en-US');
const duration=m=>Math.floor(m/12)+' yr '+(m%12)+' mo';
function update(){
  const extra=Number($('extra').value);
  let months=N,saved=0;
  if(extra>0){
    let balance=P,interest=0;
    months=0;
    while(balance>.005&&months<N){
      const charge=balance*r;
      interest+=charge;
      balance=Math.max(0,balance+charge-payment-extra);
      months++;
    }
    saved=baseInterest-interest;
  }
  $('amount').textContent=money(extra);
  $('time').textContent=duration(months);
  $('saved').textContent=duration(N-months);
  $('interest').textContent=money(saved);
}
$('extra').addEventListener('input',update);
update();
</script>
</body>
</html>
```

Do you have an employer match you're not maxing out, or any other debt? Those are the two things most likely to change the answer.
