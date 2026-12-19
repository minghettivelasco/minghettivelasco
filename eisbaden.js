// Eisbaden animation on aktuelles.html (same scene as the Instagram reel):
// the penguin slides over the frozen Limmat in Baden, puts on cap and goggles, jumps into the
// ice hole ("Brrr!", "Herrlich!"), climbs out and waves. Starts when scrolled into view,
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
function baden() {
  // Night view of Baden in the style of the "Oups" reel: Stadtkirche, Stadtturm, old town, Holzbrücke.
  seedR(5);
  let stars = '';
  for (let k = 0; k < 45; k++) stars += `<circle cx="${(rnd() * 1080).toFixed(0)}" cy="${(570 + rnd() * 300).toFixed(0)}" r="${(1.5 + rnd() * 2.5).toFixed(1)}" fill="#fff" opacity="${(0.4 + rnd() * 0.5).toFixed(2)}"/>`;
  const win = (x, y, w = 16, h = 22) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${rnd() < 0.6 ? '#ffd98a' : '#5f7480'}"/>`;
  const house = (x, y, w, wall, roof = '#a4553a') => {
    let ws = ''; for (let r = 0; r < Math.floor((1050 - y - 30) / 52); r++) for (let c = 0; c < Math.max(1, Math.floor((w - 20) / 34)); c++) ws += win(x + 16 + c * 34, y + 22 + r * 52);
    const top = y - w * 0.5;
    return `<rect x="${x}" y="${y}" width="${w}" height="${1060 - y}" fill="${wall}"/>${ws}<path d="M${x - 8} ${y + 2} L${x + w / 2} ${top} L${x + w + 8} ${y + 2}Z" fill="${roof}"/><path d="M${x - 8} ${y + 2} L${x + w / 2} ${top} L${x + w + 8} ${y + 2}" fill="none" stroke="#fff" stroke-width="7" stroke-linejoin="round"/>`;
  };
  const pine = (x, y, h) => `<path d="M${x} ${y - h} L${x + h * 0.38} ${y} H${x - h * 0.38}Z" fill="#2f6b4f"/><path d="M${x} ${y - h} L${x + h * 0.17} ${y - h * 0.55} Q${x} ${y - h * 0.48} ${x - h * 0.17} ${y - h * 0.55}Z" fill="#fff"/>`;
  return `<defs>
      <linearGradient id="eb-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d2433"/><stop offset="1" stop-color="#1d4f5f"/></linearGradient>
      <linearGradient id="eb-ice" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9d7de"/><stop offset="1" stop-color="#e2f0f3"/></linearGradient>
      <radialGradient id="eb-moon"><stop offset=".45" stop-color="#fff3c9" stop-opacity=".55"/><stop offset="1" stop-color="#fff3c9" stop-opacity="0"/></radialGradient>
      <pattern id="eb-tiles" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#b8892f"/><path d="M8 0 L16 8 L8 16 L0 8Z" fill="#8b3a2a"/><circle cx="8" cy="8" r="2" fill="#e6c36a"/></pattern>
    </defs>
    <rect x="0" y="0" width="1080" height="1920" fill="url(#eb-sky)"/>${stars}
    <circle cx="860" cy="690" r="120" fill="url(#eb-moon)"/><circle cx="860" cy="690" r="44" fill="#fff3c9"/>
    <path d="M0 900 C120 860 220 830 330 850 C460 875 560 820 680 830 C800 840 900 800 1080 820 V1060 H0Z" fill="#24566a"/>
    <path d="M0 900 C120 860 220 830 330 850 C460 875 560 820 680 830 C800 840 900 800 1080 820" fill="none" stroke="#eaf5f7" stroke-width="9"/>
    <path d="M110 850 v-40 h14 v12 h14 v-12 h14 v12 h14 v-12 h14 v48Z" fill="#163b4a"/>
    ${house(0, 930, 100, '#e3d8c4')}${house(250, 905, 96, '#d9cfbd')}${house(330, 950, 86, '#cfc6b6')}${house(600, 925, 90, '#ddd3c1')}${house(680, 955, 80, '#cbc3b4')}
    <g><rect x="930" y="900" width="150" height="160" fill="#e4dacb"/><path d="M930 900 v-30 h22 v-26 h22 v-26 h22 v-26 h18 v26 h22 v26 h22 v26 h22 v56Z" fill="#e4dacb" stroke="#fff" stroke-width="6" stroke-linejoin="round"/>${win(960, 930)}${win(1000, 930)}${win(1040, 930)}${win(960, 985)}${win(1000, 985)}${win(1040, 985)}${win(1000, 860)}</g>
    <g><rect x="140" y="760" width="76" height="300" fill="#d3c9b6"/><path d="M134 762 L178 590 L222 762Z" fill="url(#eb-tiles)"/><path d="M134 762 L178 590 L222 762" fill="none" stroke="#fff" stroke-width="4" opacity=".7"/><path d="M178 590 v-26 M170 574 h16" stroke="#e6c36a" stroke-width="4"/>
      <rect x="164" y="790" width="28" height="44" rx="14" fill="#1d3644"/><circle cx="178" cy="870" r="13" fill="#f3efe6" stroke="#1d3644" stroke-width="4"/><rect x="166" y="910" width="24" height="40" rx="12" fill="#ffd98a"/></g>
    <g><rect x="512" y="810" width="64" height="250" fill="#d6ccba"/><path d="M500 812 L544 700 L588 812Z" fill="#6e3b4f"/><path d="M544 700 L530 736 L558 736Z" fill="#f3efe6"/><path d="M496 812 l10 -40 l10 40Z M572 812 l10 -40 l10 40Z" fill="#6e3b4f"/><path d="M544 700 v-22" stroke="#6e3b4f" stroke-width="4"/>
      <circle cx="544" cy="850" r="20" fill="#f3efe6" stroke="#5a4b45" stroke-width="5"/><path d="M544 850 V838 M544 850 H553" stroke="#333" stroke-width="3"/><rect x="534" y="900" width="20" height="30" rx="10" fill="#ffd98a"/></g>
    <g><path d="M420 1062 Q600 1000 780 1062" fill="none" stroke="#6b4a33" stroke-width="16"/>
      <rect x="430" y="990" width="340" height="56" fill="#5e3d27"/>${[0, 1, 2, 3, 4, 5].map((k) => `<rect x="${458 + k * 52}" y="1006" width="20" height="16" fill="#ffd98a"/>`).join('')}
      <path d="M412 994 L450 962 H750 L788 994Z" fill="#9b4a32"/><path d="M412 994 L450 962 H750 L788 994" fill="none" stroke="#fff" stroke-width="8" stroke-linejoin="round"/></g>
    ${pine(40, 1058, 70)}${pine(380, 1058, 60)}${pine(820, 1058, 66)}${pine(890, 1058, 52)}
    <path d="M-10 1046 Q300 1036 540 1050 T1090 1044 V1075 H-10Z" fill="#f4f9fa"/>
    <rect y="1062" width="1080" height="720" fill="url(#eb-ice)"/>
    <g stroke="#9fc4cc" stroke-width="4" fill="none" opacity=".8"><path d="M80 1200 l90 30 l40 -20 l80 50"/><path d="M760 1180 l60 40 l90 -10"/><path d="M180 1560 l120 -30 l60 30"/><path d="M820 1540 l-70 40 l-100 -10"/></g>
    <g fill="#fff" opacity=".45"><path d="M140 1120 h260 l-40 20 h-260Z"/><path d="M640 1300 h300 l-40 18 h-300Z"/></g>
    <text x="540" y="1110" text-anchor="middle" font-family="Open Sans, Arial, sans-serif" font-weight="700" font-size="30" letter-spacing="6" fill="#5d8590">LIMMAT · BADEN</text>`;
}

const hole = () => `<ellipse cx="${HX}" cy="${HY}" rx="130" ry="44" fill="#d9eef2"/><ellipse cx="${HX}" cy="${HY + 4}" rx="114" ry="36" fill="#14505c"/><ellipse cx="${HX}" cy="${HY + 4}" rx="80" ry="20" fill="#1a7a7a" opacity=".5"/>`;
const holeFront = () => `<path d="M${HX - 130} ${HY} A130 44 0 0 0 ${HX + 130} ${HY} L${HX + 114} ${HY + 4} A114 36 0 0 1 ${HX - 114} ${HY + 4}Z" fill="#d9eef2"/>`;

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
  else { P.hat = 'none'; P.cap = true; P.happy = true; P.x = 360; P.fr = 110 + Math.sin(t * 6) * 10; P.fl = 10; }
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
  bg.innerHTML = baden();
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
