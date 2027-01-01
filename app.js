
document.querySelectorAll('[data-year]').forEach(e=>e.textContent=new Date().getFullYear());
const mbar=document.getElementById('mobilebar');
if(mbar){const onScroll=()=>mbar.classList.toggle('show',scrollY>620);addEventListener('scroll',onScroll,{passive:true});onScroll();}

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


// v8: AI workforce (labelled simulations)
const AGENTS={
"AI Sales Agent":{resp:"Qualifies inbound leads, drafts first reply, books meetings.",prob:"Leads wait hours; pipeline leaks after hours.",flow:"Lead → qualify → draft → human approves → send → CRM log",integ:"WhatsApp, HubSpot/CRM, calendar, LLM (BYOK)",appr:"Human approves every customer-facing send.",sim:"09:41 lead received (WhatsApp)\n09:41 qualified: budget + timeline present\n09:41 draft reply ready → awaiting approval\n09:42 approved by human → sent, CRM updated ✓"},
"AI Research Agent":{resp:"Gathers sources, summarises with citations, flags gaps.",prob:"Decisions made on invented or stale facts.",flow:"Question → retrieve → cited brief → human review",integ:"Web/docs, Notion/Drive, LLM (BYOK)",appr:"Human reviews before anything is published.",sim:"query: competitor pricing\nsources: 6 retrieved, 6 cited\nunsupported claim → refused, gap flagged ✓"},
"AI Support Agent":{resp:"Triages tickets, drafts answers from approved docs, escalates.",prob:"Support overload; wrong answers damage trust.",flow:"Ticket → classify → cited draft → approve/escalate",integ:"Helpdesk, docs, WhatsApp/email",appr:"Low-confidence or refund topics always escalate.",sim:"ticket #4821: refund policy\nanswer drafted from policy doc §4 (cited)\nconfidence low → escalated to human ✓"},
"AI Finance Agent":{resp:"Extracts invoices, matches orders, flags duplicates.",prob:"Duplicate payments and silent reconciliation errors.",flow:"Invoice → extract → match → duplicate guard → approve",integ:"Tally/ERP, Sheets, bank feeds, OCR",appr:"Human approves every payment release.",sim:"invoice INV-221 received\nduplicate of INV-198 detected → blocked ✓\n1 payment, 0 duplicates"},
"AI Operations Agent":{resp:"Syncs CRM/orders/reports, watches queues, pages owners.",prob:"Automation breaks silently until customers notice.",flow:"Event → guard checks → sync → alert on failure",integ:"n8n, CRM, Slack/email alerts",appr:"Owner paged on anomaly; no silent retries.",sim:"03:00:14 duplicate webhook\nidempotency key seen → blocked ✓\nowner paged with log attached"},
"AI IT Agent":{resp:"Handles routine IT requests within an approved tool list.",prob:"IT queue full of repetitive requests.",flow:"Request → classify → approved action → log/escalate",integ:"Ticketing, IdP, ops tools",appr:"Eval-gated; anything outside allow-list escalates.",sim:"request: password reset\nidentity verified → reset issued, logged ✓\nrequest outside scope → escalated"}};
const atabs=document.getElementById('agent-tabs'),apanel=document.getElementById('agent-panel');
if(atabs&&apanel){
 const names=Object.keys(AGENTS);
 const show=n=>{const a=AGENTS[n];
  atabs.querySelectorAll('button').forEach(b=>b.setAttribute('aria-selected',b.textContent===n?'true':'false'));
  const steps=a.flow.split(' → ').map((x,i)=>`<li><span>${i+1}</span>${x}</li>`).join('');
  apanel.innerHTML=`<div class="agent-head"><h3>${n}</h3><p>${a.prob}</p></div><div class="agent-grid"><div><h4>Does</h4><p>${a.resp}</p><h4>Human approval</h4><p>${a.appr}</p><h4>Connects to</h4><p>${a.integ}</p></div><div><h4>Workflow</h4><ol class="flowsteps">${steps}</ol></div></div><p class="micro">Simulation — workflow shape only, not a live customer system.</p><div class="simlog">${a.sim}</div>`;};
 names.forEach((n,i)=>{const b=document.createElement('button');b.type='button';b.textContent=n;b.setAttribute('role','tab');b.onclick=()=>show(n);atabs.appendChild(b);if(!i)show(n);});
}

// v11: BAIP 11-step assessment (deterministic; feasibility + scenarios; save/resume)
window.__track=(event,data={})=>{try{const k='ba_events';const a=JSON.parse(localStorage.getItem(k)||'[]');a.push({event,ts:new Date().toISOString(),...data});localStorage.setItem(k,JSON.stringify(a.slice(-100)));dispatchEvent(new CustomEvent('ba:event',{detail:{event,...data}}));}catch(_){}};
const wiz=document.getElementById('baip-wizard');
const BAIP={industry:'',size:'',stack:'',problem:'',process:''};
try{Object.assign(BAIP,JSON.parse(localStorage.getItem('baip_state')||'{}'));}catch(_){}
const fmt=n=>'₹'+Math.round(n).toLocaleString('en-IN');
function baipMath(){const g=id=>{const e=document.getElementById(id);return e?+e.value:0;};
 const people=g('people'),hours=g('hours'),cost=g('cost'),err=g('errors');
 const monthly=people*hours*4.33*cost,errCost=err*cost*2;
 const scen=r=>monthly*r+errCost;
 const rec=scen(0.65);
 return{people,hours,cost,err,monthly,errCost,rec,yearly:rec*12,
  cons:scen(0.4),opt:scen(0.8),payback:Math.max(1,Math.ceil(45000/Math.max(1,rec)))};}
