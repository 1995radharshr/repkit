// RepKit explainer film: a rep photographed as stills, played like a film and pulled by a finger. No live 3D, no libraries.
//   const film = mount(element, { base: 'film/', exercise, onclose });   ...   film.close();
// An exercise is a folder of pictures plus the small description below.
export const LAT = {
  dir: 'lat-pulldown/', n: 49, each: 25, w: 393, h: 470, travel: 146,                 // how many px the bar moves in the picture
  elbows: [[[120.6,168.4],[114.7,177.2],[110.8,185.4],[107.9,193.5],[105.6,201.6],[103.7,209.8],[102.3,218.1],[101.1,226.4],[100.1,234.8],[99.4,243.3],[98.8,251.7],[98.4,260.0],[98.0,267.9],[97.7,275.3],[97.4,281.9],[97.1,287.5],[96.7,291.9]],[[253.8,180.9],[259.7,190.8],[263.1,199.7],[265.4,208.3],[266.9,216.8],[267.6,225.2],[267.7,233.6],[267.1,242.0],[265.9,250.4],[263.9,258.7],[261.1,267.0],[257.6,274.9],[253.2,282.5],[248.1,289.4],[242.3,295.5],[236.1,300.6],[230.0,304.4]]],
  home: { x: 214, y: 262, z: 1, need: 398 },                                // what the camera frames: middle, zoom, height that must fit
  pages: [
    { h: 'It works your back', p: 'The orange glow is your lats. Drag the bar down and watch it build.', play: 'rep' },
    { h: 'Lock your legs in', p: 'Set the pad snug on your thighs, so you can’t lift off the seat.', at: 0, view: { x: 236, y: 322, z: 1.7 }, hi: 1 },
    { h: 'Take a wide grip', p: 'A little wider than your shoulders, palms facing away.', at: 0, view: { x: 204, y: 150, z: 1.5 }, hi: 1 },
    { h: 'Pull your elbows down', p: 'Lean back a little and keep still. Stop with the bar at your upper chest.', play: 'pull', path: 1 },
    { h: 'Let it rise slowly', p: 'Take about three seconds, until your arms are straight.', play: 'rise', path: -1, count: 1 },
    { h: 'Easy to get wrong', bad: [['Swinging back', 'If you have to swing, the weight is too heavy.', 0], ['Stopping short', 'Bring the bar all the way to your upper chest.', 1], ['Pulling behind your neck', 'Hard on your shoulders. Keep the bar in front.', 2]] }
  ]
};
// timing: a loaded bar gets going slowly, comes back at one steady speed
const jerk = x => x * x * x * (x * (6 * x - 15) + 10), pull = x => jerk(Math.pow(x, 1.12)), R = .24, ramp = q => R * (q * q * q - q ** 4 / 2);
const rise = x => 1 - (x < R ? ramp(x / R) : x > 1 - R ? 1 - R - ramp((1 - x) / R) : x - R / 2) / (1 - R);
const PLAY = { rep: [[1.7, pull], [.7, () => 1], [2.9, rise], [.7, () => 0]], pull: [[.5, () => 0], [1.7, pull], [1.2, () => 1], [1, x => 1 - jerk(x)]], rise: [[.5, () => 1], [3, rise], [.9, () => 0], [.9, x => jerk(x)]], bad: [[1.4, pull], [.8, () => 1], [1.6, rise], [.7, () => 0]], low: [[1.6, rise], [1.1, () => 0], [1.4, pull], [.5, () => 1]], breathe: [[2.2, jerk], [.3, () => 1], [2.2, x => 1 - jerk(x)], [.3, () => 0]] };
const CLIMB = { rep: 0, pull: 1, rise: 3 };                                                         // and the part in which it is pulled
const FALL = { rep: 2, pull: 3, rise: 1, bad: 2, low: 0, breathe: 2 };                                  // the part of each loop in which the bar goes back up
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const line = e => 'M' + e.map(p => p.join(' ')).join('L');
export function mount(el, o = {}) {
  const X = o.exercise || LAT, base = (o.base || '') + (X.dir || ''), lines = X.paths || X.elbows || [], every = X.each || 25, calm = matchMedia('(prefers-reduced-motion:reduce)').matches, P = X.pages;
  const root = document.createElement('div'); root.className = 'fm';
  root.innerHTML = `<div class="segs" role="group" aria-label="Steps">${P.map(() => '<i></i>').join('')}</div><div class="fm-stage" tabindex="0" role="slider" aria-label="${X.grab || 'The bar'}. Drag to move it, or use the arrow keys" aria-valuemin="0" aria-valuemax="100"><div class="fm-pic"><canvas></canvas><img alt="" style="opacity:0"><svg viewBox="0 0 ${X.w} ${X.h}" aria-hidden="true">${lines.map(e => `<g><path class="w" d="${line(e)}"/><path class="a"/><circle r="4.6"/></g>`).join('')}</svg></div><span class="fm-tag" role="status"></span></div><div class="fm-text" aria-live="polite"></div><div class="pair"><button class="alt" data-f="back">Back</button><button class="go" data-f="next">Next</button></div>`;
  el.append(root); const $ = s => root.querySelector(s), stage = $('.fm-stage'), pic = $('.fm-pic'), cv = $('canvas'), hi = $('.fm-pic img'), g = cv.getContext('2d'), off = new AbortController(), on = (n, e, f) => n.addEventListener(e, f, { signal: off.signal });
  // some moves come back another way than they went (a Zottman curl). Their stills go once round: 000 up to still `loop`, then on, and the last one meets 000.
  // u is still how far the weight has been pulled; `side` says which way round it is, and changes only at the two ends, so nothing ever jumps
  const LOOP = X.loop || 0; let side = 0; const turned = () => { if (LOOP) side = u > .999 ? 1 : u < .001 ? 0 : side; }, still = i => LOOP && !seq.from && i === X.n ? img[0] : img[i];
  let page = 0, u = 0, t = 0, mode = null, seq = { from: 0, n: X.n }, held = false, moved = 0, rest = 0, last = 0, closed = false, drawn = '';
  const cam = { x: X.home.x, y: X.home.y, z: 1 }, vel = { x: 0, y: 0, z: 0 };
  // pictures arrive coarse first, so the rep can be played after the first few and gets smoother as the rest land
  // pack.bin: one line that says where each picture starts and how long it is, then the pictures themselves, one after another
  const pack = o.pack && fetch(base + 'pack.bin').then(r => r.ok ? r.arrayBuffer() : Promise.reject(Error('pack ' + r.status))).then(b => { const a = new Uint8Array(b), n = a.indexOf(10); return { at: JSON.parse(new TextDecoder().decode(a.subarray(0, n))), a: a.subarray(n + 1) }; });
  const bytes = (p, k) => { const [i, n] = p.at[k]; let s = ''; for (let c = i; c < i + n; c += 8192) s += String.fromCharCode(...p.a.subarray(c, Math.min(i + n, c + 8192))); return btoa(s); };
  const pic_ = async (m, k) => { m.src = pack ? 'data:image/webp;base64,' + bytes(await pack, k) : `${base}${k}.webp`; };
  const img = [], order = []; for (const s of [16, 8, 4, 2, 1]) for (let i = 0; i < X.n; i += s) if (!order.includes(i)) order.push(i);
  const get = i => new Promise(done => { const m = new Image(); m.decoding = 'async'; pic_(m, String(i).padStart(3, '0')).catch(() => done(0)); m.onload = () => { (m.decode ? m.decode().catch(() => {}) : Promise.resolve()).then(() => { if (closed) return; img[i] = m; if (!cv.width || cv.width === 300) { cv.width = m.naturalWidth; cv.height = m.naturalHeight; } drawn = ''; done(1); }); }; m.onerror = () => done(0); });
  const ready = (async () => { const ok = await get(order[0]); if (!ok) { say('The pictures couldn’t load. Check your connection and open it again.'); return; } pic_(hi, 'hi'); let k = 1; await Promise.all(Array.from({ length: 6 }, async () => { while (k < order.length && !closed) await get(order[k++]); })); })();
  // a mistake's pictures come only when they are about to be needed, and only one mistake is kept at a time, so the phone never holds them all
  let has = -1; const fetchBad = async k => { if (has === k) return; has = k; for (let i = X.n; i < img.length; i++) delete img[i]; const o = []; for (const s of [8, 4, 2, 1]) for (let i = 0; i < every; i += s) if (!o.includes(i)) o.push(i); let c = 0; await Promise.all(Array.from({ length: 3 }, async () => { while (c < o.length && !closed && has === k) { const j = X.n + k * every + o[c++]; await get(j); if (has !== k) delete img[j]; } })); };
  const tag = $('.fm-tag'), say = s => { tag.textContent = s || tag.textContent; tag.classList.toggle('on', !!s); };
  const near = (v, d) => { let i = d < 0 ? Math.floor(v) : Math.ceil(v); const a = seq.from, z = a + seq.n + (LOOP && !a ? 1 : 0); while (i >= a && i < z && !still(i)) i += d; return i >= a && i < z ? i : -1; };
  function draw() {
    let a, b, f = 0; { turned(); const v = LOOP && !seq.from ? (side ? LOOP + (1 - u) * (X.n - LOOP) : u * LOOP) : seq.from + u * (seq.n - 1); a = near(v, -1); b = near(v, 1); if (a < 0) a = b; if (b < 0) b = a; if (a < 0) return; f = a === b ? 0 : (v - a) / (b - a); if (b - a > 3) f = Math.round(f); else if (held) f += (Math.round(f) - f) * clamp((last - moved - 90) / 180, 0, 1); }   // a finger that stops between two stills gets the nearer one, never a double picture
    const key = a + '/' + b + '/' + f.toFixed(3); if (key === drawn) return; drawn = key;
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, cv.width, cv.height); g.globalAlpha = 1 - f; g.drawImage(still(a), 0, 0, cv.width, cv.height); if (f > .001) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = f; g.drawImage(still(b), 0, 0, cv.width, cv.height); }
    stage.setAttribute('aria-valuenow', Math.round(u * 100));
  }
  // on the two moving pages: the way the elbow travels, and a black dot for where it is now
  const paths = [...root.querySelectorAll('svg g')].map((g, i) => ({ g, to: lines[i], fro: X.back?.[i] || lines[i], w: g.querySelector('.w'), a: g.querySelector('.a'), c: g.querySelector('circle') }));
  function mark(q) {
    for (const { g, to, fro, w, a, c } of paths) {
      g.style.opacity = q.path ? 1 : 0; if (!q.path) continue; const e = q.path > 0 ? to : fro, v = u * (e.length - 1), i = Math.min(e.length - 2, Math.floor(v)), f = v - i, x = e[i][0] + (e[i + 1][0] - e[i][0]) * f, y = e[i][1] + (e[i + 1][1] - e[i][1]) * f;
      c.setAttribute('cx', x); c.setAttribute('cy', y);
      if (a.dataset.w !== String(q.path)) { a.dataset.w = q.path; w.setAttribute('d', line(e)); const m = e.length - 1, k5 = Math.min(5, m), [p, o] = q.path > 0 ? [e[m], e[m - k5]] : [e[0], e[k5]], h = Math.atan2(p[1] - o[1], p[0] - o[0]), k = s => `${(p[0] - 8 * Math.cos(h + s)).toFixed(1)} ${(p[1] - 8 * Math.sin(h + s)).toFixed(1)}`; a.setAttribute('d', `M${k(.55)}L${p.join(' ')}L${k(-.55)}`); }
    }
    if (q.count) { const s = t - PLAY.rise[0][0], on = mode === 'rise' && !held && rest <= 0 && s >= 0 && s < 3.5; if (on) { const w = Math.min(3, Math.floor(s) + 1); if (tag.textContent !== String(w)) tag.textContent = w; } tag.classList.toggle('on', on); tag.classList.toggle('n', true); } else tag.classList.remove('n');
  }
  function place() { const W = stage.clientWidth, H = stage.clientHeight; if (!W || !H) return; const s = Math.min(1.12, W / 372, H / X.home.need) * cam.z; pic.style.transform = `translate(${(W / 2 - cam.x * s).toFixed(2)}px,${(H / 2 - cam.y * s).toFixed(2)}px) scale(${s.toFixed(4)})`; place.s = s; }
  // the loop: play the film, unless a finger is on it
  const len = m => PLAY[m].reduce((s, q) => s + q[0], 0), at = (m, t) => { for (const [d, f] of PLAY[m]) { if (t < d) return f(t / d); t -= d; } return PLAY[m].at(-1)[1](1); };
  function resume() { if (!mode) return; const up = LOOP && !side && mode in CLIMB; let s = 0, k = (up ? CLIMB : FALL)[mode]; for (let i = 0; i < k; i++) s += PLAY[mode][i][0]; const [d, f] = PLAY[mode][k]; let a = 0, b = 1; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; (up ? f(m) < u : f(m) > u) ? a = m : b = m; } t = s + a * d; }   // carry on upwards from wherever the bar was let go
  function frame(now) {
    if (closed) return; requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
    const q = P[page], to = { ...X.home, ...(held ? {} : q.view) };
    for (const n of ['x', 'y', 'z']) { if (calm) { cam[n] = to[n]; continue; } const w = 2 * Math.PI / .55; vel[n] += (w * w * (to[n] - cam[n]) - 2 * w * vel[n]) * dt; cam[n] += vel[n] * dt; }
    if (held) rest = .7; else if (rest > 0) { rest -= dt; if (rest <= 0) { if (mode) resume(); } } else if (mode && !calm) { t = (t + dt) % len(mode); u = at(mode, t); } else if (!mode) { const w = q.at ?? 0; u += (w - u) * Math.min(1, dt * 7); if (Math.abs(w - u) < .002) u = w; }
    const sharp = q.hi && !held && u < .002 && hi.complete && hi.naturalWidth; hi.style.opacity = sharp ? 1 : 0;
    draw(); place(); mark(q);
  }
  function go(n) {
    if (n >= P.length) return o.last ? o.last.go() : o.onclose?.(); page = clamp(n, 0, P.length - 1); const q = P[page]; rest = 0; held = false; say('');
    root.querySelectorAll('.segs i').forEach((s, i) => s.className = i < page ? 'd' : i === page ? 'n' : '');
    $('.fm-text').innerHTML = `<h2>${q.h}</h2>${q.p ? `<p>${q.p}</p>` : ''}${q.bad ? `<div class="fm-bad">${q.bad.map((b, i) => `<button data-b="${i}" aria-pressed="false"><b>${b[0]}</b><span>${b[1]}</span></button>`).join('')}</div>` : ''}`;
    mode = q.play || null; if (mode) { t = 0; if (calm) u = mode === 'rise' ? 0 : 1; else if (mode === 'rise' || u > .02) resume(); if (mode === 'rise' && u < .5) { t = PLAY.rise[0][0] + PLAY.rise[1][0] + PLAY.rise[2][0]; } }
    if (P[page + 1]?.bad) ready.then(() => { if (P[page + 1]?.bad) fetchBad(P[page + 1].bad[0][2]); }); if (q.bad) wrong(0); else { if (seq.from) { u = 0; t = 0; side = 0; } seq = { from: 0, n: X.n }; } $('[data-f=back]').hidden = !page; $('[data-f=next]').textContent = page === P.length - 1 ? o.last?.label || 'Got it' : page ? 'Next' : 'Show me how';
  }
  function wrong(i) { fetchBad(P[page].bad[i][2]); seq = { from: X.n + P[page].bad[i][2] * every, n: every }; const low = !!X.low?.includes(P[page].bad[i][2]); mode = low ? 'low' : 'bad'; u = low === calm ? 0 : 1; t = 0;   /* `low`: the mistake is at the start of the pull (a squat that stops too high), so go there and wait there */ rest = calm ? 0 : .25; root.querySelectorAll('.fm-bad button').forEach((b, j) => b.setAttribute('aria-pressed', i === j)); say('Not like this'); }
  on(root, 'click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.f === 'next') go(page + 1); else if (b.dataset.f === 'back') go(page - 1); else if (b.dataset.b) wrong(+b.dataset.b); });
  // finger: up and down pulls the bar, sideways turns the page
  let d = null; on(stage, 'pointerdown', e => { d = { x: e.clientX, y: e.clientY, u, way: 0, t: e.timeStamp }; try { stage.setPointerCapture(e.pointerId); } catch {} });
  on(stage, 'pointermove', e => { if (!d) return; moved = performance.now(); const dx = e.clientX - d.x, dy = e.clientY - d.y; if (!d.way) { if (Math.hypot(dx, dy) < 6) return; d.way = Math.abs(dx) > Math.abs(dy) * 1.2 ? 1 : 2; if (d.way === 2) { held = true; d.y = e.clientY; d.u = u; } return; }
    if (d.way === 2) { const v = d.u + (e.clientY - d.y) / (X.travel * place.s); u = clamp(v, 0, 1); if (v !== u) { d.y = e.clientY; d.u = u; } } });
  for (const n of ['pointerup', 'pointercancel']) on(stage, n, e => { if (!d) return; const dx = e.clientX - d.x; if (d.way === 1 && n === 'pointerup' && Math.abs(dx) > 40) dx < 0 ? page < P.length - 1 && go(page + 1) : page && go(page - 1); held = false; d = null; });
  on(stage, 'keydown', e => { const k = { ArrowDown: .08, ArrowUp: -.08 }[e.key]; if (k) { u = clamp(u + k, 0, 1); rest = 1.5; e.preventDefault(); } else if (e.key === 'ArrowRight' && page < P.length - 1) go(page + 1); else if (e.key === 'ArrowLeft') go(page - 1); });
  go(0); requestAnimationFrame(frame);
  return { root, ready, go, get u() { return u; }, get page() { return page; }, close() { if (closed) return; closed = true; off.abort(); img.length = 0; cv.width = cv.height = 0; root.remove(); } };
}
