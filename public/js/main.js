import { Film, S, STOPS, hourAt, stopAt, yOfStop, seg, css } from './film.js';
import Lenis from './lenis.js';
import { DATES, DAY, ITINERARY, SPONSORS, INTERNS, KIT } from './content.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
root.classList.add('js');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } } };

/* ---------- lists ---------- */
const logo = ([f, ext, w, h, name]) => `<span class="logo">${['dark', 'light'].map(t => `<img class="on-${t}" src="assets/logos/${t}/${f}.${ext}" width="${w}" height="${h}" alt="${name}" loading="lazy">`).join('')}</span>`;
$('#wall').innerHTML = SPONSORS.map(s => `<li><a href="${s[5]}">${logo(s)}<p><i>${s[6]}</i>${s[7]}</p></a></li>`).join('');
$('#interns').innerHTML = INTERNS.map(s => `<li><a href="${s[5]}">${logo(s)}</a></li>`).join('');
$('#days').innerHTML = ITINERARY.map(([d, l]) => `<div><h3>${d}</h3><ul>${l.map(([t, e, hot]) => `<li${hot ? ' class="hot"' : ''}><span>${t}</span><span>${e}</span></li>`).join('')}</ul></div>`).join('');
$('#kit').innerHTML = KIT.map(([name, note, paths]) => `<li><svg viewBox="-58 -88 128 158" aria-hidden="true">${[4, 3, 2, 1, 0].map(k => `<g class="e" style="--k:${k}"><g transform="translate(${k * 3.2} ${k * 3.2})">${paths.map(d => `<path pathLength="1" d="${d}" style="stroke:var(--${['ink', 'cyan', 'peri', 'lav', 'pink'][k]});fill:${d.endsWith('Z') ? 'var(--bg)' : 'none'}"/>`).join('')}</g></g>`).join('')}</svg><b>${name}</b>${note ? `<p>${note}</p>` : ''}</li>`).join('');
$('.stops').innerHTML = DAY.map(([d, t, h, n]) => `<li class="stop"><time>${d}${d === 'Overnight' ? '' : `<span class="clk">, ${t}</span>`}</time><h3>${h}</h3>${n ? `<p>${n}</p>` : '<p>&nbsp;</p>'}</li>`).join('');
$('.marks').innerHTML = DAY.map(([, t], i) => `<span data-label="stop${i}">${t}</span>`).join('');
$('.ticks').innerHTML = '<i></i>'.repeat(24);

/* ---------- type that can move ---------- */
$$('[data-words]').forEach(el => { const t = el.textContent.trim().split(/\s+/); el.innerHTML = t.map((w, n) => `<span class="w"><span style="--n:${n}">${w}</span></span>`).join(' '); });
$$('[data-chars]').forEach(el => {
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647 * 2 - 1, t = el.textContent; el.setAttribute('aria-label', t); el.setAttribute('role', 'text');
  el.innerHTML = t.split(' ').map((w, l) => `<span class="word" aria-hidden="true">${[...w].map((c, i) => `<span class="ch" style="--dx:${((i + .5 - w.length / 2) * (l === 1 ? 11 : 9) + r() * 9).toFixed(1)};--dy:${((l - .9) * 24 + r() * 20).toFixed(1)};--dr:${(r() * 95).toFixed(0)}">${c}</span>`).join('')}</span>`).join(' ');
});
$$('.panel').forEach(p => [...p.children].forEach((c, i) => c.style.setProperty('--i', i)));

