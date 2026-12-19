// Eisbaden animation on aktuelles.html (same scene as the Instagram reel):
// the penguin slides over the frozen Limmat in Baden, puts on cap and goggles, jumps into the
// ice hole ("Brrr!", "Herrlich!") and climbs out with a towel. Starts when scrolled into view,
// replay button afterwards; still image for reduced motion. Pure SVG, no external files.
(function () {
'use strict';
const C = { navy: '#0d1f2d', teal: '#1a7a7a', tealL: '#22a5a5', water: '#e8f4f4', red: '#c81d25', redD: '#a8161d', orange: '#f4a62a', white: '#ffffff', cheek: '#f7a8b0' };
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, p) => a + (b - a) * p;
const ph = (t, a, b) => clamp((t - a) / (b - a));
const eio = (p) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);
const eout = (p) => 1 - Math.pow(1 - p, 3);
const back = (p) => { const c = 1.9; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); };
let _seed = 7;
const rnd = () => (_seed = (_seed * 16807) % 2147483647) / 2147483647;
const seedR = (s) => { _seed = s; };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');


function peng(o = {}) {
  const { x = 0, y = 0, s = 2.2, rot = 0, fl = 0, fr = 0, step = 0, look = 0, lookY = 0, hat = 'santa', apron = false,
    goggles = false, cap = false, blink = false, flip = false, happy = false, squash = 1, front = '', behind = '', o: op = 1 } = o;
  const fy = (k) => -3 - Math.max(0, Math.sin(step * Math.PI + k) * 9);
  const eye = blink
    ? `<path d="M-22 -84 Q-13 -78 -4 -84 M4 -84 Q13 -78 22 -84" stroke="${C.navy}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`
    : happy
      ? `<path d="M-22 -82 Q-13 -94 -4 -82 M4 -82 Q13 -94 22 -82" stroke="${C.navy}" stroke-width="4" fill="none" stroke-linecap="round"/>`
      : `<circle cx="${-12 + look * 4}" cy="${-85 + lookY * 3}" r="6" fill="${C.navy}"/><circle cx="${12 + look * 4}" cy="${-85 + lookY * 3}" r="6" fill="${C.navy}"/><circle cx="${-10 + look * 4}" cy="${-87 + lookY * 3}" r="2" fill="#fff"/><circle cx="${14 + look * 4}" cy="${-87 + lookY * 3}" r="2" fill="#fff"/>`;
  let head = '';
  if (hat === 'santa') head = `<path d="M-32 -106 C-26 -140 4 -164 34 -156 C46 -152 52 -142 50 -132 C42 -142 30 -144 22 -136 C16 -128 22 -114 30 -106Z" fill="${C.red}"/><rect x="-36" y="-112" width="72" height="14" rx="7" fill="#fff"/><circle cx="50" cy="-130" r="9" fill="#fff"/>`;
  if (hat === 'chef') head = `<rect x="-26" y="-128" width="52" height="22" rx="4" fill="#fff" stroke="#dde6e8" stroke-width="2"/><circle cx="-18" cy="-138" r="15" fill="#fff"/><circle cx="0" cy="-146" r="18" fill="#fff"/><circle cx="18" cy="-138" r="15" fill="#fff"/><rect x="-26" y="-118" width="52" height="5" fill="${C.red}"/>`;
  if (cap) head = `<path d="M-38 -96 C-38 -150 38 -150 38 -96Z" fill="${C.teal}"/><text x="0" y="-112" text-anchor="middle" font-family="Oswald" font-weight="600" font-size="17" fill="#fff">M&amp;V</text>`;
  const gog = goggles ? `<g fill="none" stroke="${C.tealL}" stroke-width="4"><circle cx="-13" cy="-85" r="12"/><circle cx="13" cy="-85" r="12"/><path d="M-1 -86 h2 M-25 -86 L-44 -92 M25 -86 L44 -92"/></g><circle cx="-13" cy="-85" r="10" fill="${C.tealL}" opacity=".25"/><circle cx="13" cy="-85" r="10" fill="${C.tealL}" opacity=".25"/>` : '';
  const ap = apron ? `<path d="M-26 -62 H26 L30 -8 Q0 4 -30 -8Z" fill="#fff" stroke="${C.red}" stroke-width="3"/><path d="M-26 -62 Q0 -50 26 -62" fill="none" stroke="${C.red}" stroke-width="3"/><rect x="-11" y="-38" width="22" height="14" rx="3" fill="none" stroke="${C.red}" stroke-width="2.5"/>` : '';
  return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s}) rotate(${rot} 0 -70) scale(${1 / squash} ${squash})" opacity="${op}">
    ${behind}
    <ellipse cx="-16" cy="${fy(0)}" rx="15" ry="7" fill="${C.orange}"/><ellipse cx="16" cy="${fy(Math.PI)}" rx="15" ry="7" fill="${C.orange}"/>
    <ellipse cx="0" cy="-58" rx="46" ry="58" fill="${C.navy}"/>
    <path transform="rotate(${fl} -40 -84)" d="M-40 -84 C-62 -66 -66 -40 -56 -26 C-50 -36 -44 -54 -38 -66Z" fill="#132a3a"/>
    <path transform="rotate(${-fr} 40 -84)" d="M40 -84 C62 -66 66 -40 56 -26 C50 -36 44 -54 38 -66Z" fill="#132a3a"/>
    <ellipse cx="0" cy="-40" rx="33" ry="38" fill="#fff"/>${ap}
    <circle cx="-13" cy="-84" r="16" fill="#fff"/><circle cx="13" cy="-84" r="16" fill="#fff"/>${eye}
    <ellipse cx="-24" cy="-70" rx="6" ry="4" fill="${C.cheek}"/><ellipse cx="24" cy="-70" rx="6" ry="4" fill="${C.cheek}"/>
    <path d="M-7 -75 L7 -75 L0 -64Z" fill="${C.orange}" stroke="${C.orange}" stroke-width="3" stroke-linejoin="round"/>${gog}${head}
    ${front}</g>`;
}

function snow(t, n = 60, seed = 3, opts = {}) {
  seedR(seed); const { top = -40, h = 1960, op = 0.9, speed = 1 } = opts; let s = '';
  for (let i = 0; i < n; i++) {
    const r = 3 + rnd() * 7, x0 = rnd() * 1080, v = (50 + rnd() * 70) * speed, off = rnd() * h, amp = 10 + rnd() * 25, ph0 = rnd() * 6;
    const y = top + ((off + t * v) % h), x = x0 + Math.sin(t * 1.2 + ph0) * amp;
    s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="#fff" opacity="${op}"/>`;
  }
  return s;
}


