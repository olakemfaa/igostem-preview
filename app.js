import { DAY } from './data.js';
import { PAGES, PROGRAMS, classCards, schoolCards, how, quote, wirePage } from './pages.js';
import { createBrain } from './chat.js';
import { createBooking } from './booking.js';
const $ = id => document.getElementById(id), root = document.documentElement;
const mobile = matchMedia('(max-width: 820px)').matches, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const hot = window.claude?.hot, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const S = { kid: '', age: '' };
let world = null;

/* ---------- the child's name, everywhere ---------- */
const clean = s => [...s.normalize('NFC').replace(/[^\p{L}'’-]/gu, '')].slice(0, 10).join('').replace(/^./u, c => c.toUpperCase());
function words() {
  for (const el of document.querySelectorAll('[data-d]')) el.textContent = S.kid && el.dataset.p ? el.dataset.p.replaceAll('{n}', S.kid) : el.dataset.d;
}

/* ---------- the popsicle-stick bridge: choose a shape, press Go, change it, try again ---------- */
let tries = 0, shape = 'flat', testing = false, touched = false; const says = t => $('bridgeSays').textContent = t;
const RESULT = {
  flat: n => n < 2 ? 'Down it goes. Now change the shape and try again.' : 'Flat falls every time. What would hold it up?',
  arch: () => 'The arch held the truck, but not the bus. So close.',
  tri: n => n < 2 ? 'Triangles hold the truck and the bus. Now see why flat doesn’t.' : 'It holds! Triangles carried the truck and the bus.'
};
function choose(k) { shape = k; for (const b of $('build').querySelectorAll('[data-shape]')) b.setAttribute('aria-pressed', b.dataset.shape === k); world?.bridge(k); }
async function test() {
  if (testing || !world) return; testing = true; $('go').disabled = true; says('Here it comes…'); tries++; const k = shape, r = await world.go(k);
  says(`Try ${tries}. ${RESULT[k](tries)}`); testing = false; $('go').disabled = false; if (r === 'both') world.party();
}
$('build').onclick = e => { const b = e.target.closest('[data-shape]'); if (!b || testing) return; touched = true; choose(b.dataset.shape); says({ flat: 'Flat it is. Press Go.', arch: 'An arch. Press Go.', tri: 'Triangles. Press Go.' }[shape]); };
$('build').onsubmit = e => { e.preventDefault(); touched = true; test(); };

/* ---------- getting around ---------- */
const stops = [...document.querySelectorAll('.stop')];
function goTo(id) { const el = $(id === 'hero' ? 'hello' : id); if (!el) return; const r = el.getBoundingClientRect(), y = r.top + scrollY, inWorld = el.classList.contains('stop') && id !== 'hello'; scrollTo({ top: Math.max(0, id === 'hello' ? 0 : !inWorld ? y - (el.classList.contains('solid') ? 70 : 60) : mobile ? y + innerHeight * .02 : y + (r.height - innerHeight) / 2), behavior: calm ? 'auto' : 'smooth' }); }
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a || a.classList.contains('skip')) return; const id = a.getAttribute('href').slice(1); if (!id) return; e.preventDefault(); if (id === 'book-a-tour') { wantAge = a.dataset.age || ''; if (location.hash !== '#' + id) location.hash = id; route(); } else leave(id); });
// The page is one day. Each chapter holds still at its own hour; between chapters the camera, the light and the clock move together.
let zones = [], sliding = false;
function measure() { const h = innerHeight; zones = stops.map((el, i) => { const t = el.getBoundingClientRect().top + scrollY, H = el.offsetHeight, d = el.dataset; const z = { k: d.stop, t: +d.t, l: +(d.l || d.t), mode: d.mode, where: d.where, from: i ? t + h * (mobile ? .42 : .5) : h / 2, to: i === stops.length - 1 ? 1e7 : t + H - h * (mobile ? .3 : .5) }; if (z.to < z.from) z.from = z.to = (z.from + z.to) / 2; return z; }); }
const clock = m => `${Math.floor(m / 60) % 12 || 12}:${String(Math.floor(m / 5) * 5 % 60).padStart(2, '0')}`;
function scrolled() {
  document.body.classList.toggle('scrolled', scrollY > 200); if (view !== 'home') return livePage(); if (!zones.length) return;
  const c = scrollY + innerHeight / 2; let i = zones.findIndex(z => c <= z.to); if (i < 0) i = zones.length - 1; const z = zones[i], p = zones[i - 1] || z, f = c < z.from && p !== z ? (c - p.to) / (z.from - p.to) : 1, a = f < 1 ? p : z, on = f > .5 ? z : a, t = a.t + (z.t - a.t) * f, light = a.l + (z.l - a.l) * f;
  const solid = [...document.querySelectorAll('main .solid')].find(s => { const r = s.getBoundingClientRect(); return r.top < innerHeight * .5 && r.bottom > innerHeight * .5; });
  $('clock').textContent = clock(t); $('where').textContent = solid ? solid.dataset.where : on.where; if (!sliding) $('time').value = t; $('time').style.setProperty('--at', (t - 420) / 702); $('time').setAttribute('aria-valuetext', `${clock(t)}, ${$('where').textContent}`); now = on.k;
  const full = solid && solid.getBoundingClientRect().top <= 0 && solid.getBoundingClientRect().bottom >= innerHeight;
  document.body.classList.toggle('inday', on !== zones[0] && !solid && document.querySelector('.foot').getBoundingClientRect().top > innerHeight - 40); world?.set({ view: { a: a.k, b: z.k, f: f < 1 ? f : 0 }, mode: on.mode, time: light, table: on === zones[0] || on.mode === 'tour', running: !full });
}
const yFor = t => { const i = Math.max(1, zones.findIndex(z => t <= z.t)), a = zones[i - 1], b = zones[i], f = clamp((t - a.t) / (b.t - a.t), 0, 1); const mid = z => z === zones[0] ? innerHeight / 2 : mobile ? Math.min(z.to, z.from + innerHeight * .1) : z.to > 1e6 ? z.from + 60 : (z.from + z.to) / 2; return mid(a) + (mid(b) - mid(a)) * f - innerHeight / 2; };
$('time').oninput = e => { sliding = true; scrollTo({ top: +e.target.value <= 422 ? 0 : yFor(+e.target.value), behavior: 'instant' }); }; $('time').onchange = () => { sliding = false; };
let now = 'hero'; addEventListener('scroll', scrolled, { passive: true }); new ResizeObserver(() => { if (view === 'home') measure(); scrolled(); }).observe(document.body); addEventListener('resize', () => { if (view === 'home') measure(); scrolled(); });
const at = (list, t) => { let i = 0; while (i + 1 < list.length && list[i + 1][0] <= t) i++; return i; };
const stateOf = (room, t) => now === 'gate' && t < 540 ? 'gate' : DAY[room][at(DAY[room], t)][1];

