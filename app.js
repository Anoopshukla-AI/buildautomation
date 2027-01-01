document.documentElement.classList.add('js');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* marquee: duplicate for seamless loop */
const marq = document.getElementById('marq');
if (marq) marq.innerHTML += marq.innerHTML;

/* scroll progress */
const prog = document.getElementById('progress');
addEventListener('scroll', () => {
  const h = document.documentElement;
  prog.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight) * 100) + '%';
}, { passive: true });

/* reveals */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { threshold: .12 });
document.querySelectorAll('.rv').forEach(el => io.observe(el));

/* counters */
const cio = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; cio.unobserve(e.target);
  const end = +e.target.dataset.count, t0 = performance.now();
  (function tick(t) {
    const p = Math.min(1, (t - t0) / 1100);
    e.target.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(tick);
  })(t0);
}), { threshold: .6 });
document.querySelectorAll('[data-count]').forEach(el => { if (!reduced) cio.observe(el); });

/* booking form -> mailto */
const form = document.getElementById('bookForm');
if (form) form.addEventListener('submit', e => {
  e.preventDefault(); const f = new FormData(form);
  const body = 'Name: ' + f.get('name') + '\nEmail: ' + f.get('email') + '\nBudget: ' + f.get('budget') + '\n\nWhat to automate/fix:\n' + f.get('goal');
  location.href = 'mailto:an.oops@hotmail.com?subject=' + encodeURIComponent('Build Automations — booking request') + '&body=' + encodeURIComponent(body);
});