/* ---------- registration state and countdown ---------- */
const open = () => Date.now() < DATES.closes;
function registration() {
  if (open()) return;
  $$('[data-register]').forEach(a => { a.textContent = a.classList.contains('small') ? 'Closed' : 'Registration closed'; a.setAttribute('aria-disabled', 'true'); a.removeAttribute('href'); });
  $$('[data-closes]').forEach(p => p.textContent = 'Registration closed on 1 January.');
}
const count = $('.count'), until = $('.until'); let lastCount = '';
function countdown() {
  const n = Date.now(), live = n >= DATES.hack && n < DATES.hackEnds, to = n < DATES.starts ? DATES.starts : live ? DATES.hackEnds : 0; let html;
  if (to) { const s = Math.floor((to - n) / 1000), p = v => String(v).padStart(2, '0'); html = [[Math.floor(s / 86400), 'days'], [p(Math.floor(s / 3600) % 24), 'hours'], [p(Math.floor(s / 60) % 60), 'minutes'], [p(s % 60), 'seconds']].filter(([v, l]) => !(live && l === 'days')).map(([v, l]) => `<div>${v}<span>${l}</span></div>`).join(''); count.classList.remove('word'); }
  else { html = n < DATES.hack ? 'Doors are open' : n < DATES.ends ? 'Demos and judging' : 'That was Limitless'; count.classList.add('word'); }
  if (html !== lastCount) count.innerHTML = lastCount = html; const say = live ? 'until hacking ends' : to ? 'until reporting opens' : ''; if (until.textContent !== say) until.textContent = say;
}
registration(); countdown(); setInterval(() => { countdown(); registration(); }, 1000);

/* ---------- registration number ---------- */
const reg = $('#reg'), regN = $('#regn'), regV = $('#regv'), tiers = $$('.tiers li');
function setReg(n) {
  reg.value = n; regN.textContent = n; regV.textContent = n <= 50 ? '₹14,040' : n <= 250 ? '₹9,290' : '₹2,050';
  tiers.forEach(t => t.classList.toggle('no', n > +t.dataset.t)); if (film) film.reg = n;
}

/* ---------- film ---------- */
const canvas = $('#film'), stage = $('#stage'), pin = $('.pin'), finale = $('#finale'); let film = null, lenis = null, vh = innerHeight, dpr = 1;
try { film = new Film(canvas); } catch (e) { console.warn('Film unavailable, showing the still page.', e); canvas.remove(); }
const mode = () => root.dataset.mode === 'light' ? 1 : 0; if (film) film.pol = mode();
const moving = film && !calm; if (moving) root.classList.add('boot', 'hold'); else root.classList.remove('boot'); // see "opening" in style.css
root.classList.toggle('film', !!moving); root.classList.toggle('still', !!film && !moving);

// two rulers: the page area with the phone's browser bar showing (never changes), and as it is right now
const ruler = h => { const e = document.createElement('div'); e.style.cssText = `position:fixed;top:0;height:100vh;height:${h};width:0;visibility:hidden`; document.body.append(e); return e; };
const probe = ruler('100svh'), live = ruler('100dvh'), upright = matchMedia('(max-aspect-ratio: 1/1)'); let barH = 0, grow = 0, growTo = 0, stageH = 0, finFoot = 0;
const watchBar = () => { if ((window.visualViewport?.scale || 1) < 1.02) growTo = Math.max(0, Math.min(barH, live.offsetHeight - vh)); }; new ResizeObserver(watchBar).observe(live);
let lastW = 0, lastH = 0, maxDpr = Math.min(devicePixelRatio || 1, 2);
function resize(force) {
  const w = document.documentElement.clientWidth, sv = probe.offsetHeight || innerHeight; if (!film) return;
  if (!force && w === lastW && Math.abs(sv - lastH) < 2) return; lastW = w; lastH = sv; vh = sv;
  const full = canvas.clientHeight; barH = Math.max(0, full - vh); watchBar(); if (grow > barH) grow = growTo; root.classList.toggle('tight', upright.matches && vh < 600);
  dpr = Math.min(maxDpr, Math.sqrt(5.4e6 / (w * full))); film.resize(w, full, dpr, vh + grow, upright.matches);
  if (moving) { stage.style.height = (stageH = (S.end + 1) * vh + barH) + 'px'; requestAnimationFrame(measure); } lenis?.resize(); if (!moving) still();
}
function still() { slots(); film.introT = 99; film.y = 0; film.pol = mode(); film.dt = 0; film.frame(0, 0); }