function feas(){const g=id=>{const e=document.getElementById(id);return e?+e.value:3;};
 const rep=g('rep'),rules=g('rules'),data=g('data'),integ=g('integ'),exc=g('exc');
 const score=Math.round(((rep+rules+data+integ+(6-exc))/25)*100);
 const rec=score>=75?'Bounded AI agent + deterministic workflow':score>=55?'AI-assisted workflow with human approval':score>=40?'Traditional automation first; add AI after data improves':'Do not automate yet — fix process/data first (audit will confirm)';
 return{rep,rules,data,integ,exc,score,rec};}
function baipRender(){if(!document.getElementById('monthly'))return;const m=baipMath(),f=feas();
 const set=(id,v)=>{const e=document.getElementById(id);if(e)e.textContent=v;};
 set('people-v',m.people);set('hours-v',m.hours);set('cost-v',fmt(m.cost));set('errors-v',m.err);
 ['rep','rules','data','integ','exc'].forEach(id=>set(id+'-v',document.getElementById(id)?.value));
 set('monthly',fmt(m.monthly));set('recoverable',fmt(m.rec));set('yearly',fmt(m.yearly));
 set('payback','Audit-fee payback on expected scenario: ~'+m.payback+' month(s). Estimate only.');
 const fo=document.getElementById('feas-out');
 if(fo)fo.innerHTML=`<div class="answer" style="margin-top:20px"><b>Feasibility score: ${f.score}/100</b><br>${f.rec}</div>`;
 const ro=document.getElementById('rec-out');
 if(ro)ro.innerHTML=`<div class="answer"><b>${f.rec}</b><br>For “${BAIP.process||'your process'}” in ${BAIP.industry||'your industry'} (${BAIP.size||'size n/a'}, stack: ${BAIP.stack||'n/a'}). Human approval stays on money/customer actions; reliability layer (idempotency, retries, alerts, audit log) is included either way.</div>`;
 const roi=document.getElementById('roi-out');
 if(roi)roi.innerHTML=`<table><tr><th>Scenario</th><th>Recovery rate</th><th>/ month</th><th>/ year</th></tr>
 <tr><td>Conservative</td><td>40% of manual time + error cost</td><td>${fmt(m.cons)}</td><td>${fmt(m.cons*12)}</td></tr>
 <tr><td><b>Expected</b></td><td><b>65%</b></td><td><b>${fmt(m.rec)}</b></td><td><b>${fmt(m.yearly)}</b></td></tr>
 <tr><td>Optimistic</td><td>80%</td><td>${fmt(m.opt)}</td><td>${fmt(m.opt*12)}</td></tr></table>
 <p class="micro">Baseline: ${m.people} people × ${m.hours}h/week × ${fmt(m.cost)}/h = ${fmt(m.monthly)}/month; error cost ${fmt(m.errCost)}/month. Implementation and operating costs are quoted fixed-scope after audit — not guessed here.</p>`;
 const opp=document.getElementById('opp-out');
 if(opp){const map={'Lead reply & follow-up':'AI Sales Agent + WhatsApp/CRM workflow with approval gate','Invoice / order processing':'AI Finance Agent with duplicate guard + ERP sync','Support triage':'AI Support Agent, cited answers, escalation rules','CRM & data sync':'Deterministic n8n sync with idempotency + alerts','Document / RFP answers':'CiteGuard-style RAG with citations and refusal','IT & ops requests':'AI IT Agent, eval-gated, tool allow-list'};
  opp.innerHTML=`<ul class="tick"><li><b>Quick win:</b> ${map[BAIP.process]||'Guarded workflow for your selected process'}</li><li><b>Problem addressed:</b> ${BAIP.problem||'—'} (${BAIP.industry||'your industry'})</li><li><b>Feasibility:</b> ${f.score}/100 — ${f.rec}</li></ul>`;}
 const road=document.getElementById('road-out');
 if(road)road.innerHTML=`<ul class="tick"><li><b>Days 1–10:</b> paid audit — measure volumes, failure modes, real ROI</li><li><b>Weeks 2–6:</b> fixed-scope build in your accounts, eval gate before launch</li><li><b>Strategic:</b> extend to adjacent processes only after measured results</li><li><b>Then:</b> Managed SLA — monitoring, 1-business-day break-fix</li></ul>`;
 try{localStorage.setItem('baip_state',JSON.stringify(BAIP));}catch(_){}
 return m;}