/* ---- 3D workflow graph: the 3 AM incident, caught live ---- */
const cv = document.getElementById('stage');
const logEl = document.getElementById('logline');
const clockEl = document.getElementById('clock');
if (cv) {
  const ctx = cv.getContext('2d');
  let W, H, DPR;
  function resize() {
    DPR = Math.min(2, devicePixelRatio || 1);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * DPR; cv.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  resize(); addEventListener('resize', resize);

  /* nodes in 3D space: x,y,z + label */
  const N = [
    { id:'WEBHOOK',  x:-3.4, y: 1.5, z: 0.4 },
    { id:'QUEUE',    x:-1.7, y: 0.4, z:-0.9 },
    { id:'AI AGENT', x: 0.1, y: 1.7, z: 0.7 },
    { id:'GUARD',    x: 1.6, y: 0.2, z:-0.4, guard:true },
    { id:'TALLY',    x: 3.3, y: 1.6, z: 0.5 },
    { id:'WHATSAPP', x: 3.4, y:-1.2, z:-0.7 },
    { id:'PAGER',    x: 1.5, y:-1.9, z: 0.9, pager:true },
    { id:'CRM',      x:-1.6, y:-1.6, z: 0.2 },
    { id:'INVOICE',  x:-3.5, y:-0.7, z:-0.6 },
  ];
  const E = [[0,1],[1,2],[2,3],[3,4],[3,5],[3,6],[1,7],[8,1],[7,3],[2,5]];
  N.forEach(n => { n.flash = 0; n.bad = 0; });

  let mx = 0, my = 0, tx = 0, ty = 0;
  addEventListener('pointermove', e => {
    tx = (e.clientX / innerWidth - .5) * .55;
    ty = (e.clientY / innerHeight - .5) * .35;
  }, { passive: true });

  const pulses = [];   /* {e:edgeIdx, t, speed, color, onArrive} */
  function spawn(ei, color, onArrive) {
    pulses.push({ ei, t: 0, speed: .011 + Math.random() * .006, color, onArrive });
  }
  function ambient() {
    const ei = Math.floor(Math.random() * E.length);
    spawn(ei, 'rgba(242,239,230,.85)');
  }
  const LOGS = [
    'webhook received · order #4821 · idempotency key ok',
    'agent drafted reply · approval queue · human tapped approve',
    'invoice OCR 0.98 confidence · synced to Tally',
    'lead replied in 4s · summary sent to owner',
    'eval gate passed · 25/25 · release promoted',
  ];
  let logI = 0, incidentAt = performance.now() + 2600, clockBase = Date.now();
  function setLog(html) { if (logEl) logEl.innerHTML = html; }
  setLog(LOGS[0]);

  function incident() {
    /* red duplicate races webhook -> queue -> agent -> guard, gets caught */
    setLog('<span class="bad">⚠ duplicate webhook · replay detected · retry loop forming…</span>');
    N[0].bad = 1;
    spawn(0, '#ff3b2f', () => spawn(1, '#ff3b2f', () => spawn(2, '#ff3b2f', () => {
      N[3].flash = 1; N[0].bad = 0;
      setLog('<b>✓ GUARD blocked duplicate · 1 charge, 0 duplicates · paging owner</b>');
      spawn(5, '#3ddc84', () => { N[6].flash = 1; });
      setTimeout(() => { logI = (logI + 1) % LOGS.length; setLog(LOGS[logI]); }, 3400);
    })));
    incidentAt = performance.now() + 9000 + Math.random() * 4000;
  }

  function project(n, ay, ax) {
    let { x, y, z } = n;
    const cy = Math.cos(ay), sy = Math.sin(ay), cx = Math.cos(ax), sx = Math.sin(ax);
    let x1 = x * cy - z * sy, z1 = x * sy + z * cy;
    let y1 = y * cx - z1 * sx, z2 = y * sx + z1 * cx;
    const mobile = W < 700;
    const scale = (mobile ? 46 : 152) * (W > 1400 ? 1.12 : 1);
    const f = 7 / (7 + z2);
    const ox = mobile ? W * .52 : W * .69, oy = mobile ? H * .24 : H * .42;
    return { sx: ox + x1 * scale * f, sy: oy - y1 * scale * f, f, z: z2 };
  }

  let lastAmbient = 0;
  function frame(now) {
    ctx.clearRect(0, 0, W, H); ctx.globalAlpha = W < 700 ? .5 : 1;
    mx += (tx - mx) * .04; my += (ty - my) * .04;
    const ay = (reduced ? .3 : Math.sin(now * .00016) * .42) + mx;
    const ax = .18 + my;
    const P = N.map(n => project(n, ay, ax));

    /* edges */
    E.forEach(([a, b]) => {
      ctx.beginPath(); ctx.moveTo(P[a].sx, P[a].sy); ctx.lineTo(P[b].sx, P[b].sy);
      ctx.strokeStyle = 'rgba(242,239,230,.30)'; ctx.lineWidth = 1; ctx.stroke();
    });
    /* pulses */
    for (let i = pulses.length - 1; i >= 0; i--) {
      const p = pulses[i]; p.t += reduced ? 1 : p.speed;
      const [a, b] = E[p.ei];
      const x = P[a].sx + (P[b].sx - P[a].sx) * p.t;
      const y = P[a].sy + (P[b].sy - P[a].sy) * p.t;
      ctx.beginPath(); ctx.arc(x, y, 3.4, 0, 7);
      ctx.fillStyle = p.color; ctx.shadowColor = p.color; ctx.shadowBlur = 14; ctx.fill(); ctx.shadowBlur = 0;
      if (p.t >= 1) { pulses.splice(i, 1); if (p.onArrive) p.onArrive(); }
    }
    /* nodes, far first */
    const order = N.map((n, i) => i).sort((a, b) => P[b].z - P[a].z);
    order.forEach(i => {
      const n = N[i], p = P[i];
      n.flash *= .96; n.bad *= .985;
      const r = (n.guard ? 20 : 13) * p.f + n.flash * 10;
      if (n.flash > .05 || n.bad > .05) {
        ctx.beginPath(); ctx.arc(p.sx, p.sy, r + 16 * Math.max(n.flash, n.bad), 0, 7);
        ctx.strokeStyle = n.bad > n.flash ? 'rgba(255,59,47,.55)' : 'rgba(61,220,132,.6)';
        ctx.lineWidth = 2; ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(p.sx, p.sy, r, 0, 7);
      ctx.fillStyle = n.guard ? '#ff3b2f' : (n.bad > .3 ? '#7a1d17' : '#17171a');
      ctx.fill();
      ctx.strokeStyle = n.guard ? '#ff8a80' : 'rgba(242,239,230,.55)';
      ctx.lineWidth = 1.4; ctx.stroke();
      ctx.beginPath(); ctx.arc(p.sx, p.sy, 2.6 * p.f, 0, 7);
      ctx.fillStyle = '#f2efe6'; ctx.fill();
      ctx.font = `600 ${Math.max(10, 13 * p.f)}px "JetBrains Mono",monospace`;
      ctx.textAlign = 'center';
      ctx.fillStyle = n.guard ? '#ffb3ad' : 'rgba(242,239,230,.78)';
      ctx.fillText(n.id, p.sx, p.sy + r + 17);
    });

    if (!reduced) {
      if (now - lastAmbient > 650) { ambient(); lastAmbient = now; }
      if (now > incidentAt) incident();
      if (clockEl) {
        const s = Math.floor((Date.now() - clockBase) / 1000);
        clockEl.textContent = '03:' + String(Math.floor(s / 60) % 60).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
      }
      requestAnimationFrame(frame);
    }
  }
  requestAnimationFrame(frame);
  if (reduced) { /* one static frame already drawn */ }
}