/* ---------- every page: home, the information pages (#about, #toddlers...) and booking (#book-a-tour) ---------- */
let booking, booked = false, view = 'home', back = 0, wantAge = '';
const TITLE = document.title, viewOf = () => { const h = location.hash.slice(1); return h === 'book-a-tour' ? 'book' : PAGES[h] ? h : 'home'; };
function route() {
  menu(false); const v = viewOf(); if (v === view) return; if (view === 'home') { back = scrollY; world?.set({ running: false }); }
  view = v; booked = v !== 'home'; const page = booked && v !== 'book';
  document.body.classList.toggle('booking', v === 'book'); document.body.classList.toggle('paged', page); document.body.classList.remove('inday');
  $('book').hidden = v !== 'book'; $('page').hidden = !page; $('main').hidden = booked; $('page').innerHTML = page ? PAGES[v].html() : ''; peeked = held = null;
  document.title = v === 'book' ? 'Book a tour, iGo STEM Academy preview' : page ? `${PAGES[v].title}, iGo STEM Academy preview` : TITLE;
  for (const l of document.querySelectorAll('#menu a')) l.toggleAttribute('aria-current', l.hash === '#' + v); $('progBtn').classList.toggle('on', v === 'programs' || !!PROGRAMS[v]);
  if (v === 'book') { booking.open(wantAge); wantAge = ''; }
  if (page) wirePage($('page'), { peek: k => { peeked = k; livePage(); } });
  if (booked) { scrollTo({ top: 0, behavior: 'instant' }); (v === 'book' ? $('bTitle') : $('page').querySelector('h1')).focus({ preventScroll: true }); if (page) { startWorld(); livePage(); } }
  else { startWorld(); measure(); scrollTo({ top: back, behavior: 'instant' }); scrolled(); }
}
addEventListener('hashchange', route); addEventListener('popstate', route);
function leave(id) { if (PAGES[id]) { location.hash = id; return route(); } if (view !== 'home') { back = 0; history.pushState(null, '', '#hello'); route(); } goTo(id); }