function bubbleText(txt, x, y, t, t0, t1, size = 64) {
  const p = back(ph(t, t0, t0 + 0.3)), out = t1 ? ph(t, t1 - 0.2, t1) : 0; if (p <= 0 || out >= 1) return '';
  const w = txt.length * size * 0.55 + 60, h = size + 44;
  return `<g transform="translate(${x} ${y}) scale(${p * (1 - out)})"><path d="M${-w / 2} ${-h} h${w} v${h} h${-w / 2 + 40} l-30 34 l-4 -34 h${-w / 2 + 34}Z" fill="#fff" stroke="${C.navy}" stroke-width="5" stroke-linejoin="round" transform="translate(0 ${-34})"/><text x="0" y="${-34 - h / 2 + size * 0.36}" text-anchor="middle" font-family="Oswald" font-weight="700" font-size="${size}" fill="${C.navy}">${esc(txt)}</text></g>`;
}


const HX = 590, HY = 1450; // ice hole
function baden(t) {
  let houses = '';
  const hs = [[0, 880, 110, 130], [100, 900, 90, 110], [180, 870, 100, 140], [380, 905, 80, 100], [450, 920, 70, 90]];
  for (const [x, y, w, h] of hs) houses += `<rect x="${x}" y="${y}" width="${w}" height="${1010 - y}" fill="#efe2cc"/><path d="M${x - 8} ${y} L${x + w / 2} ${y - h * 0.6} L${x + w + 8} ${y}Z" fill="#8a4b3a"/><path d="M${x + w / 2} ${y - h * 0.6} L${x + w / 2 - 22} ${y - h * 0.6 + 16} L${x + w / 2 + 22} ${y - h * 0.6 + 16}Z" fill="#fff"/><g fill="#5b7380">${[0, 1].map((k) => `<rect x="${x + 18 + k * (w - 50)}" y="${y + 24}" width="16" height="22"/>`).join('')}</g>`;
  return `<defs><linearGradient id="eb-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9cc6da"/><stop offset=".7" stop-color="#f3e9dc"/></linearGradient>
    <linearGradient id="eb-ice" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe7ec"/><stop offset="1" stop-color="#eef8fa"/></linearGradient></defs>
    <rect width="1080" height="1920" fill="url(#eb-sky)"/><circle cx="160" cy="520" r="70" fill="#fff4d0" opacity=".85"/>
    <path d="M0 780 Q180 600 420 690 T1080 640 V1010 H0Z" fill="#dbeaec"/>
    <g fill="#9fb4b8"><path d="M560 640 v-46 h14 v14 h14 v-14 h14 v14 h14 v-14 h14 v60Z"/><rect x="600" y="600" width="80" height="50" opacity=".6"/></g>
    <g fill="#7f9aa0" opacity=".5">${[120, 180, 720, 800, 880, 960].map((x, i) => `<circle cx="${x}" cy="${700 - (i % 3) * 8}" r="${18 + (i % 2) * 8}"/>`).join('')}</g>
    ${houses}
    <rect x="270" y="700" width="72" height="310" fill="#e8d9bf"/><path d="M262 700 L306 600 L350 700Z" fill="#6e3b2e"/><path d="M306 600 L292 632 L320 632Z" fill="#fff"/>
    <circle cx="306" cy="752" r="22" fill="#fff" stroke="#6e3b2e" stroke-width="5"/><path d="M306 752 V738 M306 752 H316" stroke="#333" stroke-width="3"/>
    <g><rect x="440" y="975" width="470" height="44" fill="#7b5236"/><g fill="#5e3d27">${Array.from({ length: 12 }, (_, i) => `<rect x="${448 + i * 39}" y="975" width="8" height="44"/>`).join('')}</g>
      <path d="M425 978 L470 930 H880 L925 978Z" fill="#4a3226"/><path d="M470 930 H880 L890 942 H460Z" fill="#fff"/>
      <rect x="560" y="1019" width="22" height="50" fill="#9c8a78"/><rect x="760" y="1019" width="22" height="50" fill="#9c8a78"/></g>
    <g><rect x="880" y="800" width="150" height="260" fill="#f1e6d2"/><path d="M866 800 L955 650 L1044 800Z" fill="#9b3d2e"/><path d="M955 650 L935 684 L975 684Z" fill="#fff"/>
      <g fill="#5b7380"><rect x="910" y="840" width="18" height="28"/><rect x="980" y="840" width="18" height="28"/><rect x="910" y="910" width="18" height="28"/><rect x="980" y="910" width="18" height="28"/><rect x="945" y="980" width="20" height="34"/></g></g>
    <path d="M0 1005 Q300 990 540 1010 T1080 1000 V1080 H0Z" fill="#f7fbfb"/>
    <rect y="1060" width="1080" height="720" fill="url(#eb-ice)"/>
    <g stroke="#b5d6dd" stroke-width="4" fill="none" opacity=".8"><path d="M80 1200 l90 30 l40 -20 l80 50"/><path d="M760 1180 l60 40 l90 -10"/><path d="M180 1600 l120 -30 l60 30"/><path d="M820 1560 l-70 40 l-100 -10"/></g>
    <g fill="#fff" opacity=".5"><path d="M140 1120 h260 l-40 20 h-260Z"/><path d="M640 1300 h300 l-40 18 h-300Z"/></g>
    <path d="M-10 1760 Q300 1720 600 1760 T1090 1750 V1930 H-10Z" fill="#fff"/>
    <text x="540" y="1110" text-anchor="middle" font-family="Open Sans" font-weight="700" font-size="30" letter-spacing="6" fill="#6f8f98">LIMMAT · BADEN</text>`;
}
const hole = () => `<ellipse cx="${HX}" cy="${HY}" rx="130" ry="44" fill="#d9eef2"/><ellipse cx="${HX}" cy="${HY + 4}" rx="114" ry="36" fill="#14505c"/><ellipse cx="${HX}" cy="${HY + 4}" rx="80" ry="20" fill="#1a7a7a" opacity=".5"/>`;
const holeFront = () => `<path d="M${HX - 130} ${HY} A130 44 0 0 0 ${HX + 130} ${HY} L${HX + 114} ${HY + 4} A114 36 0 0 1 ${HX - 114} ${HY + 4}Z" fill="#d9eef2"/>`;
const towel = `<path d="M-50 -64 Q0 -48 50 -64 L54 -10 Q0 8 -54 -10Z" fill="${C.red}"/><path d="M-50 -64 Q0 -48 50 -64 L50 -54 Q0 -38 -50 -54Z" fill="#fff"/><text x="0" y="-18" text-anchor="middle" font-family="Oswald" font-weight="700" font-size="26" fill="#fff">M&amp;V</text>`;

