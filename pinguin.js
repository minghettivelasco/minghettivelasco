// Christmas penguin scene (voucher page until 23 Dec, then summer course page).
// The penguin waddles in, pulls an "M&V" gift from behind its back, the gift bursts,
// snow starts to fall, and the penguin jumps through a hole in the ice and swims away.
// Starts when the scene scrolls into view; replay button afterwards; still image for reduced motion.
// The scene lives in an empty <section data-pingu> on the page:
//   data-pingu="offer"       -> shown while the Christmas offer runs (voucher page)
//   data-pingu="after-offer" -> shown once the offer has ended (summer course page)
const PINGU_SCENE = `
<p class="pingu-caption">Frohe Festtage!<span>Wünschen Raffi, Annelie und der Pinguin</span></p>
<svg id="pingu-scene" viewBox="0 0 1200 520" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Animation: Ein Pinguin mit Weihnachtsmütze watschelt übers Eis und zieht ein Geschenk mit der Aufschrift M&amp;V hervor. Das Geschenk platzt, Schneeflocken fallen, und der Pinguin springt durch ein Loch im Eis und schwimmt davon.">
  <defs>
    <linearGradient id="pg-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe8ee"/><stop offset="1" stop-color="#f1f9f9"/></linearGradient>
    <linearGradient id="pg-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a7a7a"/><stop offset=".55" stop-color="#14505c"/><stop offset="1" stop-color="#0d1f2d"/></linearGradient>
    <linearGradient id="pg-ice" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".3" stop-color="#e6f5f7"/><stop offset="1" stop-color="#c6e4e9"/></linearGradient>
  </defs>
  <rect width="1200" height="330" fill="url(#pg-sky)"/>
  <path d="M0 300 C120 262 200 270 290 286 C380 250 470 254 560 284 C660 258 760 262 840 290 C930 256 1040 260 1200 288 V300 H0Z" fill="#f6fbfb"/>
  <rect y="318" width="1200" height="202" fill="url(#pg-water)"/>
  <g fill="#ffffff" opacity=".06"><path d="M180 354 L240 354 L150 520 L60 520Z"/><path d="M520 354 L560 354 L520 520 L440 520Z"/><path d="M980 354 L1030 354 L1080 520 L990 520Z"/></g>
  <g id="bubbles"></g>
  <g id="peng" transform="translate(-140 300)">
    <g id="peng-inner">
      <g id="slot-back">
        <g id="gift" transform="translate(10 -40)">
          <g id="gift-box"><rect x="-26" y="-18" width="52" height="40" rx="3" fill="#c81d25"/><rect x="-5" y="-18" width="10" height="40" fill="#ffffff" opacity=".9"/><rect x="-21" y="-4" width="42" height="18" rx="3" fill="#ffffff"/><text x="0" y="10" text-anchor="middle" font-family="Oswald, 'Arial Narrow', Arial, sans-serif" font-weight="600" font-size="15" fill="#c81d25">M&amp;V</text></g>
          <g id="gift-lid"><rect x="-30" y="-28" width="60" height="12" rx="3" fill="#a8161d"/><rect x="-5" y="-28" width="10" height="12" fill="#ffffff"/><path d="M0 -28 C-16 -44 -28 -40 -24 -32 C-20 -26 -8 -27 0 -28Z M0 -28 C16 -44 28 -40 24 -32 C20 -26 8 -27 0 -28Z" fill="#ffffff"/></g>
        </g>
      </g>
      <ellipse id="foot-l" cx="-16" cy="-3" rx="15" ry="7" fill="#f4a62a"/>
      <ellipse id="foot-r" cx="16" cy="-3" rx="15" ry="7" fill="#f4a62a"/>
      <ellipse cx="0" cy="-58" rx="46" ry="58" fill="#0d1f2d"/>
      <path id="flip-l" d="M-40 -84 C-62 -66 -66 -40 -56 -26 C-50 -36 -44 -54 -38 -66Z" fill="#132a3a"/>
      <path id="flip-r" d="M40 -84 C62 -66 66 -40 56 -26 C50 -36 44 -54 38 -66Z" fill="#132a3a"/>
      <ellipse cx="0" cy="-40" rx="33" ry="38" fill="#ffffff"/>
      <circle cx="-13" cy="-84" r="16" fill="#ffffff"/><circle cx="13" cy="-84" r="16" fill="#ffffff"/>
      <g id="pupils"><circle cx="-12" cy="-85" r="6" fill="#0d1f2d"/><circle cx="12" cy="-85" r="6" fill="#0d1f2d"/><circle cx="-10" cy="-87" r="2" fill="#ffffff"/><circle cx="14" cy="-87" r="2" fill="#ffffff"/></g>
      <ellipse cx="-24" cy="-70" rx="6" ry="4" fill="#f7a8b0"/><ellipse cx="24" cy="-70" rx="6" ry="4" fill="#f7a8b0"/>
      <path d="M-7 -75 L7 -75 L0 -64Z" fill="#f4a62a" stroke="#f4a62a" stroke-width="3" stroke-linejoin="round"/>
      <path d="M-32 -106 C-26 -140 4 -164 34 -156 C46 -152 52 -142 50 -132 C42 -142 30 -144 22 -136 C16 -128 22 -114 30 -106Z" fill="#c81d25"/>
      <rect x="-36" y="-112" width="72" height="14" rx="7" fill="#ffffff"/>
      <circle cx="50" cy="-130" r="9" fill="#ffffff"/>
      <g id="slot-front"></g>
    </g>
  </g>
  <g id="splash" opacity="0" transform="translate(735 318)"><ellipse rx="40" ry="7" fill="none" stroke="#ffffff" stroke-width="4"/><g fill="#ffffff"><circle cx="-26" cy="-22" r="5"/><circle cx="-10" cy="-36" r="6"/><circle cx="8" cy="-40" r="5"/><circle cx="24" cy="-26" r="6"/><circle cx="-34" cy="-8" r="4"/><circle cx="34" cy="-10" r="4"/></g></g>
  <path d="M-20 300 H670 Q690 300 690 316 V338 Q690 354 672 354 H-20Z" fill="url(#pg-ice)"/>
  <path d="M800 300 H1220 V354 H798 Q780 354 780 338 V316 Q780 300 800 300Z" fill="url(#pg-ice)"/>
  <g fill="#c6e4e9"><path d="M90 354 h12 l-6 16z"/><path d="M230 354 h10 l-5 12z"/><path d="M410 354 h14 l-7 18z"/><path d="M600 354 h10 l-5 12z"/><path d="M850 354 h12 l-6 15z"/><path d="M960 354 h12 l-6 16z"/><path d="M1110 354 h10 l-5 13z"/></g>
  <g id="fx"></g>
  <g id="snow"></g>
</svg>
<button class="pingu-replay" id="pingu-replay" type="button" hidden>Nochmal ansehen ↻</button>
`;