/* ---------- information pages: the toy school plays behind every .live section ---------- */
let peeked = null, held = null;
function livePage() {
  if (!view || view === 'home' || view === 'book') return; const H = innerHeight, page = $('page');
  for (const d of page.querySelectorAll('.drift')) { const r = d.getBoundingClientRect(), p = clamp((H - r.top) / (H + r.height), 0, 1), odd = d.previousElementSibling?.classList.contains('drift'), room = d.scrollWidth - innerWidth; d.style.transform = `translateX(${-Math.max(0, room) * (odd ? 1 - p : p) * (calm ? 0 : 1)}px)`; }
  const seen = el => { const r = el.getBoundingClientRect(); return Math.min(H, r.bottom) - Math.max(0, r.top); }, best = [...page.querySelectorAll('.live')].map(el => [seen(el), el]).sort((a, b) => b[0] - a[0])[0];
  if (!best || best[0] < 8) return world?.set({ running: false });
  const el = best[1], d = el.dataset; let k = d.stop, t = +d.t, mode = d.mode, l = +(d.l || d.t);
  if (d.sched) {
    const card = el.querySelector('.card'), bs = [...el.querySelectorAll('.day button')], line = mobile ? H * .6 : H * .52;
    if (mobile) { const cut = Math.max(0, H * .47 - card.getBoundingClientRect().top); card.style.clipPath = cut ? `inset(${cut}px 0 0 0 round 20px)` : ''; }
    if (held && Math.abs(scrollY - held.y) > 90) held = null;
    const b = held?.b || bs.filter(x => x.getBoundingClientRect().top <= line).pop() || bs[0]; for (const x of bs) x.setAttribute('aria-pressed', x === b);
    const st = b.dataset.s, m = +b.dataset.m; t = l = m === 1140 ? 1130 : m + (st === 'rest' ? 45 : 8); k = st === 'gate' ? 'gate' : st === 'out' ? 'school' : d.sched; if (m === 420) l = 515;
  }
  if (peeked) { k = peeked; mode = k === 'school' ? 'school' : k === 'camp' ? 'tour' : 'room'; }
  now = k; world?.set({ view: { a: k, b: k, f: 0 }, mode, time: l, table: mode === 'tour', running: true });
}
$('page').addEventListener('click', e => {
  const row = e.target.closest('.day button'), cls = e.target.closest('[data-class]'), jump = e.target.closest('[data-jump]');
  if (row) { held = { b: row, y: scrollY }; livePage(); }
  if (cls) { const y = scrollY; $('page').innerHTML = PAGES.schedule.html(cls.dataset.class); held = null; wirePage($('page'), { peek() {} }); scrollTo({ top: Math.min(y, 200), behavior: 'instant' }); $('page').querySelector(`[data-class="${cls.dataset.class}"]`).focus({ preventScroll: true }); livePage(); }
  if (jump) scrollTo({ top: $(jump.dataset.jump).getBoundingClientRect().top + scrollY - document.querySelector('.top').offsetHeight + 1, behavior: calm ? 'auto' : 'smooth' });
});
// a photo that fails to load is tried again, and never shows as a broken box
document.addEventListener('error', e => { const i = e.target; if (i.tagName !== 'IMG') return; const n = +(i.dataset.try || 0) + 1; i.dataset.try = n; i.style.visibility = 'hidden'; if (n < 4 && !i.src.startsWith('data:')) setTimeout(() => { i.onload = () => i.style.visibility = ''; i.src = i.src.split('?')[0] + '?r=' + n; }, 700 * n); }, true);

/* ---------- the menu ---------- */
function drop(on) { $('progBtn').setAttribute('aria-expanded', on); }
function menu(on) { if (on) root.style.setProperty('--menu-top', document.querySelector('.top').getBoundingClientRect().bottom + 'px'); document.body.classList.toggle('menu', on); $('menuBtn').setAttribute('aria-expanded', on); $('menuBtn').textContent = on ? 'Close' : 'Menu'; drop(false); }
$('menuBtn').onclick = () => menu(!document.body.classList.contains('menu')); $('progBtn').onclick = () => drop($('progBtn').getAttribute('aria-expanded') !== 'true');
document.addEventListener('click', e => { if (!e.target.closest('.drop')) drop(false); });
document.addEventListener('keydown', e => { if (e.key !== 'Escape') return; if ($('progBtn').getAttribute('aria-expanded') === 'true') { drop(false); $('progBtn').focus(); } else if (document.body.classList.contains('menu')) { menu(false); $('menuBtn').focus(); } });
$('classList').innerHTML = classCards(); $('homeQuotes').innerHTML = [1, 2, 3].map(quote).join(''); $('howBox').innerHTML = how(); $('homeSchools').innerHTML = schoolCards(); $('bQuotes').innerHTML = quote(0) + quote(1);