const END = 10;
function scene(t) {
  let s = '';
  let P = { x: 360, y: 1440, s: 2.0, rot: 0, fl: 10, fr: 10, look: 0, hat: 'santa', cap: false, goggles: false, happy: false, blink: (t % 2.9) > 2.8 };
  let clip = false, front = '';
  if (t < 2.5) { const p = eout(ph(t, 0.3, 2.5)); P.x = lerp(-220, 330, p); P.y = 1400; P.rot = 84; P.fl = 70; P.fr = 70; P.look = 1; }
  else if (t < 3.0) { const p = eio(ph(t, 2.5, 3.0)); P.x = 330 + p * 30; P.y = lerp(1400, 1440, p); P.rot = lerp(84, 0, p); }
  else if (t < 4.6) { P.look = 1; P.lookY = 1; if (t > 3.6) { P.hat = 'none'; P.cap = true; P.goggles = true; P.fl = 40; P.fr = 40; } }
  else if (t < 5.25) { const p = ph(t, 4.6, 5.25); P.hat = 'none'; P.cap = true; P.goggles = true; P.x = lerp(360, HX, p); P.y = lerp(1440, HY + 80, p) - Math.sin(p * Math.PI) * 260; P.rot = lerp(0, 175, eio(p)); P.fl = 80; P.fr = 80; }
  else if (t < 7.6) { clip = true; P.hat = 'none'; P.cap = true; P.goggles = true; P.x = HX + (t < 6.6 ? Math.sin(t * 60) * 4 : 0); P.y = HY + 142 + Math.sin(t * 4) * 8 - eout(ph(t, 5.25, 5.7)) * 10; P.happy = t > 6.6; }
  else if (t < 8.2) { const p = ph(t, 7.6, 8.2); P.hat = 'none'; P.cap = true; P.x = lerp(HX, 360, p); P.y = lerp(HY + 100, 1440, p) - Math.sin(p * Math.PI) * 240; P.rot = lerp(-20, 0, p); P.fl = 60; P.fr = 60; }
  else { P.hat = 'none'; P.cap = true; P.happy = true; front = towel; P.x = 360; P.fr = 110 + Math.sin(t * 6) * 10; P.fl = 10; }
  P.front = front;
  if (clip) s += `<clipPath id="eb-hc"><rect x="0" y="0" width="1080" height="${HY + 4}"/><ellipse cx="${HX}" cy="${HY + 4}" rx="114" ry="36"/></clipPath><g clip-path="url(#eb-hc)">${peng(P)}</g>${holeFront()}`;
  else if (t >= 5.0 && t < 5.25) s += `<clipPath id="eb-hc2"><rect x="0" y="0" width="1080" height="${HY}"/></clipPath><g clip-path="url(#eb-hc2)">${peng(P)}</g>`;
  else s += peng(P);
  if (t > 5.2 && t < 7.6) { const r = ((t - 5.2) % 0.9) / 0.9; s += `<ellipse cx="${HX}" cy="${HY + 6}" rx="${60 + r * 50}" ry="${14 + r * 12}" fill="none" stroke="#bfe3e3" stroke-width="4" opacity="${1 - r}"/>`; }
  const sp = ph(t, 5.15, 5.85);
  if (sp > 0 && sp < 1) for (let k = 0; k < 10; k++) { const a = Math.PI * (0.1 + 0.8 * k / 9), d = sp * 220; s += `<circle cx="${HX - Math.cos(a) * d}" cy="${HY - Math.sin(a) * d + sp * sp * 200}" r="${12 * (1 - sp * 0.5)}" fill="#fff" opacity="${1 - sp}"/>`; }
  const pf = ph(t, 3.55, 4.0); if (pf > 0 && pf < 1) s += `<circle cx="360" cy="1260" r="${60 + pf * 120}" fill="none" stroke="#fff" stroke-width="${14 * (1 - pf)}" opacity="${1 - pf}"/>`;
  if (t > 5.7 && t < 7.6) { const b = (t - 5.7) % 1; s += `<circle cx="${HX + 50 + b * 60}" cy="${HY - 160 - b * 50}" r="${16 + b * 26}" fill="#fff" opacity="${0.7 * (1 - b)}"/>`; }
  s += snow(t, 40, 8, { op: 0.9, speed: 0.7 });
  s += bubbleText('BRRR!', HX + 40, 1230, t, 5.6, 6.6, 70);
  s += bubbleText('HERRLICH!', HX + 40, 1230, t, 6.7, 7.6, 62);
  s += bubbleText('BIS BALD!', 470, 1090, t, 8.6, 0, 60);
  return s;
}

document.addEventListener('DOMContentLoaded', () => {
  const svg = document.getElementById('eisbaden-scene');
  if (!svg) return;
  const replay = document.getElementById('eisbaden-replay');
  const bg = svg.querySelector('[data-bg]'), fg = svg.querySelector('[data-fg]');
  bg.innerHTML = baden(0);
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let start = null, raf = 0;
  const draw = (t) => { fg.innerHTML = scene(t); };
  const tick = (now) => {
    if (start === null) start = now;
    const t = (now - start) / 1000;
    draw(Math.min(t, END));
    if (t < END) raf = requestAnimationFrame(tick); else if (replay) replay.hidden = false;
  };
  const play = () => { cancelAnimationFrame(raf); start = null; if (replay) replay.hidden = true; raf = requestAnimationFrame(tick); };
  draw(reduce ? 9 : 0);
  if (reduce) { if (replay) replay.hidden = false; }
  else if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => { if (entries.some((e) => e.isIntersecting)) { io.disconnect(); play(); } }, { threshold: 0.4 });
    io.observe(svg);
  } else play();
  if (replay) replay.addEventListener('click', play);
});
})();