document.addEventListener('DOMContentLoaded', () => {
  const host = document.querySelector('[data-pingu]');
  if (!host) return;
  const offerActive = !!(window.MV_OFFER && window.MV_OFFER.active);
  const wanted = host.dataset.pingu === 'offer' ? offerActive : !offerActive;
  if (!wanted) { host.remove(); return; }
  host.innerHTML = PINGU_SCENE;
  host.hidden = false;
  const svg = document.getElementById('pingu-scene');
  if (!svg) return;
  const NS = 'http://www.w3.org/2000/svg';
  const $ = (id) => svg.querySelector('#' + id);
  const peng = $('peng'), inner = $('peng-inner'), footL = $('foot-l'), footR = $('foot-r');
  const flipL = $('flip-l'), flipR = $('flip-r'), pupils = $('pupils');
  const gift = $('gift'), lid = $('gift-lid'), box = $('gift-box');
  const back = $('slot-back'), front = $('slot-front');
  const snowG = $('snow'), fx = $('fx'), splash = $('splash'), bubblesG = $('bubbles');
  const replay = document.getElementById('pingu-replay');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const W = 1200, ICE = 300, WATER = 318;
  const X0 = -140, XSTOP = 430, XEDGE = 650, XHOLE = 735;
  const T = { walkEnd: 3.4, pullStart: 3.8, pullMid: 4.4, pullEnd: 4.9, burst: 5.7, lookEnd: 7.4, walk2End: 8.6, diveEnd: 9.5, swimEnd: 15.5 };

  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, p) => a + (b - a) * p;
  const ease = (p) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);
  const phase = (t, a, b) => clamp((t - a) / (b - a));
  const mk = (tag, attrs, parent) => {
    const el = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
    parent.appendChild(el);
    return el;
  };
  const tr = (el, value) => el.setAttribute('transform', value);

  // Snowflakes (hidden until the gift bursts)
  const flakes = [];
  for (let i = 0; i < 70; i++) {
    const r = 1.8 + rnd() * 3.4;
    flakes.push({ el: mk('circle', { r: r.toFixed(1), fill: '#ffffff', opacity: '0' }, snowG), x: rnd() * W, y: 0, v: 28 + rnd() * 45, drift: rnd() * 6.28, amp: 8 + rnd() * 14 });
  }
  let confetti = [], bubbles = [], snowOn = false, splashAt = null, burstDone = false;

  function reset() {
    back.appendChild(gift);
    tr(gift, 'translate(10 -40)');
    tr(lid, ''); lid.setAttribute('opacity', '1');
    tr(box, ''); box.setAttribute('opacity', '1');
    fx.replaceChildren(); confetti = [];
    bubblesG.replaceChildren(); bubbles = [];
    snowOn = false; burstDone = false; splashAt = null;
    flakes.forEach((f) => { f.y = -20 - rnd() * 520; f.el.setAttribute('opacity', '0'); });
    splash.setAttribute('opacity', '0');
    replay.hidden = true;
  }

  function burstFx(x) {
    const cx = x, cy = ICE - 66;
    const ring = mk('circle', { cx, cy, r: 10, fill: 'none', stroke: '#ffffff', 'stroke-width': 5 }, fx);
    confetti.push({ el: ring, ring: true, life: 0.6, max: 0.6 });
    const colors = ['#c81d25', '#ffffff', '#22a5a5', '#bfe3e3', '#f4a62a'];
    for (let i = 0; i < 22; i++) {
      const a = -Math.PI * (0.1 + 0.8 * rnd());
      const s = 180 + rnd() * 260;
      const el = mk('rect', { width: 8, height: 12, rx: 2, fill: colors[i % colors.length] }, fx);
      confetti.push({ el, x: cx, y: cy, vx: Math.cos(a) * s, vy: Math.sin(a) * s, rot: rnd() * 360, vr: (rnd() - 0.5) * 720, life: 1.4, max: 1.4 });
    }
  }

  function bubble(x, y) {
    const r = 3 + rnd() * 4;
    const el = mk('circle', { cx: x, cy: y, r: r.toFixed(1), fill: 'none', stroke: '#ffffff', 'stroke-width': 2, opacity: '.8' }, bubblesG);
    bubbles.push({ el, x, y, life: 1.6 });
  }

  function effects(t, dt) {
    confetti = confetti.filter((c) => {
      c.life -= dt;
      if (c.life <= 0) { c.el.remove(); return false; }
      const k = c.life / c.max;
      if (c.ring) { c.el.setAttribute('r', (10 + (1 - k) * 90).toFixed(1)); c.el.setAttribute('opacity', k.toFixed(2)); return true; }
      c.vy += 520 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.rot += c.vr * dt;
      tr(c.el, `translate(${c.x.toFixed(1)} ${c.y.toFixed(1)}) rotate(${c.rot.toFixed(0)})`);
      c.el.setAttribute('opacity', Math.min(1, k * 2).toFixed(2));
      return true;
    });
    bubbles = bubbles.filter((b) => {
      b.life -= dt;
      b.y -= 45 * dt;
      if (b.life <= 0 || b.y < 360) { b.el.remove(); return false; }
      b.el.setAttribute('cy', b.y.toFixed(1));
      b.el.setAttribute('opacity', Math.min(0.8, b.life).toFixed(2));
      return true;
    });
    if (snowOn) {
      flakes.forEach((f) => {
        f.y += f.v * dt;
        if (f.y > ICE + 4) { f.y = -10; f.x = rnd() * W; }
        const x = f.x + Math.sin(t * 0.8 + f.drift) * f.amp;
        f.el.setAttribute('cx', x.toFixed(1));
        f.el.setAttribute('cy', f.y.toFixed(1));
        f.el.setAttribute('opacity', f.y > -5 ? '0.9' : '0');
      });
    }
    if (splashAt !== null) {
      const p = clamp((t - splashAt) / 0.9);
      tr(splash, `translate(${XHOLE} ${WATER}) scale(${(0.4 + p).toFixed(2)})`);
      splash.setAttribute('opacity', (p < 1 ? 1 - p : 0).toFixed(2));
    }
  }

  function pose(t, dt) {
    let x = X0, y = ICE, rot = 0, wob = 0, lift = 0, fl = 0, fr = 0, look = 0, fy1 = 0, fy2 = 0;
    const waddle = (tt) => {
      const s = Math.sin(tt * 2 * Math.PI * 2.6);
      wob = s * 7; fy1 = -Math.max(0, s) * 5; fy2 = -Math.max(0, -s) * 5; fl = -s * 10; fr = -s * 10;
    };

    if (t < T.walkEnd) {
      x = lerp(X0, XSTOP, t / T.walkEnd); waddle(t);
    } else if (t < T.lookEnd) {
      x = XSTOP;
      if (t < T.pullMid) {
        const q = phase(t, T.pullStart, T.pullMid);
        if (gift.parentNode !== back) back.appendChild(gift);
        tr(gift, `translate(${lerp(10, 64, ease(q)).toFixed(1)} ${lerp(-40, -34, q).toFixed(1)})`);
        fr = -70 * Math.sin(Math.PI * q);
      } else if (t < T.burst) {
        if (gift.parentNode !== front) front.appendChild(gift);
        const q = phase(t, T.pullMid, T.pullEnd);
        const shake = t > T.pullEnd ? Math.sin((t - T.pullEnd) * 38) * 9 * phase(t, T.pullEnd, T.burst) : 0;
        tr(gift, `translate(${lerp(64, 0, ease(q)).toFixed(1)} -34) rotate(${shake.toFixed(1)})`);
        fl = -28; fr = 28;
      } else {
        const b = phase(t, T.burst, T.burst + 0.6);
        tr(lid, `translate(${(14 * b).toFixed(1)} ${(-110 * b).toFixed(1)}) rotate(${(40 * b).toFixed(0)})`);
        lid.setAttribute('opacity', (1 - b).toFixed(2));
        tr(box, `scale(${(1 + 0.6 * b).toFixed(2)})`);
        box.setAttribute('opacity', (1 - b).toFixed(2));
        if (!burstDone) { burstDone = true; snowOn = true; burstFx(x); }
        const h = phase(t, T.burst + 0.4, T.lookEnd);
        const hop = Math.abs(Math.sin(h * Math.PI * 3));
        lift = hop * 18 * (1 - h * 0.4);
        fl = 55 * hop; fr = -55 * hop; look = -3;
      }
    } else if (t < T.walk2End) {
      x = lerp(XSTOP, XEDGE, phase(t, T.lookEnd, T.walk2End)); waddle(t);
    } else if (t < T.diveEnd) {
      const q = phase(t, T.walk2End, T.diveEnd);
      x = lerp(XEDGE, XHOLE, ease(q));
      y = q < 0.45 ? ICE - 110 * Math.sin((q / 0.45) * Math.PI / 2) : lerp(ICE - 110, 415, Math.pow((q - 0.45) / 0.55, 2));
      rot = 90 * ease(q); fl = 25; fr = -25;
      if (y > WATER && splashAt === null) splashAt = t;
    } else {
      const q = phase(t, T.diveEnd, T.swimEnd);
      x = lerp(XHOLE, 1420, q); y = 415 + Math.sin(t * 3) * 10;
      rot = 90 + Math.sin(t * 3 + 1) * 6;
      const f = Math.sin(t * 14) * 28; fl = f; fr = -f;
      if (q < 1 && rnd() < dt * 9) bubble(x - 10, y - 20);
    }

    tr(peng, `translate(${x.toFixed(1)} ${(y - lift).toFixed(1)}) rotate(${rot.toFixed(1)})`);
    tr(inner, `rotate(${wob.toFixed(1)})`);
    tr(footL, `translate(0 ${fy1.toFixed(1)})`);
    tr(footR, `translate(0 ${fy2.toFixed(1)})`);
    tr(flipL, `rotate(${fl.toFixed(1)} -38 -84)`);
    tr(flipR, `rotate(${fr.toFixed(1)} 38 -84)`);
    tr(pupils, `translate(0 ${look})`);
  }

  reset();

  if (reduce) {
    // Still picture: penguin on the ice holding the gift, with snow.
    front.appendChild(gift);
    tr(gift, 'translate(0 -34)');
    tr(peng, `translate(${XSTOP} ${ICE})`);
    tr(flipL, 'rotate(-28 -38 -84)'); tr(flipR, 'rotate(28 38 -84)');
    flakes.forEach((f) => { f.el.setAttribute('cx', f.x.toFixed(1)); f.el.setAttribute('cy', (rnd() * 280).toFixed(1)); f.el.setAttribute('opacity', '0.9'); });
    return;
  }

  let elapsed = 0, last = null, raf = null, visible = false, started = false;
  const loop = (now) => {
    const dt = last === null ? 0.016 : Math.min(0.05, (now - last) / 1000);
    last = now; elapsed += dt;
    pose(elapsed, dt);
    effects(elapsed, dt);
    if (elapsed > T.swimEnd && replay.hidden) replay.hidden = false;
    raf = visible ? requestAnimationFrame(loop) : null;
  };
  const play = () => { if (!raf) { last = null; raf = requestAnimationFrame(loop); } };

  new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    if (visible && (started || entries[0].intersectionRatio >= 0.35)) { started = true; play(); }
  }, { threshold: [0, 0.35] }).observe(svg);

  replay.addEventListener('click', () => { reset(); elapsed = 0; started = true; visible = true; play(); });
});
