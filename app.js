(function () {
  // ---- toast ----
  const toast = document.getElementById('copyToast');
  let toastT;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(() => toast.classList.remove('show'), 1600);
  }

  // ---- mobile nav ----
  const toggle = document.getElementById('navToggle');
  const mobile = document.getElementById('navMobile');
  if (toggle && mobile) {
    toggle.addEventListener('click', () => {
      const open = mobile.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    mobile.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      mobile.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    }));
  }

  // ---- year ----
  const yr = document.getElementById('year');
  if (yr) yr.textContent = new Date().getFullYear();

  // ---- helpers ----
  function fmt(n, d) {
    return n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  }

  // ---- WIF chart (top showcase) ----
  function makeWifSeries() {
    // Generate a believable price series around 0.18 with a downward arc and bounce
    const N = 60;
    const out = [];
    let v = 0.196;
    for (let i = 0; i < N; i++) {
      const trend = -0.00045 + (i > 38 ? 0.00065 : 0);
      const noise = (Math.random() - 0.5) * 0.0028;
      v = Math.max(0.162, Math.min(0.2, v + trend + noise));
      out.push(v);
    }
    return out;
  }

  function drawWifChart() {
    const line = document.getElementById('tpLine');
    const area = document.getElementById('tpArea');
    const dot = document.getElementById('tpDot');
    if (!line || !area) return;

    const data = makeWifSeries();
    const W = 640, H = 320;
    const pad = { top: 12, right: 60, bottom: 26, left: 12 };
    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = (max - min) || 0.001;

    const pts = data.map((v, i) => {
      const x = pad.left + (i / (data.length - 1)) * (W - pad.left - pad.right);
      const y = pad.top + (1 - (v - min) / range) * (H - pad.top - pad.bottom);
      return [x, y];
    });

    const d = pts.map((p, i) => (i === 0 ? 'M' : 'L') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    line.setAttribute('d', d);
    const last = pts[pts.length - 1];
    const first = pts[0];
    area.setAttribute('d', d + ' L' + last[0].toFixed(1) + ' ' + (H - pad.bottom) + ' L' + first[0].toFixed(1) + ' ' + (H - pad.bottom) + ' Z');
    if (dot) {
      dot.setAttribute('cx', last[0].toFixed(1));
      dot.setAttribute('cy', last[1].toFixed(1));
    }

    // tick the mark price label to match the last value
    const mark = document.getElementById('tpMark');
    if (mark) mark.textContent = data[data.length - 1].toFixed(5);
  }
  drawWifChart();

  // gently animate the WIF chart - subtle jitter, redraw every few seconds
  let chartTimer = setInterval(drawWifChart, 4200);

  // ---- BSR sparkline (big-stat-right) ----
  function drawBsr() {
    const line = document.getElementById('bsrLine');
    const area = document.getElementById('bsrArea');
    if (!line || !area) return;
    const N = 36;
    const data = [];
    let v = 200 + Math.random() * 40;
    for (let i = 0; i < N; i++) {
      v += (Math.random() - 0.4) * 9;
      data.push(v);
    }
    const W = 320, H = 80, pad = 6;
    const min = Math.min(...data), max = Math.max(...data);
    const range = (max - min) || 1;
    const pts = data.map((v, i) => {
      const x = pad + (i / (data.length - 1)) * (W - pad * 2);
      const y = H - pad - ((v - min) / range) * (H - pad * 2);
      return [x, y];
    });
    const d = pts.map((p, i) => (i === 0 ? 'M' : 'L') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    line.setAttribute('d', d);
    const last = pts[pts.length - 1], first = pts[0];
    area.setAttribute('d', d + ' L' + last[0].toFixed(1) + ' ' + (H - pad) + ' L' + first[0].toFixed(1) + ' ' + (H - pad) + ' Z');
  }
  drawBsr();
  setInterval(drawBsr, 5200);

  // ---- counters (hero stat strip + foundation stats + bsr-big) ----
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const counters = document.querySelectorAll('[data-counter]');
  function runCounter(el) {
    const target = parseFloat(el.dataset.target) || 0;
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    const dur = 1300;
    const start = performance.now();
    function step(t) {
      const p = Math.min(1, (t - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = target * eased;
      el.textContent = prefix + (decimals ? fmt(val, decimals) : Math.round(val).toLocaleString()) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  // ---- reveal-on-scroll + counters ----
  const reveals = document.querySelectorAll('.reveal, [data-counter]');
  if ('IntersectionObserver' in window && !reduced) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.classList.add('is-in');
        if (el.hasAttribute('data-counter')) runCounter(el);
        io.unobserve(el);
      });
    }, { threshold: 0.2, rootMargin: '0px 0px -10% 0px' });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => {
      el.classList.add('is-in');
      if (el.hasAttribute('data-counter')) {
        const prefix = el.dataset.prefix || '';
        const suffix = el.dataset.suffix || '';
        const decimals = parseInt(el.dataset.decimals || '0', 10);
        const target = parseFloat(el.dataset.target) || 0;
        el.textContent = prefix + (decimals ? fmt(target, decimals) : Math.round(target).toLocaleString()) + suffix;
      }
    });
  }

  // ---- interactive background (drifting orbs + spotlight) ----
  const canvas = document.getElementById('fxCanvas');
  const spotEl = document.getElementById('fxSpot');
  const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  if (isTouch) document.body.classList.add('is-touch');

  if (canvas && !reduced) {
    const ctx = canvas.getContext('2d');
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0, h = 0;
    const pointer = { x: -9999, y: -9999, tx: -9999, ty: -9999, active: false };

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    // mint / teal palette to match brand
    const PALETTE = [
      [61, 240, 197],   // mint
      [92, 243, 207],   // mint-2
      [31, 191, 154],   // mint-3
      [180, 240, 220],  // pale
      [120, 200, 180],  // teal cream
    ];
    function rand(a, b) { return a + Math.random() * (b - a); }
    function makeOrbs() {
      const area = Math.max(window.innerWidth, 1) * Math.max(window.innerHeight, 1);
      const count = Math.min(11, Math.max(7, Math.round(area / 170000)));
      const orbs = [];
      for (let i = 0; i < count; i++) {
        const c = PALETTE[Math.floor(Math.random() * PALETTE.length)];
        const r = rand(220, 400);
        orbs.push({
          x: rand(0, window.innerWidth),
          y: rand(0, window.innerHeight * 1.4),
          r,
          vx: rand(-0.2, 0.2),
          vy: rand(-0.14, 0.14),
          color: c,
          alpha: rand(0.10, 0.18),
          phase: rand(0, Math.PI * 2),
          freq: rand(0.0005, 0.0011),
        });
      }
      return orbs;
    }
    let orbs = makeOrbs();

    function draw(t) {
      pointer.x += (pointer.tx - pointer.x) * 0.08;
      pointer.y += (pointer.ty - pointer.y) * 0.08;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'screen';
      for (const o of orbs) {
        o.x += o.vx + Math.sin(t * o.freq + o.phase) * 0.4;
        o.y += o.vy + Math.cos(t * o.freq * 1.1 + o.phase) * 0.3;
        if (pointer.active) {
          const dx = pointer.x - o.x, dy = pointer.y - o.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 600 * 600 && d2 > 1) {
            const f = 0.0006 * (1 - Math.sqrt(d2) / 600);
            o.vx += dx * f; o.vy += dy * f;
          }
        }
        o.vx *= 0.992; o.vy *= 0.992;
        o.vx = Math.max(-0.9, Math.min(0.9, o.vx));
        o.vy = Math.max(-0.7, Math.min(0.7, o.vy));
        const m = o.r;
        if (o.x < -m) o.x = w + m;
        if (o.x > w + m) o.x = -m;
        if (o.y < -m) o.y = h + m;
        if (o.y > h + m) o.y = -m;
        const grad = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r);
        const [r, g, b] = o.color;
        grad.addColorStop(0, 'rgba(' + r + ',' + g + ',' + b + ',' + o.alpha + ')');
        grad.addColorStop(0.35, 'rgba(' + r + ',' + g + ',' + b + ',' + (o.alpha * 0.45) + ')');
        grad.addColorStop(0.7, 'rgba(' + r + ',' + g + ',' + b + ',' + (o.alpha * 0.12) + ')');
        grad.addColorStop(1, 'rgba(' + r + ',' + g + ',' + b + ',0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
      requestAnimationFrame(draw);
    }

    function onResize() { resize(); orbs = makeOrbs(); }
    window.addEventListener('resize', onResize, { passive: true });
    resize();
    requestAnimationFrame(draw);

    if (!isTouch && spotEl) {
      window.addEventListener('pointermove', (e) => {
        pointer.tx = e.clientX; pointer.ty = e.clientY; pointer.active = true;
        spotEl.style.left = e.clientX + 'px';
        spotEl.style.top = e.clientY + 'px';
        spotEl.style.opacity = '1';
      }, { passive: true });
      window.addEventListener('pointerleave', () => {
        pointer.active = false;
        spotEl.style.opacity = '0';
      });
      spotEl.style.opacity = '0';
    }
  } else if (spotEl) {
    spotEl.style.display = 'none';
  }
})();