const RANGE = { hero: [-1, .42], m1: S.m1, m2: [S.m2[0] + .04, S.m2[1] - .02], m3: S.m3, c1: S.c1, c2: S.c2, c3: S.c3, day: [S.day[0] - .22, S.dusk[0] + .1], judge: [S.judge[0] + .02, S.judge[1] - .02], total: S.total, p1: [S.split[0] + .2, S.prize[1]], p2: [S.prize[1], S.prize[2]], p3: [S.prize[2], S.prize[3]], p4: [S.prize[3], S.prize[4] - .02], perks: [S.perks[0] + .02, 99] };
const ANCHOR = { top: 0, about: 5.0, format: 6.62, schedule: S.day[0] + .02, judging: 16.35, prizes: 17.45, perks: 22.9 };
const panels = $$('.panel').map(el => ({ el, r: RANGE[el.dataset.p] })), stops = $$('.stop'), ticks = $$('.ticks i'), hackP = $('.hack p'), quads = $$('.quads li'), labels = $$('[data-label]'), burstEl = $('.p-m2 .huge'), nav = $$('nav a'), bar = $('.bar'), spot = $('.spot');
let lastPol = '', lastBg = '', lastStop = -2, lastHack = -9, lastNav = '';
// the parts of the header, each of which changes ink as shapes pass behind it
const heads = [$('.mark'), ...nav, $('.mode'), $('.bar .btn'), $('.burger')].map(el => ({ el, x: 0, y: 0, s: null }));
// upright screens: how much room each panel leaves above its words. Kept as a distance from the bottom, so it holds while the browser bar slides.
function slots() {
  if (!film) return; const st = $('.stops'), hero = $('.p-hero'), foot = $('.p-hero .hero-foot'), top = bar.offsetHeight + 6; st.style.height = ''; finFoot = $('.finale .hero-foot').offsetTop; if (!upright.matches) return;
  film.padX = parseFloat(getComputedStyle(foot.parentElement).paddingLeft); film.slots.hero = { top, foot: hero.offsetHeight - foot.offsetTop + 10 }; if (!moving) return;
  st.style.height = Math.max(...stops.map(s => s.offsetHeight)) + 'px'; const under = el => el.offsetTop + el.offsetHeight + 8, room = (n, el, from = top, gap = 14) => film.slots[n] = { top: from, foot: el.closest('.panel').offsetHeight - el.offsetTop + gap };
  for (const { el } of panels) { const n = el.dataset.p; if (/^(c|p)\d$|^perks$/.test(n)) room(n, el.querySelector('h2,h3')); } room('day', st, under($('.p-day .mid'))); room('judge', $('.quads'), under($('.p-judge .mid')), 8);
}
const measure = () => { slots(); const list = getComputedStyle($('.burger')).display !== 'none'; for (const h of heads) { const r = h.el.getBoundingClientRect(); h.x = r.width && !(list && nav.includes(h.el)) ? r.left + r.width / 2 : 0; h.y = r.top + r.height / 2; } };
const slash = p => p.pink ? 'var(--pink)' : css(p.ink); // the pink stroke in the wordmark turns black on the pink field
const setIf = (el, cls, on) => { if (el.classList.contains(cls) !== on) el.classList.toggle(cls, on); };

