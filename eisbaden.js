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
  // Night view of Baden, same scenery as the Limmat reel ("Oups"): Ruine Stein, Stadtkirche,
  // Stadtturm, Landvogteischloss, old town in two rows, covered Holzbrücke, river walls.
  seedR(11);
  const roofC = ['#8e4a32', '#9c5a3a', '#7f3f2c', '#a0603f'], wallC = ['#efe6d6', '#e6d3b3', '#dfe4dc', '#f0dcc0', '#d9c2a0', '#e9e2cf'];
  const house = (x, w, base, h, lit) => {
    const wall = wallC[Math.floor(rnd() * wallC.length)], roof = roofC[Math.floor(rnd() * roofC.length)], rh = h * 0.55;
    let o = `<rect x="${x}" y="${base - h}" width="${w}" height="${h}" fill="${wall}"/><rect x="${x}" y="${base - h}" width="${w}" height="${h}" fill="#0d1f2d" opacity=".22"/>`
      + `<path d="M${x - 6} ${base - h} L${x + w / 2} ${base - h - rh} L${x + w + 6} ${base - h}Z" fill="${roof}"/>`
      + `<path d="M${x - 8} ${base - h + 2} L${x + w / 2} ${base - h - rh - 4} L${x + w + 8} ${base - h + 2} L${x + w - 2} ${base - h + 2} L${x + w / 2} ${base - h - rh + 12} L${x + 2} ${base - h + 2}Z" fill="#f4fafb"/>`;
    const cols = Math.max(1, Math.floor(w / 34)), rows = Math.max(1, Math.floor((h - 20) / 44));
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const on = rnd() < lit; o += `<rect x="${x + (w / cols) * (c + 0.5) - 7}" y="${base - h + 16 + r * 44}" width="14" height="20" fill="${on ? '#ffd27a' : '#2a4350'}" opacity="${on ? 1 : 0.7}"/>`; }
    return o;
  };
  const tree = (x, y, s) => `<rect x="${x - 4 * s}" y="${y - 20 * s}" width="${8 * s}" height="${22 * s}" fill="#3a2a22"/><path d="M${x} ${y - 110 * s} L${x + 42 * s} ${y - 20 * s} L${x - 42 * s} ${y - 20 * s}Z" fill="#1d4a44"/><path d="M${x} ${y - 110 * s} L${x + 22 * s} ${y - 66 * s} Q${x} ${y - 56 * s} ${x - 22 * s} ${y - 66 * s}Z" fill="#f4fafb"/><path d="M${x - 30 * s} ${y - 44 * s} Q${x} ${y - 34 * s} ${x + 30 * s} ${y - 44 * s} L${x + 38 * s} ${y - 26 * s} Q${x} ${y - 16 * s} ${x - 38 * s} ${y - 26 * s}Z" fill="#f4fafb" opacity=".85"/>`;
  let houses = '';
  [[20, 90, 930, 120], [100, 80, 900, 110], [350, 90, 930, 130], [430, 80, 960, 100], [640, 90, 960, 120], [720, 70, 980, 90], [790, 80, 960, 110], [960, 100, 950, 130]].forEach((a) => { houses += house(a[0], a[1], a[2], a[3], 0.45); });
  [[-10, 110, 1150, 190], [95, 95, 1150, 160], [185, 120, 1150, 210], [300, 100, 1150, 170], [392, 80, 1150, 150]].forEach((a) => { houses += house(a[0], a[1], a[2], a[3], 0.6); });
  const trees = tree(430, 1150, 1) + tree(1010, 1170, 0.9) + tree(1060, 1170, 0.7) + tree(20, 1150, 0.8);
  let stars = '';
  for (let k = 0; k < 50; k++) stars += `<circle cx="${(rnd() * 1080).toFixed(0)}" cy="${(190 + rnd() * 380).toFixed(0)}" r="${(1.5 + rnd() * 2.5).toFixed(1)}" fill="#fff" opacity="${(0.35 + rnd() * 0.5).toFixed(2)}"/>`;
  return `<defs>
      <linearGradient id="eb-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1a27"/><stop offset=".35" stop-color="#16384a"/><stop offset=".7" stop-color="#2e6f7c"/><stop offset=".9" stop-color="#8fb9bd"/><stop offset="1" stop-color="#f2cdb8"/></linearGradient>
      <linearGradient id="eb-ice" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9d7de"/><stop offset="1" stop-color="#e2f0f3"/></linearGradient>
      <radialGradient id="eb-moon"><stop offset=".45" stop-color="#fff3c9" stop-opacity=".55"/><stop offset="1" stop-color="#fff3c9" stop-opacity="0"/></radialGradient>
      <pattern id="eb-tiles" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="16" height="16" fill="#3b5a43"/><rect width="8" height="8" fill="#b8892e"/><rect x="8" y="8" width="8" height="8" fill="#8e3b2c"/></pattern>
    </defs>
    <g transform="translate(0 -190)">
      <rect x="0" y="0" width="1080" height="1260" fill="url(#eb-sky)"/>
    </g>
    ${stars}<circle cx="840" cy="330" r="110" fill="url(#eb-moon)"/><circle cx="840" cy="330" r="40" fill="#fff3c9"/>
    <g transform="translate(0 -190)">
      <path d="M0 820 C120 760 220 700 330 720 C420 735 470 790 560 800 C680 812 760 720 880 700 C960 688 1030 720 1080 740 V1260 H0Z" fill="#1c4553"/>
      <path d="M0 820 C120 760 220 700 330 720 C420 735 470 790 560 800 C680 812 760 720 880 700 C960 688 1030 720 1080 740 L1080 752 C1030 732 960 700 880 712 C760 732 680 824 560 812 C470 802 420 747 330 732 C220 712 120 772 0 832Z" fill="#e9f5f7" opacity=".9"/>
      <g fill="#173a47"><rect x="150" y="700" width="40" height="60"/><rect x="190" y="720" width="70" height="40"/><path d="M150 700 h8 v-10 h8 v10 h8 v-10 h8 v10 h8 v-10 h0Z"/><rect x="245" y="705" width="22" height="55"/></g>
      ${houses}
      <g transform="translate(560 0)">
        <rect x="-34" y="770" width="68" height="250" fill="#e4d8c4"/><rect x="-34" y="770" width="68" height="250" fill="#0d1f2d" opacity=".25"/>
        <path d="M-44 772 L0 680 L44 772Z" fill="#5d3b4a"/><path d="M-44 772 L0 680 L-6 772Z" fill="#fff" opacity=".85"/>
        <path d="M-40 772 L-50 740 L-30 760Z M40 772 L50 740 L30 760Z" fill="#5d3b4a"/>
        <circle cx="0" cy="805" r="17" fill="#f6efe1" stroke="#3a2a33" stroke-width="3"/><path d="M0 805 L0 794 M0 805 L8 809" stroke="#3a2a33" stroke-width="3" stroke-linecap="round"/>
        <rect x="-10" y="850" width="20" height="30" rx="10" fill="#ffd27a"/><path d="M0 680 V662" stroke="#3a2a33" stroke-width="3"/>
      </g>
      <g transform="translate(270 0)">
        <rect x="-40" y="660" width="80" height="380" fill="#e8dcc6"/><rect x="-40" y="660" width="80" height="380" fill="#0d1f2d" opacity=".2"/>
        <path d="M-46 664 L0 420 L46 664Z" fill="url(#eb-tiles)"/><path d="M-46 664 L0 420 L-4 664Z" fill="#fff" opacity=".7"/>
        <path d="M0 420 V392 M-9 402 H9" stroke="#cfa64a" stroke-width="4"/>
        <rect x="-14" y="700" width="28" height="56" rx="14" fill="#1a2b35"/><circle cx="0" cy="790" r="14" fill="#f6efe1" stroke="#3a2a33" stroke-width="3"/>
        <rect x="-12" y="860" width="24" height="44" rx="12" fill="#ffd27a"/>
        <path d="M-160 1040 V900 L-110 850 H-40 V1040Z" fill="#d9c9ae"/><path d="M-166 904 L-110 846 H-40 V862 H-104 L-158 914Z" fill="#f4fafb"/>
      </g>
      <g transform="translate(900 0)">
        <path d="M-80 1170 V860 H-70 V836 H-56 V812 H-42 V788 H-28 V764 H28 V788 H42 V812 H56 V836 H70 V860 H80 V1170Z" fill="#e6dccb"/>
        <path d="M-80 1170 V860 H-70 V836 H-56 V812 H-42 V788 H-28 V764 H28 V788 H42 V812 H56 V836 H70 V860 H80 V1170Z" fill="#0d1f2d" opacity=".18"/>
        <path d="M-82 862 H-70 V838 H-56 V814 H-42 V790 H-28 V766 H28 V790 H42 V814 H56 V838 H70 V862 H82" fill="none" stroke="#f4fafb" stroke-width="7" stroke-linejoin="round"/>
        <g fill="#ffd27a"><rect x="-40" y="900" width="20" height="28"/><rect x="20" y="900" width="20" height="28"/><rect x="-40" y="970" width="20" height="28"/><rect x="20" y="970" width="20" height="28" opacity=".35"/><rect x="-10" y="820" width="20" height="26"/></g>
        <rect x="80" y="900" width="60" height="270" fill="#d8cdb9"/><path d="M74 904 L110 836 L146 904Z" fill="#8e4a32"/><path d="M74 904 L110 836 L104 904Z" fill="#f4fafb" opacity=".85"/>
        <rect x="100" y="950" width="16" height="22" fill="#ffd27a"/>
      </g>
      ${trees}
      <g>
        <path d="M560 1210 Q560 1110 600 1100 H1000 V1210Z" fill="#14303c" opacity=".55"/>
        <rect x="470" y="1056" width="400" height="74" fill="#5a3a26"/>
        <g stroke="#43291a" stroke-width="3"><path d="M490 1056 V1130 M530 1056 V1130 M570 1056 V1130 M610 1056 V1130 M650 1056 V1130 M690 1056 V1130 M730 1056 V1130 M770 1056 V1130 M810 1056 V1130 M850 1056 V1130"/></g>
        <g fill="#ffd27a" opacity=".9"><rect x="540" y="1078" width="18" height="14"/><rect x="640" y="1078" width="18" height="14"/><rect x="740" y="1078" width="18" height="14"/></g>
        <path d="M452 1060 L490 1012 H852 L890 1060Z" fill="#9c4f33"/>
        <path d="M446 1062 L486 1008 H856 L896 1062 L884 1062 L850 1020 H492 L458 1062Z" fill="#f4fafb"/>
        <path d="M470 1130 Q670 1080 870 1130 V1144 Q670 1094 470 1144Z" fill="#3b2618"/>
        <rect x="455" y="1130" width="24" height="90" fill="#8f8577"/><rect x="860" y="1130" width="24" height="90" fill="#8f8577"/>
      </g>
      <path d="M0 1150 H460 L470 1240 H0Z" fill="#7e7466"/><path d="M0 1146 H462 V1158 H0Z" fill="#f4fafb"/>
      <path d="M880 1170 H1080 V1240 H876Z" fill="#7e7466"/><path d="M878 1166 H1080 V1178 H878Z" fill="#f4fafb"/>
    </g>
    <rect y="1050" width="1080" height="730" fill="url(#eb-ice)"/>
    <path d="M0 1050 H1080" stroke="#f4fafb" stroke-width="6"/>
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
