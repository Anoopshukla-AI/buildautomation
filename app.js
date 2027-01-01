
document.querySelectorAll('[data-year]').forEach(e=>e.textContent=new Date().getFullYear());
const mbar=document.getElementById('mobilebar');
if(mbar){const onScroll=()=>mbar.classList.toggle('show',scrollY>620);addEventListener('scroll',onScroll,{passive:true});onScroll();}
const calc=document.getElementById('baip');
if(calc){
 const f=id=>document.getElementById(id);
 const fmt=n=>'₹'+Math.round(n).toLocaleString('en-IN');
 function run(){
  const people=+f('people').value,hours=+f('hours').value,cost=+f('cost').value,err=+f('errors').value;
  f('people-v').textContent=people;f('hours-v').textContent=hours;f('cost-v').textContent=fmt(cost);f('errors-v').textContent=err;
  const monthly=people*hours*4.33*cost, recoverable=monthly*0.65, errCost=err*cost*2;
  f('monthly').textContent=fmt(monthly);f('recoverable').textContent=fmt(recoverable+errCost);
  f('yearly').textContent=fmt((recoverable+errCost)*12);
  const audit=45000; f('payback').textContent=Math.max(1,Math.ceil(audit/Math.max(1,recoverable+errCost)))+' month(s) vs audit fee';
 }
 calc.addEventListener('input',run);run();
}
const form=document.getElementById('book-form');
if(form){form.addEventListener('submit',e=>{e.preventDefault();const d=new FormData(form);
 const body=[...d.entries()].map(([k,v])=>k+': '+v).join('\n');
 location.href='mailto:an.oops@hotmail.com?subject='+encodeURIComponent('Build Automation — Audit booking')+'&body='+encodeURIComponent(body);});}

// v6: reveal, counters, live incident clock
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{threshold:.15});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
const cio=new IntersectionObserver(es=>es.forEach(e=>{
 if(!e.isIntersecting)return;cio.unobserve(e.target);
 const end=+e.target.dataset.count,t0=performance.now();
 const tick=t=>{const k=Math.min(1,(t-t0)/1100);e.target.textContent=Math.round(end*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(tick);};
 requestAnimationFrame(tick);
}),{threshold:.6});
document.querySelectorAll('[data-count]').forEach(el=>cio.observe(el));
const clock=document.getElementById('liveclock');
if(clock){let sec=14;setInterval(()=>{sec=(sec+1)%60;clock.textContent='03:00:'+String(sec).padStart(2,'0');},1000);}