function direct(y) { // everything in the document that follows the film
  for (const { el, r } of panels) { const on = y >= r[0] && y < r[1]; setIf(el, 'on', on); setIf(el, 'past', y >= r[1]); }
  setIf(root, 'scrolled', scrollY > vh * .35); setIf(bar, 'solid', film.over > .08 && film.fin < .9);
  if (y > S.m2[0] - .2 && y < S.m2[1] + .2) { const b = seg(y, S.m2[0] + .42, S.m2[1]); burstEl.style.setProperty('--b', (b * b * 1.25).toFixed(4)); burstEl.style.opacity = b > .75 ? 1 - (b - .75) * 4 : ''; }
  if (y > S.day[0] - .4 && y < S.day[1] + .5) {
    const i = stopAt(y), h = hourAt(y), n = Math.max(-1, Math.min(24, h - 11));
    if (i !== lastStop) { stops.forEach((s, j) => { s.classList.toggle('on', j === i); s.classList.toggle('past', j < i); }); lastStop = i; }
    const k = Math.floor(n + .001); if (k !== lastHack) { lastHack = k; ticks.forEach((t, j) => t.classList.toggle('f', j < k)); hackP.textContent = k < 0 ? 'Hacking starts at 11:00 AM' : k >= 24 ? 'All 24 hours done' : k === 0 ? '24 hours to go' : `${24 - k} ${24 - k === 1 ? 'hour' : 'hours'} to go`; }
  }
  if (y > S.judge[0] - .2 && y < S.judge[1] + .2) { const u = seg(y, S.judge[0] - .05, S.judge[1] - .35) * 4.4; quads.forEach((q, i) => setIf(q, 'on', u > i + .3)); }
  for (const l of labels) { const p = film.labels[l.dataset.label]; if (p) { l.style.transform = `translate(${p[0].toFixed(1)}px,${(p[1] - (l.classList.contains('lens') ? 0 : 30)).toFixed(1)}px) translate(-50%,-50%)`; l.style.opacity = p[3]; } else if (l.style.opacity !== '0') l.style.opacity = 0; }
  const F = film.dom, pol = F.ink[0] > .5 ? 'dark' : 'light', bg = css(F.bg), field = css(film.F.bg), key = bg + field + pol;
  if (key !== lastBg) { root.style.setProperty('--bg', bg); root.style.setProperty('--field', field); root.style.setProperty('--ink', css(F.ink)); root.style.setProperty('--slash', slash(F)); lastBg = key; }
  if (pol !== lastPol) root.dataset.pol = lastPol = pol;
  for (const h of heads) { const s = film.skin && h.x ? film.skin(h.x, h.y) : null; if (s !== h.s) { h.s = s; setIf(h.el, 'flip', !!s); if (s) { h.el.style.setProperty('--ink', css(s.ink)); h.el.style.setProperty('--bg', css(s.bg)); h.el.style.setProperty('--slash', slash(s)); } else { h.el.style.removeProperty('--slash'); h.el.style.removeProperty('--ink'); h.el.style.removeProperty('--bg'); } } }
  let cur = ''; const keys = [['format', 6.1, S.dawn[0] + .3], ['schedule', S.dawn[1] - .3, S.dusk[1]], ['prizes', S.pink[0], S.perks[0] - .1], ['perks', S.perks[0] - .1, S.end + .5]]; for (const [k, a, b] of keys) if (y >= a && y < b && film.over < .5) cur = '#' + k;
  if (!cur && scrollY > stage.offsetHeight - vh * .5) for (const id of ['sponsors', 'questions']) { const r = document.getElementById(id).getBoundingClientRect(); if (r.top < vh * .5 && r.bottom > vh * .5) cur = '#' + id; }
  if (cur !== lastNav) { nav.forEach(a => a.getAttribute('href') === cur ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); lastNav = cur; }
}