if(wiz){
 let step=1;const labels=['Industry','Company profile','Problem','Process','Financial baseline','Feasibility','Recommendation','ROI scenarios','Roadmap','Report','Next step'];
 window.__track('assessment_started');
 const show=()=>{wiz.querySelectorAll('.bstep').forEach(s=>s.hidden=+s.dataset.step!==step);
  document.getElementById('steps-fill').style.width=(step/11*100)+'%';
  document.getElementById('steps-label').textContent=`Step ${step} of 11 — ${labels[step-1]}`;
  document.getElementById('b-prev').disabled=step===1;
  document.getElementById('b-next').textContent=step===11?'Done':'Continue →';
  document.getElementById('b-next').disabled=step===11;baipRender();};
 wiz.querySelectorAll('.chips').forEach(c=>{c.querySelectorAll('button').forEach(b=>{if(BAIP[c.dataset.field]===b.textContent.trim())b.setAttribute('aria-pressed','true');});
  c.addEventListener('click',e=>{if(e.target.tagName!=='BUTTON')return;
   c.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed','false'));
   e.target.setAttribute('aria-pressed','true');BAIP[c.dataset.field]=e.target.textContent.trim();baipRender();});});
 wiz.addEventListener('input',baipRender);
 document.getElementById('b-next').onclick=()=>{if(step<11){step++;if(step===11)window.__track('assessment_completed');show();}};
 document.getElementById('b-prev').onclick=()=>{if(step>1){step--;show();}};
 const report=()=>{const m=baipMath(),f=feas();
  return `BUILD AUTOMATION — BAIP Assessment Report
Build Intelligence. Automate Everything.

EXECUTIVE SUMMARY
Process: ${BAIP.process||'-'} | Problem: ${BAIP.problem||'-'} | Feasibility: ${f.score}/100
Recommendation: ${f.rec}

COMPANY PROFILE
Industry: ${BAIP.industry||'-'} | Size: ${BAIP.size||'-'} | Stack: ${BAIP.stack||'-'}

FINANCIAL SCENARIOS (deterministic estimate, not a measured result)
Baseline manual cost/month: ${fmt(m.monthly)} (${m.people} people, ${m.hours}h/week, ${fmt(m.cost)}/hour, ${m.err} errors/month)
Conservative (40%): ${fmt(m.cons)}/month, ${fmt(m.cons*12)}/year
Expected (65%): ${fmt(m.rec)}/month, ${fmt(m.yearly)}/year
Optimistic (80%): ${fmt(m.opt)}/month, ${fmt(m.opt*12)}/year
Audit payback on expected: ~${m.payback} month(s)

ROADMAP
Days 1-10 audit (Rs45,000/$1,500, credited) -> fixed-scope build -> Managed SLA.

ASSUMPTIONS, RISKS, LIMITATIONS
4.33 weeks/month; error fix = 2 hours; recovery rates are scenarios. Implementation/operating costs quoted after audit. Actuals measured before build.

NEXT: https://buildautomation.pages.dev/book.html
`;};
 const dl=document.getElementById('dl-report');
 if(dl)dl.onclick=()=>{window.__track('report_downloaded');const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([report()],{type:'text/plain'}));
  a.download='build-automation-assessment.txt';a.click();URL.revokeObjectURL(a.href);};
 const pr=document.getElementById('print-report');if(pr)pr.onclick=()=>{window.__track('report_generated');window.print();};
 window.__baipReport=report;show();
}

// v11: lead forms — backend endpoint first, honest mailto fallback until deployed
document.querySelectorAll('[data-lead-form]').forEach(form=>{
 form.addEventListener('submit',async e=>{e.preventDefault();
  const status=form.querySelector('[data-form-status]');
  const d=Object.fromEntries(new FormData(form).entries());
  if(d.website)return; // honeypot
  if(!d.name||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email||'')){
   if(status)status.textContent='Please add your name and a valid work email.';return;}
  const payload={...d,idempotency_key:(crypto.randomUUID?crypto.randomUUID():String(Date.now())),status:'New',source:form.dataset.source||'site',
   assessment:window.__baipReport?window.__baipReport():undefined,
   page:location.pathname,ts:new Date().toISOString()};
  if(status)status.textContent='Sending…';window.__track&&window.__track('lead_submitted',{source:payload.source});
  try{
   const r=await fetch('/api/lead',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload)});
   if(!r.ok)throw new Error(r.status);
   form.innerHTML='<h3>Request received ✓</h3><p class="muted">We reply within 1 business day. Keep an eye on your inbox.</p>';
  }catch(_){
   const body=Object.entries(payload).filter(([,v])=>v).map(([k,v])=>k+': '+v).join('\n');
   if(status)status.textContent='Opening your email app to send this request…';
   location.href='mailto:an.oops@hotmail.com?subject='+encodeURIComponent('Build Automation — '+(payload.source||'enquiry'))+'&body='+encodeURIComponent(body);
  }});});