/* ---------- chat ---------- */
const brain = createBrain(() => S.kid), log = $('log'); let busy = false;
const line = (t, me) => { const p = document.createElement('p'); if (me) p.className = 'me'; p.textContent = t; log.append(p); log.scrollTop = log.scrollHeight; return p; };
const chips = list => { $('chips').replaceChildren(...list.map(c => { const b = document.createElement('button'); b.type = 'button'; b.textContent = c; b.onclick = () => say(c); return b; })); log.scrollTop = log.scrollHeight; };
const wait = ms => new Promise(r => setTimeout(r, calm ? 0 : ms));
async function say(t) { if (busy || !t.trim()) return; busy = true; line(t, true); chips([]); const r = brain.reply(t); for (const s of r.say) { const d = line('•••'); d.classList.add('dots'); await wait(420 + Math.min(500, s.length * 3)); d.remove(); line(s); } busy = false; chips(r.chips); if (r.done && !booked) world?.party(); if (r.jump) { if (mobile) openChat(false); leave(r.jump); } if (!mobile && !$('chat').hidden) $('q').focus({ preventScroll: true }); }
function openChat(on) { $('chat').hidden = !on; $('chatBtn').hidden = on; $('chatBtn').setAttribute('aria-expanded', on); if (on) { if (!log.children.length) { line(S.kid ? `Hi! What would you like to know before ${S.kid} visits?` : 'Hi! What would you like to know about iGo STEM Academy?'); chips(['Where are the schools?', 'How much is it?', 'My child is 2', 'Book a tour']); } if (!mobile) $('q').focus({ preventScroll: true }); else $('chatClose').focus(); } else $('chatBtn').focus({ preventScroll: true }); }
$('chatBtn').onclick = () => openChat(true); $('chatClose').onclick = () => openChat(false); $('chat').onkeydown = e => { if (e.key === 'Escape') openChat(false); };
$('ask').onsubmit = e => { e.preventDefault(); if (busy) return; const t = $('q').value; $('q').value = ''; say(t); };

/* ---------- start ---------- */
const FIELDS = ['bKid', 'bName', 'bPhone', 'bMail'];
hot?.snapshot?.(() => ({ v: 4, s: S, f: FIELDS.map(i => $(i).value), y: scrollY }));
async function boot(d) {
  if (d?.v === 4) { Object.assign(S, d.s); FIELDS.forEach((k, i) => $(k).value = d.f?.[i] ?? ''); }
  booking = createBooking({ S, clean, onName: words }); words(); measure(); route();
  if (view !== 'book') await startWorld(); document.body.dataset.ready = '1';
}
// fetch the other pages' photos quietly, so they are ready before anyone clicks
const warm = () => setTimeout(() => { if (window.IMG || navigator.connection?.saveData) return; for (const n of ['infant', 'toddler', 'preschool', 'kinder', 'school', 'camp'].flatMap(k => [k + '-2', k + '-3']).concat('bridge-2', 'room-a', 'words', 'present')) new Image().src = `img/${n}.jpg`; }, 3000);
let started; const startWorld = () => started ||= makeWorld();
async function makeWorld() {
  try {
    await Promise.race([document.fonts.load('700 80px Grandstander'), new Promise(r => setTimeout(r, 2500))]);
    const { createWorld } = await import('./world.js');
    world = window.__world = await createWorld($('world'), { mobile, calm, onTap: o => { if (o.say) $('speech').textContent = o.say; if (o.go && now === 'hero') { touched = true; test(); } } });
    world.set({ stateOf }); world.onframe = () => { const b = world.bubble(), el = $('speech'); el.hidden = !b; if (b) el.style.transform = `translate(${clamp(b.x, 120, innerWidth - 120)}px, ${Math.max(90, b.y)}px) translate(-50%, -115%)`; };
    words(); measure(); scrolled(); warm(); setTimeout(() => { if (view === 'home' && now === 'hero' && scrollY < 100 && !touched && !calm) test(); }, 1800);
  } catch (e) { console.error('3D is off:', e); document.body.classList.add('nogl'); }
}
hot?.ready ? hot.ready(boot) : boot(hot?.data);