let prev = 0, slow = 0, frames = 0, sm = null, drawn = false, boot = true, held = true;
function tick(now) {
  requestAnimationFrame(tick); const raw = (now - prev) / 1000; prev = now; const dt = Math.min(.05, Math.max(.001, raw)); lenis?.raf(now); film.dt = dt;
  const target = scrollY / vh; if (sm === null) sm = target; const before = sm; sm = lenis || Math.abs(target - sm) > 3 ? target : sm + (target - sm) * (1 - Math.exp(-dt * 13));
  if (grow !== growTo) { grow += (growTo - grow) * (1 - Math.exp(-dt * 14)); if (Math.abs(growTo - grow) < .4) grow = growTo; pin.style.setProperty('--grow', grow.toFixed(2) + 'px'); }
  const ph = vh + grow; film.fit(ph, upright.matches);
  film.vel += (((sm - before) / dt) - film.vel) * .12; film.y = Math.min(sm, S.end + .001); film.over = Math.max(0, scrollY - (stageH - ph)) / ph;
  const fr = finale.getBoundingClientRect(), f = (ph - fr.top) / ph; film.fin = fr.top < film.gl.h ? f : -1; film.finSlot = [Math.max(fr.top, 0) + bar.offsetHeight + 6, fr.top + finFoot - 18];
  const sr = film.over >= 1.05 && f <= 0 && spot.getBoundingClientRect(); film.spot = sr && sr.width && sr.bottom > 0 && sr.top < vh ? sr : null;
  if (document.hidden) return; film.introT += dt;
  const busyNow = film.over < 1.05 || film.fin > -1 || film.spot; if (busyNow || !drawn) { film.frame(now, dt); drawn = !busyNow; }
  direct(film.y);
  // every panel has to settle into place unseen before transitions are allowed, or they all fade out over the hero at once
  if (boot) { boot = false; void document.body.offsetWidth; requestAnimationFrame(() => root.classList.remove('boot')); }
  if (held && (film.introT > 1.3 || scrollY > 40)) { held = false; root.classList.remove('hold'); }
  // step resolution down on machines that cannot keep up
  if (film.introT > 1 && raw < .2) { frames++; if (raw > .0225) slow++; if (frames >= 50) { if (slow > 32 && dpr > .8) { maxDpr = Math.max(.8, dpr * .8); resize(true); } frames = slow = 0; } }
}

/* ---------- going places ---------- */
const shutter = $$('.shutter i'); let busy = false;
const topOf = id => id in ANCHOR && moving ? ANCHOR[id] * vh : Math.max(0, document.getElementById(id).getBoundingClientRect().top + scrollY - (id === 'finale' ? 0 : 10));
async function travel(id, push = true) {
  if (!document.getElementById(id) || busy) return; const y = topOf(id), jump = () => { lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo({ top: y, behavior: 'instant' }); sm = null; };
  if (push) try { history.replaceState(null, '', '#' + id); } catch { /* sandboxed */ }
  const el = document.getElementById(id), focus = () => { if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true }); };
  if (!moving) { jump(); return focus(); }
  if (Math.abs(y - scrollY) < vh * 1.3) { lenis ? lenis.scrollTo(y, { duration: 1.1, force: true }) : scrollTo({ top: y, behavior: 'smooth' }); return; }
  busy = true; const ease = 'cubic-bezier(.7,0,.2,1)', opt = i => ({ duration: 560, delay: i * 62, easing: ease, fill: 'forwards' });
  await Promise.all(shutter.map((s, i) => s.animate([{ translate: '0 101%' }, { translate: '0 0' }], opt(i)).finished)); jump(); focus();
  await new Promise(r => setTimeout(r, 90)); shutter.forEach((s, i) => s.animate([{ translate: '0 0' }, { translate: '0 -101%' }], opt(4 - i))); setTimeout(() => busy = false, 700);
}
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; e.preventDefault(); closeMenu(); travel(a.getAttribute('href').slice(1) || 'top'); });
const burger = $('.burger'), menu = $('#menu');
function closeMenu() { menu.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); lenis?.start(); }
burger.addEventListener('click', () => { const o = menu.classList.toggle('open'); burger.setAttribute('aria-expanded', o); o ? lenis?.stop() : lenis?.start(); }); addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
document.addEventListener('focusin', e => { const p = moving && e.target.closest?.('.panel'); if (p && !p.classList.contains('on') && e.target !== p) { const r = RANGE[p.dataset.p]; travel(p.id in ANCHOR ? p.id : 'top', false); } });

/* ---------- light and dark ---------- */
const modeBtn = $('.mode'); const label = () => modeBtn.setAttribute('aria-label', `Switch to the ${mode() ? 'dark' : 'light'} version`); label();
function setMode(m) { root.dataset.mode = m; lastBg = ''; if (film) { film.pol = mode(); if (moving) { film.dt = 0; film.frame(0, 0); direct(film.y); } else { root.dataset.pol = m; still(); } } else root.dataset.pol = m; $('meta[name=theme-color]').content = mode() ? '#F2EFE8' : '#050506'; store.set('limitless-mode', m); label(); }
modeBtn.addEventListener('click', () => {
  const next = mode() ? 'dark' : 'light', b = modeBtn.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
  if (!document.startViewTransition || calm) return setMode(next);
  const vt = document.startViewTransition(() => setMode(next)); vt.ready.then(() => { const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)); root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] }, { duration: 900, easing: 'cubic-bezier(.65,0,.15,1)', pseudoElement: '::view-transition-new(root)' }); }).catch(() => {});
});

/* ---------- hands on ---------- */
reg.addEventListener('input', () => setReg(+reg.value)); setReg(1);
if (moving) {
  let px = 0, py = 0; const letters = () => film.y < .5 || film.fin > .4, target = e => !e.target.closest('a,button,input,nav,summary');
  addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return; const vx = e.clientX - px, vy = e.clientY - py; px = e.clientX; py = e.clientY; film.pointer(px, py, letters() ? vx : 0, letters() ? vy : 0);
    if (film.drag < 0) document.body.style.cursor = letters() && target(e) && film.hit(px, py) >= 0 ? 'grab' : '';
    if ($('.p-perks').classList.contains('on') && film.over < .3 && target(e)) { const c = film.cellAt(px, py); if (c) setReg(c); }
  }, { passive: true });
  addEventListener('pointerdown', e => {
    if (!target(e)) return; if ($('.p-perks').classList.contains('on') && film.over < .3) { const c = film.cellAt(e.clientX, e.clientY); if (c) setReg(c); }
    if (!letters()) return; const i = film.hit(e.clientX, e.clientY);
    if (e.pointerType === 'mouse' && i >= 0) { film.hold(i, e.clientX, e.clientY); document.body.style.cursor = 'grabbing'; e.preventDefault(); } else film.pulse(e.clientX, e.clientY);
  });
  const drop = () => { if (film.drag >= 0) { film.drag = -1; document.body.style.cursor = ''; } }; addEventListener('pointerup', drop); addEventListener('pointercancel', drop); addEventListener('blur', drop);
  document.documentElement.addEventListener('pointerleave', () => { film.tx *= .4; film.ty *= .4; });
}

/* ---------- arrivals ---------- */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px', threshold: .08 });
$$('.sec>.big,.sec .mid,.wall li,.qr,.days>div,.faq details,.people>div,.kit li').forEach(el => { el.classList.add('rise'); el.style.setProperty('--i', [...el.parentElement.children].indexOf(el) % 6); io.observe(el); }); $$('.path li,.kit').forEach(el => io.observe(el));

/* ---------- go ---------- */
// section links from the first version of the site still land in the right place
const OLD = { '#tracks': '#format', '#rewards': '#prizes', '#faq': '#questions' }; if (OLD[location.hash]) history.replaceState(null, '', OLD[location.hash]);
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
if (moving) {
  if (fine) lenis = new Lenis({ lerp: .085, wheelMultiplier: 1, smoothWheel: true });
  resize(true); addEventListener('resize', () => resize()); const id = location.hash.slice(1);
  if (id && document.getElementById(id) && id !== 'top') { film.introT = 99; requestAnimationFrame(() => { scrollTo({ top: topOf(id), behavior: 'instant' }); sm = null; }); }
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); location.reload(); });
  document.fonts?.ready.then(measure); Promise.race([document.fonts?.ready, new Promise(r => setTimeout(r, 1500))]).then(() => requestAnimationFrame(t => { measure(); prev = t; tick(t); }));
} else if (film) { resize(true); addEventListener('resize', () => resize()); $$('.stop,.quads li').forEach(e => e.classList.add('on')); }
if (!moving) { const head = () => { const s = scrollY > innerHeight * .35; $('.bar').classList.toggle('solid', s); root.classList.toggle('scrolled', s); }; addEventListener('scroll', head, { passive: true }); head(); }
// Android's address bar takes the colour of the scene
if (moving) { const tint = $('meta[name=theme-color]'); let was = ''; setInterval(() => { if (film.dom && lastBg && was !== (was = css(film.dom.bg))) tint.content = was; }, 300); }
window.__film = film;
