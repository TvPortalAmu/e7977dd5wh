/* Amu TV revamp mock, second design. Plain scripts, no build step. Nothing typed here is sent anywhere.
   The only outside addresses it calls are Amu's own live stream and, when an episode is opened, YouTube. */
(() => {
'use strict';
const S = window.AMU_STORIES, MAP = window.AMU_MAP, C = window.AMU, PL = window.AMU_PLACES;
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const esc = v => String(v ?? '').replace(/([a-z])-([a-z]) (?=[A-Z])/g, '$1-\u2060$2 ').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
const byId = id => S.find(s => s.id === id), prov = id => MAP.provinces.find(p => p.id === id);

/* ---- choices, kept in this browser only ---- */
const KEY = 'amu-revamp-v2';
const fresh = () => ({ lang:'en', light:false, night:false, theme:'all', follow:[], places:[], track:{}, desk:[], votes:{} });
let st = fresh(); try { st = Object.assign(st, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ ...st, lang:ui.back || st.lang })); } catch (e) {} };
let T, X, R3 = null, ui = { dub:null, big:0, timers:[], day:[], di:0, layer:'news', view:'3d', since:0, ti:null, sel:null };
const n = v => C.num(v, st.lang), L = o => o[st.lang] ?? o.en, rtl = () => T.dir === 'rtl', LI = () => ({ en:0, fa:1, ps:2 }[st.lang]);
const sep = () => st.lang === 'en' ? ', ' : '، ', pct = v => n(v) + (st.lang === 'en' ? '%' : '٪');
const pname = p => { p = typeof p === 'string' ? prov(p) : p; return st.lang === 'fa' ? p.fa : st.lang === 'ps' ? C.psNames[p.id] : p.en; };
const dec = (v, k = 1) => n(Number(v).toFixed(k).replace(/\.0$/, '')).replace('.', st.lang === 'en' ? '.' : '٫');
const mins = s => Math.max(1, Math.round(s.b.join(' ').split(/\s+/).length / 210));
const img = (src, alt = '', extra = '') => st.light ? '' : `<img src="${esc(src || '../assets/relief-night.webp')}" alt="${esc(alt)}" ${src ? '' : 'class="norelief"'} ${extra}>`;
const pic = id => `../assets/img/${id}.webp`;
const every = (f, ms) => { ui.timers.push(setInterval(f, ms)); };
const still = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const js = src => js[src] || (js[src] = new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { delete js[src]; no(new Error(src)); }; document.head.append(s); }));
let toastT; const toast = m => { const e = $('#toast'); e.textContent = m; e.className = 'toast'; clearTimeout(toastT); toastT = setTimeout(() => { e.textContent = ''; e.className = ''; }, 5200); };

/* ---- Kabul time and the Afghan calendar ---- */
const MON = { en:['Hamal','Sawr','Jawza','Saratan','Asad','Sonbola','Mizan','Aqrab','Qaws','Jadi','Dalw','Hut'], fa:['حمل','ثور','جوزا','سرطان','اسد','سنبله','میزان','عقرب','قوس','جدی','دلو','حوت'], ps:['وری','غویی','غبرګولی','چنګاښ','زمری','وږی','تله','لړم','لیندۍ','مرغومی','سلواغه','کب'] };
const pf = new Intl.DateTimeFormat('en-u-ca-persian-nu-latn', { timeZone:'Asia/Kabul', year:'numeric', month:'numeric', day:'numeric' });
const afghan = d => { const p = Object.fromEntries(pf.formatToParts(d).map(x => [x.type, x.value])); return { d:+p.day, m:MON[st.lang][+p.month - 1], y:parseInt(p.year || p.relatedYear) }; };
const adate = (d, y) => { const a = afghan(d); return n(a.d) + ' ' + a.m + (y ? ' ' + n(String(a.y)) : ''); };
const GM = { fa:['جنوری','فبروری','مارچ','اپریل','می','جون','جولای','اگست','سپتامبر','اکتوبر','نوامبر','دسامبر'], ps:['جنوري','فبروري','مارچ','اپرېل','مۍ','جون','جولای','اګست','سپټمبر','اکتوبر','نومبر','ډسمبر'] };
const WD = { fa:['یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه','شنبه'], ps:['یکشنبه','دوشنبه','سې‌شنبه','چهارشنبه','پنجشنبه','جمعه','شنبه'] };
const gdate = (d, o = { day:'numeric', month:'long' }) => { if (st.lang === 'en') return new Date(d).toLocaleDateString('en-GB', { timeZone:'Asia/Kabul', ...o }); const k = new Date(+new Date(d) + 4.5 * 36e5); return [o.day && n(k.getUTCDate()), o.month && GM[st.lang][k.getUTCMonth()], o.year && n(String(k.getUTCFullYear()))].filter(Boolean).join(' '); };
const date = d => st.lang === 'en' ? gdate(d) : adate(new Date(d));
const clock = d => n(new Date(d).toLocaleTimeString('en-GB', { timeZone:'Asia/Kabul', hour:'2-digit', minute:'2-digit' }));
const kabul = () => { const d = new Date(Date.now() + 4.5 * 36e5); return d.getUTCHours() + d.getUTCMinutes() / 60; }, dayH = h => h < 6 ? h + 24 : h, hhmm = h => { const m = Math.round(h * 60) % 1440; return n(String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0')); };
const kdate = d => new Date(+new Date(d) + 4.5 * 36e5).toISOString().slice(0, 10);

/* a story belongs to a province when it leads with it or keeps returning to it, not on one passing mention */
const ALT = { daykundi:['Daikundi'], bamyan:['Bamiyan'], uruzgan:['Urozgan','اروزگان'], 'sar-e-pul':['Sar-e-Pul','Sar-e Pol'] }, spell = id => [prov(id).en, prov(id).fa, C.psNames[id], ...(ALT[id] || [])];
const named = (s, a) => { const m = new RegExp('(?<!\\p{L})' + a + '(?!\\p{L})', 'u').exec(s); return m ? m.index : -1; };
S.forEach(s => { s.pm = s.p; s.p = s.p.filter(id => { const names = spell(id), top = [s.t, ...s.b.slice(0, 4)].join(' '), all = s.b.join(' '); return names.some(a => top.includes(a) || all.split(a).length > 2); }); s.ts = +new Date(s.d); });
const ASOF = Math.max(...S.map(s => s.ts));

/* ---- shared pieces ---- */
const mark = (cls = '') => `<img class="${cls}" src="../assets/amu-mark-white.svg" alt="Amu TV" width="468" height="328">`;
function header() {
  const go = [['stories',T.news],['live',T.live],['again',T.again],['files',T.files],['data',T.data],['people',T.people]];
  return `<a class="skip" href="#main" data-go="main">${esc(T.skip)}</a><header class="top"><div class="wrap">
  <a class="logo" href="#home">${mark()}</a>
  <nav class="nav" id="nav">${go.map(g => `<a href="#home" data-go="${g[0]}">${esc(g[1])}</a>`).join('')}<a href="#map">${esc(T.map)}</a><a href="#entertainment">${esc(T.ent)}</a></nav>
  <button class="leave" data-act="leave" title="${esc(T.leaveT)}">${esc(T.leave)}</button>
  <p class="today"><b>${esc(adate(new Date()))}</b><span data-clock></span></p>
  <div class="langs"><button lang="en" data-lang="en" aria-pressed="${st.lang === 'en'}">English</button><button lang="fa" data-lang="fa" aria-pressed="${st.lang === 'fa'}">دری</button><button lang="ps" data-lang="ps" aria-pressed="${st.lang === 'ps'}">پښتو</button></div>
  <button class="golive" data-act="golive" aria-label="${esc(T.watch)}"><span class="wd">${esc(T.watch)}</span><span class="nr" aria-hidden="true">${esc(st.lang === 'en' ? T.live : T.onair)}</span></button>
  <button class="menu-b" data-act="menu" aria-expanded="false" aria-controls="nav">${esc(T.menu)}</button></div></header>`;
}
function footer() {
  return `<footer><div class="wrap"><div class="fgrid">
  <section><h2>${esc(T.pocketT)}</h2><p>${esc(T.pocketS)}</p><div class="row"><button class="btn" data-act="pocket">${esc(T.pocketB)}</button><button class="tx" data-act="mirrors">${esc(T.mirB)}</button></div><p class="fine2">${esc(T.leaveT)}</p></section>
  <section><h2>${esc(T.plus)}</h2><p>${esc(T.plusS)}</p></section></div>
  <div class="fend"><span>${esc(T.poc)}</span><span class="row"><button data-act="real">${esc(T.about)}</button><a href="#big">${esc(T.big)}</a><button data-act="light">${esc(st.light ? T.full : T.light)}</button><button data-act="night">${esc(st.night ? T.day : T.night)}</button><button data-act="leave">${esc(T.leave)}</button><button data-act="reset">${esc(X.reset)}</button></span></div></div></footer>`;
}
const placeLinks = (ids, k = 3) => ids.slice(0, k).map(id => `<a href="#place-${id}">${esc(pname(id))}</a>`).join(sep());
const size = t => t.length > 76 ? 'long' : t.length > 50 ? 'mid' : '';
const line = (s, o = {}) => `<article class="st${o.c ? ' ' + o.c : ''}">${o.p && s.img ? `<a class="ph" href="#story-${s.id}" tabindex="-1" aria-hidden="true">${img(s.img, '', 'loading="lazy"')}</a>` : ''}<h3><a href="#story-${s.id}">${esc(s.t)}</a></h3>${o.d ? `<p class="deck">${esc(cut(s.b[0], 210))}</p>` : ''}<p class="meta"><time datetime="${s.d}">${esc(kdate(s.d) === kdate(ASOF) ? clock(s.d) : date(s.d))}</time>${s.p.length ? sep() + placeLinks(s.p, 2) : ''}<button data-brief="${s.id}">${esc(T.short)}</button></p></article>`;
const follow = (id, label) => { const on = st.follow.includes(id); return `<button class="btn quiet" data-follow="${id}" data-label="${esc(label)}" aria-pressed="${on}">${esc(on ? T.following : label)}</button>`; };

/* ---- the river: the real course of the Panj and the Amu, mountains on the right ---- */
const RIVER = 'M1000 710L980 714L942 740L928 736L916 701L927 631L906 631L910 608L904 596L879 583L861 594L847 617L833 630L836 653L832 661L822 664L806 658L784 663L778 677L779 694L769 703L744 683L709 700L700 711L687 717L671 707L662 692L649 689L636 694L627 692L619 683L602 679L578 682L553 676L501 649L487 629L428 585L403 543L390 530L342 499L341 490L312 459L303 442L298 416L279 384L266 348L249 335L223 330L172 283L169 274L143 247L119 237L90 215L90 205L83 195L79 181L76 149L71 134L57 103L45 100L39 94L35 71L22 51';
/* flattened to a band, turned so the reading side is always the source */
const riverPath = (() => { const p = RIVER.slice(1).split('L').map(a => a.split(' ').map(Number)), x0 = 22, x1 = 1000; return p.map(([x, y]) => [1000 - (x - x0) / (x1 - x0) * 1000, 92 - (y - 51) / 689 * 76]); })();
const riverD = flip => 'M' + riverPath.map(([x, y]) => (flip ? 1000 - x : x).toFixed(1) + ' ' + y.toFixed(1)).join('L');
const riverLen = (() => { let a = 0; return riverPath.map((p, i) => i ? (a += Math.hypot((p[0] - riverPath[i-1][0]) * 1.3, (p[1] - riverPath[i-1][1]) * .5)) : 0); })();
const riverAt = f => { const t = f * riverLen[riverLen.length - 1]; let i = 1; while (i < riverLen.length - 1 && riverLen[i] < t) i++; const k = (t - riverLen[i-1]) / (riverLen[i] - riverLen[i-1] || 1), a = riverPath[i-1], b = riverPath[i]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
const riverSvg = (cls, extra = '') => `<svg class="${cls}" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><path class="bed" d="${riverD(rtl())}"/><path class="run" pathLength="1" d="${riverD(rtl())}"/>${extra}</svg>`;

/* ---- opening screen: the country, the last stories, and the river of time ---- */
function dayStories() { const a = S.filter(s => s.lang === st.lang).sort((x, y) => x.ts - y.ts), cutoff = ASOF - 46 * 36e5, w = a.filter(s => s.ts > cutoff); return (w.length < 7 ? a.slice(-9) : w.slice(-14)); }
function hero() {
  ui.day = dayStories(); ui.di = Math.max(0, ui.day.findIndex(s => s.id === C.lead[st.lang])); const a = ui.day[0].ts - 36e5, b = ASOF + 36e5, f = t => (t - a) / (b - a), days = []; for (let d = Math.ceil((a + 4.5 * 36e5) / 864e5) * 864e5 - 4.5 * 36e5; d < b; d += 864e5) days.push(d);
  const at = t => put(f(t)), put = g => { const [x, y] = riverAt(g); return `inset-inline-start:${(x / 10).toFixed(2)}%;top:${y.toFixed(1)}%`; };
  /* points keep their order and their time as far as a fingertip allows */
  const gap = Math.min(25 / Math.max(300, Math.min(1480, innerWidth) - 40), .92 / ui.day.length) * 1000, fs = ui.day.map(s => f(s.ts)), rx = g => riverAt(g)[0], l = fs.length - 1; for (let i = 1; i <= l; i++) { fs[i] = Math.max(fs[i], fs[i - 1]); while (fs[i] < .995 && rx(fs[i]) - rx(fs[i - 1]) < gap) fs[i] += .001; } fs[l] = Math.min(fs[l], .995); for (let i = l - 1; i >= 0; i--) { fs[i] = Math.min(fs[i], fs[i + 1]); while (fs[i] > .004 && rx(fs[i + 1]) - rx(fs[i]) < gap) fs[i] -= .001; }
  return `<section class="now" id="now"><div class="stage3" id="mapslot" data-mode="hero">${st.light ? '' : `<img class="flat" src="../assets/relief-night.webp" alt="">`}<div class="marks" id="marks"></div><figure class="pin" id="pin"></figure></div>
  <div class="wrap nowin"><div class="lead" id="lead"></div></div>
  <div class="stream"><div class="wrap"><div class="shead"><h2>${esc(T.river)}</h2><div class="row"><button class="tx" data-act="dprev">${esc(T.prevS)}</button><button class="tx" data-act="dnext">${esc(T.nextS)}</button><button class="btn small" data-act="playday" id="playday">${esc(T.playDay)}</button><span class="have">${esc(T.have)}</span>${[[30,T.t30],[120,T.t2],[600,T.t10]].map(b => `<button class="tx" data-time="${b[0]}">${esc(b[1])}</button>`).join('')}</div></div>
  <div class="river" id="river">${riverSvg('rv')}${days.map(d => `<span class="dayt" style="${at(d)}">${esc(adate(new Date(d + 6 * 36e5)))}</span>`).join('')}<ol>${ui.day.map((s, i) => `<li style="${put(fs[i])}"><button data-day="${i}" aria-label="${esc(clock(s.d) + '. ' + s.t)}"><span>${esc(clock(s.d))}</span></button></li>`).join('')}</ol></div><p class="help">${esc(T.riverHelp)}</p></div></div></section>`;
}
function showDay(i, o = {}) {
  const s = ui.day[i]; if (!s || !$('#lead')) return; ui.di = i; const deck = s.id === C.lead[st.lang] ? L(C.leadDeck) : cut(s.b[0], 190);
  const box0 = $('#lead'), had = box0.contains(document.activeElement); if (box0.dataset.s !== s.id) { stopListen(); box0.dataset.s = s.id; box0.innerHTML = `<p class="when"><time datetime="${s.d}">${esc(date(s.d) + sep() + clock(s.d))}</time> ${s.p.length ? placeLinks(s.p, 4) : esc(T.whole)}</p><h1 class="${size(s.t)}"><a href="#story-${s.id}">${esc(s.t)}</a></h1><p class="deck">${esc(deck)}</p><div class="acts"><a class="btn" href="#story-${s.id}">${esc(T.read)}</a><button class="tx" data-listen="${s.id}">${esc(T.listen)}</button><button class="tx" data-brief="${s.id}">${esc(T.short)}</button><button class="tx" data-ask="${esc(s.t)}">${esc(T.askThis)}</button></div>`; if (had) { const e = $('h1', box0); e.tabIndex = -1; e.focus({ preventScroll:true }); } }
  $$('[data-day]').forEach((b, k) => { b.classList.toggle('on', k === i); b.classList.toggle('past', k < i); b.setAttribute('aria-current', k === i); });
  const pin = $('#pin'); pin.innerHTML = s.img ? img(s.img, '') : ''; pin.classList.toggle('none', !s.img || st.light); pin.dataset.p = s.p[0] || '';
  if (R3 && $('#mapslot[data-mode=hero]')) { R3.paint(id => s.p.includes(id) ? (id === s.p[0] ? '#1FA8DA' : '#17779B') : null, { alpha:.8, sel:s.p }); R3.raise(s.p.slice(0, 1), .045); const c = heroCam(s.p); o.jump ? R3.view(c) : R3.flyTo(c, o.ms || 1500); }
  place3();
}
function heroCam(ps) { const w = innerWidth, wide = w > 1000, side = (rtl() ? -1 : 1) * (wide ? .36 : 0); if (!ps.length) return { x:MAP.w / 2, y:MAP.h / 2, d:wide ? 4.5 : R3.frame(1000, 763) * 1.02, pitch:50, yaw:0, ox:side, oy:wide ? .04 : .02 }; const q = ps.slice(0, 5).map(prov), p = q[0], mx = q.reduce((a, v) => a + v.x, 0) / q.length, my = q.reduce((a, v) => a + v.y, 0) / q.length; return { x:(p.x * 2 + mx) / 3, y:(p.y * 2 + my) / 3, d:wide ? 2.55 : 3.3, pitch:44, yaw:rtl() ? 9 : -9, ox:side, oy:wide ? -.22 : -.34 }; }
/* labels, the photograph and other page elements follow points on the 3D model */
function place3() {
  const slot = $('#mapslot'); if (!R3 || !slot || !R3.M) return; const pin = $('#pin'), W = R3.M.w, H = R3.M.h;
  if (pin) { const id = pin.dataset.p, p = id && prov(id), q = p && R3.project(p.x, p.y); if (q) { pin.style.left = Math.max(pin.offsetWidth / 2 + 8, Math.min(W - pin.offsetWidth / 2 - 8, q[0])) + 'px'; pin.style.top = q[1] + 'px'; pin.classList.add('tied'); } else { pin.style.left = pin.style.top = ''; pin.classList.remove('tied'); } }
  const m = $('#marks'); if (!m) return; const taken = pin && pin.classList.contains('tied') && !pin.classList.contains('none') ? [[+pin.style.left.slice(0, -2) - pin.offsetWidth / 2, +pin.style.top.slice(0, -2) - pin.offsetHeight - 40, pin.offsetWidth, pin.offsetHeight + 30]] : [];
  $$('.lb', m).sort((a, b) => (b.dataset.k || 0) - (a.dataset.k || 0)).forEach(e => { const p = prov(e.dataset.p), q = R3.project(p.x, p.y); let ok = q && q[0] > 20 && q[0] < W - 20 && q[1] > 12 && q[1] < H - 12; if (ok) { const w = e.w || (e.w = e.offsetWidth + 8), h = e.h || (e.h = e.offsetHeight + 2), r = [q[0] - w / 2, q[1] - h / 2, w, h]; ok = !taken.some(t => r[0] < t[0] + t[2] && r[0] + r[2] > t[0] && r[1] < t[1] + t[3] && r[1] + r[3] > t[1]); if (ok) { taken.push(r); e.style.transform = `translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px) translate(-50%,-50%)`; } } e.classList.toggle('hid', !ok); });
}
async function mount3() {
  const slot = $('#mapslot'); if (!slot || st.light) return; const r = R3 || (R3 = await window.AmuRelief()); if (!r) { document.body.classList.add('no3d'); if (slot.dataset.mode === 'atlas') { if (ui.view === '3d' || ui.view === 'flat') ui.view = 'tiles'; $$('.views button[data-view]').forEach(b => press(b, b.dataset.view === ui.view)); atlasPaint(); } return; } if (!slot.isConnected) return; if (!r.hooked) { r.on.push(place3); r.hooked = 1; new ResizeObserver(() => { r.draw(); $$('.lb').forEach(e => { e.w = 0; }); }).observe(r.c); drag3(r); }
  slot.classList.add('has3'); slot.prepend(r.c); r.fly = null; r.dim = 1; r.liftTo.fill(0); r.lift.fill(0); const m = slot.dataset.mode;
  if (m === 'hero') { r.view({ ...heroCam([]), pitch:62 }); showDay(ui.di, { ms:1900 }); } else if (m === 'atlas') { r.view(atlasCam()); atlasPaint(); } else { const p = prov(slot.dataset.p); r.view({ x:MAP.w / 2, y:MAP.h / 2, d:R3.frame(1000, 763), pitch:58, yaw:0, ox:0, oy:0 }); r.paint(id => id === p.id ? '#1FA8DA' : null, { alpha:.75, sel:p.id }); r.raise(p.id, .05); r.flyTo(placeCam(p), 1700); }
}
function drag3(r) {
  let d = null; const c = r.c; c.addEventListener('pointerdown', e => { d = { x:e.clientX, y:e.clientY, yaw:r.cam.yaw, pitch:r.cam.pitch, go:0 }; });
  addEventListener('pointermove', e => { if (!d) { if (e.target === c && $('#mapslot[data-mode=atlas]')) { const b = c.getBoundingClientRect(), id = r.pick(e.clientX - b.left, e.clientY - b.top); c.style.cursor = id ? 'pointer' : 'grab'; atlasHover(id); } return; } const dx = e.clientX - d.x, dy = e.clientY - d.y; if (!d.go && Math.hypot(dx, dy) < 6) return; if (!d.go) { d.go = 1; try { c.setPointerCapture(e.pointerId); } catch (x) {} } if (r.cam.pitch > 86 && ui.view === 'flat') return; r.view({ yaw:Math.max(-60, Math.min(60, d.yaw - dx * .16)), pitch:e.pointerType === 'touch' ? d.pitch : Math.max(22, Math.min(84, d.pitch + dy * .16)) }); });
  addEventListener('pointerup', e => { if (d && !d.go && e.target === c) { const b = c.getBoundingClientRect(), id = r.pick(e.clientX - b.left, e.clientY - b.top), m = $('#mapslot')?.dataset.mode; if (m === 'atlas') atlasPick(id); else if (id) location.hash = '#place-' + id; } d = null; }); addEventListener('pointercancel', () => { d = null; });
}
let dayT = null; function stopDay() { clearTimeout(dayT); dayT = null; const b = $('#playday'); if (b) { b.textContent = T.playDay; b.classList.remove('on'); } }
function playDay() { if (dayT) return stopDay(); const b = $('#playday'); b.textContent = T.stopDay; b.classList.add('on'); let i = 0; const step = () => { if (!$('#lead') || i >= ui.day.length) return stopDay(); showDay(i++, { ms:2200 }); dayT = setTimeout(step, 6500); }; step(); }

/* ---- home ---- */
const EPIS = () => { const a = C.shows, main = st.lang === 'ps' ? 'n8' : 'n6', v = a[main].v[0], rest = st.lang === 'ps' ? [['dareez',0],['n6',0],['dareez',1],['n8',1],['doc',1],['debate',1]] : [['n8',0],['dareez',0],['n6',1],['sarkhat',0],['doc',0],['talks',0],['debate',1],['tabasum',0]]; return { main:[main, v], rest:rest.map(([k, i]) => [k, a[k].v[i]]) }; };
const epTitle = (k, v) => k === 'n6' || k === 'n8' ? (st.lang === 'en' ? gdate(v[1]) : adate(new Date(v[1] + 'T12:00Z'))) : st.lang === 'en' ? C.epEn[v[0]] || v[2] : v[2].split('|')[0].replace(/^(سرخط|تبسم|جهان امروز|مناظره آمو|مستند|دریځ|برنامه [^\s]+)\s*[-:–]?\s*/, '').replace(/\s*(Dareez|DarIz|Darez).*$/i, '');
const ep = ([k, v], cls = '') => `<button class="ep ${cls}" data-yt="${v[0]}" data-title="${esc(L(C.showNames[k]) + ': ' + epTitle(k, v))}">${img(`../assets/yt/${v[0]}.webp`, '', 'loading="lazy"')}<span><b>${esc(L(C.showNames[k]))}</b><span class="et">${esc(epTitle(k, v))}</span><small>${esc(date(v[1] + 'T12:00Z'))}${C.shows[k].n > 4 ? sep() + esc(T.eps(C.shows[k].n)) : ''}</small></span></button>`;
function home() {
  const E = EPIS(); return header() + hero() + `
  <section class="askband"><div class="wrap"><form data-form="ask"><label for="q">${esc(T.askBand)}</label><div class="askline"><input id="q" name="q" autocomplete="off" placeholder="${esc(T.askPh)}"><button class="btn">${esc(T.askBtn)}</button></div><p>${esc(T.askNote)}</p></form></div></section>
  <section class="live" id="live"><div class="wrap liveg"><div class="slot" id="slot"></div><div class="lside"><h2>${esc(T.liveT)}</h2><p>${esc(T.liveS)}</p><p class="fine">${esc(T.outside_)}</p>
    <h3>${esc(T.tonight)}</h3><dl class="fixed"><dt>${n('18:00')}</dt><dd>${esc(L(C.showNames.n6))}</dd><dt>${n('20:00')}</dt><dd>${esc(L(C.showNames.n8))}</dd></dl><p class="fine">${esc(T.tonightS)}</p>
    <details><summary>${esc(T.dubT)}</summary><p class="fine">${esc(T.dub)}</p><div class="dubs">${C.langs.map(l => `<button lang="${l[0]}" data-dub="${l[0]}" aria-pressed="${ui.dub === l[0]}">${l[1]}</button>`).join('')}<button data-dub="">${esc(T.dubOff)}</button></div></details></div></div></section>
  <main class="wrap" id="main">
  <section id="stories"><div class="sh2"><h2>${esc(T.stories)}</h2><p class="sub">${esc(T.storiesSub)}</p></div><div id="feed"></div></section>
  <section id="again"><div class="sh2"><h2>${esc(T.again)}</h2><p class="sub">${esc(T.againS)}</p><p class="fine">${esc(T.outside_)}</p></div><div class="again">${ep(E.main, 'first')}<div class="eps">${E.rest.map(e => ep(e)).join('')}</div></div></section>
  <section id="maps"><div class="sh2"><h2>${esc(T.mapsT)}</h2><p class="sub">${esc(T.mapsS)}</p></div><div class="trio">${['work', 'hunger', 'news'].map(k => `<a href="#map-${k}" class="mini"><h3>${esc(L(C.layers[k].q))}</h3>${miniMap(k)}${legend(k)}</a>`).join('')}</div>
    <div class="mine"><div><h3>${esc(T.yours)}</h3><div id="mine">${myPlaces()}</div></div><div><label for="pvs">${esc(T.pickYours)}</label><select id="pvs"><option value="">${esc(T.choose)}</option>${provOpts()}</select><a class="btn" href="#map">${esc(T.openMap)}</a></div></div></section>
  <section id="files"><div class="sh2"><h2>${esc(T.filesT)}</h2><p class="sub">${esc(T.filesS)}</p></div>${C.files.map(f => `<article class="file"><h3>${esc(L(f.t))}</h3><ul>${f.s[st.lang].map(byId).filter(Boolean).map(s => `<li><a href="#story-${s.id}">${esc(s.t)}</a> <time>${esc(date(s.d))}</time></li>`).join('')}</ul>${follow(f.id, T.follow)}</article>`).join('')}</section>
  <section id="voices"><div class="sh2"><h2>${esc(T.voicesT)}</h2><p class="sub">${esc(T.voicesS)}</p></div><div class="voices">${C.voices[st.lang].map((v, i) => `<button class="voice" data-voice="${i}"><q>${esc(v.q)}</q><small>${esc(v.w)}${v.p ? sep() + esc(v.p) : ''}</small><span class="bar"><i></i></span></button>`).join('')}</div><button class="tx" data-send="voice">${esc(T.voiceSend)}</button></section>
  ${dataSection()}
  <section id="people"><div class="sh2"><h2>${esc(T.peopleT)}</h2><p class="sub">${esc(T.peopleS)}</p></div><div class="faces">${C.people.map((p, i) => { const q = p[1 + LI()], id = 'j-' + p[0]; return `<article class="face">${img(`../assets/people/${p[0]}.webp`, q[0], 'loading="lazy"')}<h3>${esc(q[0])}</h3><p>${esc(q[1])}</p><div class="acts"><button class="tx" data-book="${i}">${esc(T.book)}</button><button class="tx${st.follow.includes(id) ? ' on' : ''}" data-follow="${id}" data-label="${esc(X.followJ)}" aria-pressed="${st.follow.includes(id)}">${esc(st.follow.includes(id) ? T.following : X.followJ)}</button></div></article>`; }).join('')}</div></section>
  <section id="opinion" class="two"><div><h2>${esc(T.opT)}</h2><p>${esc(T.opS)}</p><button class="btn quiet" data-send="opinion">${esc(T.opB)}</button></div><div><h2>${esc(T.factT)}</h2><p>${esc(T.factS)}</p><button class="btn quiet" data-send="claim">${esc(T.factB)}</button></div></section>
  <section class="letter"><div><h2>${esc(T.nlT)}</h2><p class="sub">${esc(T.nlS)}</p></div><form data-form="letter"><input type="email" required name="email" aria-label="${esc(T.email)}" placeholder="${esc(T.email)}"><button class="btn">${esc(T.nlB)}</button></form></section>
  </main>` + footer();
}
function feed() {
  const all = S.filter(s => s.lang === st.lang).sort((a, b) => b.ts - a.ts), base = C.grid[st.lang].map(byId).filter(Boolean), themes = [...new Set(all.map(s => s.th))].filter(t => all.filter(s => s.th === t).length > 1);
  if (st.theme !== 'all' && !themes.includes(st.theme)) st.theme = 'all';
  const list = (st.theme === 'all' ? base : all.filter(s => s.th === st.theme)).slice(0, 12), a = list.findIndex(s => s.img), top = list.splice(Math.max(0, a), 1)[0], text = list.splice(0, 4);
  $('#feed').innerHTML = `<div class="chips"><button data-theme="all" aria-pressed="${st.theme === 'all'}">${esc(T.all)}</button>${themes.map(t => `<button data-theme="${t}" aria-pressed="${st.theme === t}">${esc(T.th[t])}</button>`).join('')}</div><div class="front">${line(top, { p:1, d:1, c:'one' })}<div class="col">${text.map(s => line(s)).join('')}</div></div>${list.length ? `<div class="more">${list.map((s, i) => line(s, { p:i % 3 !== 1, c:i % 3 === 1 ? 'words' : '' })).join('')}</div>` : ''}`;
}
const provOpts = sel => MAP.provinces.slice().sort((a, b) => pname(a).localeCompare(pname(b), st.lang)).map(p => `<option value="${p.id}"${p.id === sel ? ' selected' : ''}>${esc(pname(p))}</option>`).join('');
const myPlaces = () => st.places.length ? `<ul class="plc">${st.places.map(id => { const k = PL.series.bread[id]; return `<li><a href="#place-${id}">${esc(pname(id))}</a><span>${esc(T.latest)}: ${esc(PL.p[id].last ? date(PL.p[id].last * 1000) : T.never)}${sep()}${esc(T.q1)}: ${dec(k[k.length - 1], 0)} ${esc(T.afn)}</span></li>`; }).join('')}</ul>` : `<p class="sub">${esc(T.mapS)}</p>`;

/* ---- the living map ---- */
const RAMP = { river:['#0F3444','#175872','#1F86AE','#5FC1E6','#D2F0FB'], silt:['#2A3A40','#5E5A49','#94835E','#C9B283','#F6E9CB'] };
const LAST = PL.months.length - 1;
function val(k, id, t = ui.ti ?? LAST) { const p = PL.p[id], s = PL.series; if (k === 'news') return p.last ? Math.max(0, (ASOF / 1000 - p.last) / 86400) : null; if (k === 'work') { const w = s.wage[id][t], b = s.bread[id][t]; return w && b ? w / b : null; } if (k === 'bread' || k === 'diesel') return s[k][id][t]; if (k === 'hunger') return p.hun; if (k === 'returns') return p.ret; return null; }
function cls(k, v) { if (v === null || v === undefined) return -1; const c = C.layers[k].cuts; let i = c.findIndex(x => k === 'news' ? v <= x : v < x); if (i < 0) i = 4; return k === 'news' || C.layers[k].rev ? 4 - i : i; }
const col = (k, id, t) => { const i = cls(k, val(k, id, t)); return i < 0 ? '#10232C' : RAMP[C.layers[k].ramp][i]; };
const ago = v => v === null ? T.never : v < 1 ? T.lastDay : date(ASOF - v * 864e5);
const show = (k, v) => v === null || v === undefined ? T.noData : k === 'news' ? ago(v) : k === 'hunger' ? pct(v) : k === 'returns' ? n(v) : k === 'signal' ? T.sig[v] : dec(v, k === 'work' ? 1 : 0);
const legend = k => { const c = C.layers[k].cuts; if (k === 'signal') return `<span class="leg key">${[2, 1, 4, 3, 0].map(i => `<span><i style="background:${SIGC[i]}"></i>${esc(T.sig[i])}</span>`).join('')}</span>`; if (!c) return ''; const q = RAMP[C.layers[k].ramp], f = v => k === 'hunger' ? pct(v) : n(v), r = k === 'news' || C.layers[k].rev, lab = k === 'news' ? c.slice().reverse().map(v => n(v)) : r ? c.slice().reverse().map(f) : c.map(f); return `<span class="leg"><i style="background:${q[0]}"></i>${lab.map((l, i) => `<em>${l}</em><i style="background:${q[i + 1]}"></i>`).join('')}<small>${esc(k === 'news' ? T.recent + sep() + T.daysAgo : C.layers[k].ramp === 'silt' ? T.harder : '')}</small></span>`; };
const miniMap = k => `<svg viewBox="-4 -4 ${MAP.w + 8} ${MAP.h + 8}" role="img" aria-label="${esc(L(C.layers[k].q))}">${MAP.provinces.map(p => `<path d="${p.d}" fill="${col(k, p.id, LAST)}"/>`).join('')}</svg>`;
const TILES = { faryab:[2,1],jawzjan:[3,1],balkh:[4,1],kunduz:[6,1],takhar:[7,1],badakhshan:[8,1],badghis:[1,2],'sar-e-pul':[3,2],samangan:[5,2],baghlan:[6,2],panjshir:[7,2],nuristan:[8,2],herat:[1,3],ghor:[2,3],bamyan:[4,3],parwan:[5,3],kapisa:[6,3],laghman:[7,3],kunar:[8,3],farah:[1,4],daykundi:[3,4],wardak:[4,4],kabul:[5,4],logar:[6,4],nangarhar:[7,4],nimroz:[1,5],helmand:[2,5],uruzgan:[3,5],ghazni:[4,5],paktia:[5,5],khost:[6,5],kandahar:[2,6],zabul:[3,6],paktika:[5,6] };
/* September 2025. 0 no measurement here, 1 disrupted, 2 near zero, 3 returning (Cloudflare); 4 cut reported by Amu on 17 September, not measured */
const REP = ['kunduz','badakhshan','helmand','nimroz','herat','uruzgan'];
const SIG = { balkh:[[15,22,2],[23,28,1]], takhar:[[16,20,2],[21,28,1]], baghlan:[[17,20,1],[23,28,1]], kandahar:[[17,21,1]], nangarhar:[[19,22,1]], uruzgan:[[19,22,2],[23,28,1]], herat:[[22,25,1]] };
const sigAt = (id, t) => { const d = 14 + t; if (d === 29 || d === 30) return 2; if (d > 30) return 3; return (SIG[id] || []).reduce((a, r) => d >= r[0] && d <= r[1] ? r[2] : a, d >= 17 && d < 29 && REP.includes(id) ? 4 : 0); };
const steps = k => k === 'quakes' ? 11 : k === 'signal' ? 17 : LAST;
const qspan = () => { const [y, m] = PL.months.slice(-12)[ui.ti].split('-').map(Number); return [ui.ti ? Date.UTC(y, m - 1, 1) / 1000 - 16200 : 0, Date.UTC(y, m, 1) / 1000 - 16200]; /* months in Kabul time */ };
const stepName = (k, t) => { if (k === 'signal') { const d = new Date(Date.UTC(2025, 8, 14 + t, 12)); return gdate(d, { day:'numeric', month:'long', year:'numeric' }); } const [y, m] = (k === 'quakes' ? PL.months.slice(-12) : PL.months)[t].split('-'); return gdate(new Date(Date.UTC(+y, m - 1, 12)), { month:'long', year:'numeric' }); };
const SIGC = ['#284653','#6B6650','#0A0F12','#1FA8DA','#8A5A34'];
const lval = (k, id) => k === 'signal' ? sigAt(id, ui.ti) : val(k, id);
const fill = (k, id) => k === 'signal' ? SIGC[sigAt(id, ui.ti)] : k === 'quakes' ? null : k === 'news' && ui.since ? (val(k, id) <= ui.since ? '#5FC1E6' : '#0F2A36') : col(k, id);
const lum = f => [1, 3, 5].reduce((a, i) => a + parseInt(f.slice(i, i + 2), 16) * [.3, .59, .11][(i - 1) / 2], 0);
const atlasCam = () => { const w = innerWidth > 1000, f = ui.view === 'flat'; return { x:MAP.w / 2, y:MAP.h / 2 + (f ? 0 : 14), d:R3.frame(1000, 763) * (w ? 1.2 : 1), pitch:f ? 90 : 54, yaw:0, ox:w ? (rtl() ? -.19 : .29) : 0, oy:w ? .04 : 0 }; };
function atlas(k, keep) {
  if (C.layers[k]) ui.layer = k; k = ui.layer; if (st.light && (ui.view === '3d' || ui.view === 'flat')) { ui.was = ui.view; ui.view = 'tiles'; } if (!st.light && ui.was) { ui.view = ui.was; ui.was = null; } const Y = C.layers[k]; if (!keep || ui.ti == null || !Y.time) ui.ti = Y.time ? (k === 'signal' ? 1 : steps(k)) : null;
  return header() + `<main class="atlas" id="main"><div class="stage3" id="mapslot" data-mode="atlas"><div class="marks" id="marks"></div></div>
  <div class="aside"><h1 id="aq">${esc(L(Y.q))}</h1><p id="ad">${esc(L(Y.d))}</p><div id="aleg">${legend(k)}</div><p class="fine" id="asrc">${srcOf(k)}</p>
   <fieldset class="lay"><legend>${esc(T.layers)}</legend>${Object.keys(C.layers).map(q => `<label><input type="radio" name="layer" value="${q}"${q === k ? ' checked' : ''}><span>${esc(L(C.layers[q].short))}</span></label>`).join('')}</fieldset>
   <div class="row since" id="since"${k === 'news' ? '' : ' hidden'}><span>${esc(T.since)}</span>${[[0,T.sAll],[1,T.s1],[3,T.s3],[7,T.s7]].map(q => `<button class="tx${ui.since === q[0] ? ' on' : ''}" data-since="${q[0]}" aria-pressed="${ui.since === q[0]}">${esc(q[1])}</button>`).join('')}</div></div>
  <div class="views" role="group">${[['3d',T.view3],['flat',T.viewF],['tiles',T.viewT],['list',T.viewL]].map(v => st.light && (v[0] === '3d' || v[0] === 'flat') ? '' : `<button data-view="${v[0]}" aria-pressed="${ui.view === v[0]}">${esc(v[1])}</button>`).join('')}<span class="zz"><button data-act="zin" aria-label="${esc(T.zoomIn)}">+</button><button data-act="zout" aria-label="${esc(T.zoomOut)}">−</button></span></div>
  <div class="tilebox" id="tilebox"></div>
  <aside class="apv" id="apv" aria-live="polite"></aside>
  <div class="tline" id="tline"${Y.time ? '' : ' hidden'}><button class="btn small" data-act="ptime" id="ptime">${esc(T.play)}</button><input type="range" id="trange" min="0" max="${steps(k)}" value="${ui.ti ?? 0}" aria-label="${esc(L(Y.short))}"><output id="tout"></output></div></main>` + footer();
}
const srcOf = k => k === 'signal' ? `${esc(T.src)}: <a href="${esc(C.layers[k].url)}" target="_blank" rel="noopener noreferrer">Cloudflare</a>${sep()}<a href="https://amu.tv/200292/" target="_blank" rel="noopener noreferrer">Amu</a>${sep()}RFE/RL. <button class="lk" data-act="pic">${esc(T.pic)}</button>` : `${esc(T.src)}: <a href="${esc(C.layers[k].url)}" target="_blank" rel="noopener noreferrer">${esc(C.layers[k].src)}</a>${['bread', 'work', 'diesel'].includes(k) ? sep() + esc(T.today_) : ''}. <button class="lk" data-act="pic">${esc(T.pic)}</button>`;
function atlasPaint() {
  if (!$('.atlas')) return; const k = ui.layer, Y = C.layers[k], wide = innerWidth > 1000; if (Y.time) { $('#tout').textContent = stepName(k, ui.ti); $('#trange').value = ui.ti; $('#trange').setAttribute('aria-valuetext', stepName(k, ui.ti)); }
  const [from, to] = k === 'quakes' ? qspan() : [0, 0], box = $('#tilebox'), mode = ui.view, flat = mode === 'tiles' || mode === 'list'; $('.atlas').dataset.view = mode; const noteS = k === 'signal' ? T.sigNote(14 + ui.ti) : ''; if (k === 'signal') $('#ad').innerHTML = `${esc(noteS)}<br><span class="fine">${esc(L(Y.d))}</span>`;
  if (k === 'quakes' && flat || mode === 'list') box.innerHTML = k === 'quakes' ? `<table><thead><tr><th>${esc(T.when)}</th><th>${esc(T.mag)}</th><th>${esc(T.where)}</th></tr></thead><tbody>${PL.q.slice().reverse().filter(q => q[4] >= from && q[4] < to).map(q => { const id = near(q[0], q[1]); return `<tr><td>${esc(date(q[4] * 1000))}</td><td>${dec(q[2])}</td><td>${id ? `<a href="#place-${id}">${esc(pname(id))}</a>` : esc(T.outside)}</td></tr>`; }).join('')}</tbody></table>` : `<table><thead><tr><th>${esc(T.choose)}</th><th>${esc(L(Y.short))}</th></tr></thead><tbody>${MAP.provinces.slice().sort((a, b) => pname(a).localeCompare(pname(b), st.lang)).map(p => `<tr><td><a href="#place-${p.id}">${esc(pname(p))}</a></td><td><i style="background:${fill(k, p.id)}"></i>${esc(show(k, lval(k, p.id)))}</td></tr>`).join('')}</tbody></table>`;
  else if (mode === 'tiles') box.innerHTML = `<div class="tiles">${MAP.provinces.map(p => { const f = fill(k, p.id), [x, y] = TILES[p.id], c = lum(f); return `<button data-pv="${p.id}" style="grid-area:${y}/${x};background:${f};color:${c > 105 ? '#07131B' : '#FFFFFF'}" aria-pressed="${ui.sel === p.id}" aria-label="${esc(pname(p) + sep() + show(k, lval(k, p.id)))}"><b>${esc(pname(p))}</b>${k === 'signal' && !wide ? '' : `<span>${esc(show(k, lval(k, p.id)))}</span>`}</button>`; }).join('')}</div>`; else box.innerHTML = '';
  if (R3 && !flat) { R3.dim = k === 'signal' && ui.ti >= 15 && ui.ti <= 16 ? .3 : 1;
    R3.paint(id => fill(k, id), { alpha:.94, sel:ui.sel, line:k === 'signal' ? 'rgba(244,247,247,.22)' : 'rgba(7,19,27,.75)', marks:k === 'quakes' ? PL.q.filter(q => q[4] < to).map(q => ({ x:q[0], y:q[1], r:Math.pow(q[2] - 3.2, 1.7) * 3.4, c:q[4] >= from ? '#FF5A3C' : '#F6E9CB', a:q[4] >= from ? .8 : .26, s:'#F6E9CB' })) : [], });
    $('#marks').innerHTML = k === 'quakes' && !ui.sel ? '' : MAP.provinces.filter(p => wide || p.id === ui.sel || p.area > 9000).map(p => { const v = lval(k, p.id), t = k === 'signal' ? '' : k === 'news' ? (v !== null && v < 1.01 ? T.lastDay : ago(v)) : show(k, v); return `<span class="lb${p.id === ui.sel ? ' sel' : ''}${lum(fill(k, p.id) || '#000000') > 150 ? ' dk' : ''}" data-p="${p.id}" data-k="${p.id === ui.sel ? 1e9 : p.area}"><b>${esc(pname(p))}</b>${t && k !== 'quakes' ? `<i>${esc(t)}</i>` : ''}</span>`; }).join(''); R3.draw(); }
  atlasPanel();
}
const hitC = document.createElement('canvas').getContext('2d'), hitP = MAP.provinces.map(p => [p.id, new Path2D(p.d)]);
const near = (x, y) => (hitP.find(p => hitC.isPointInPath(p[1], x, y)) || [null])[0];
function atlasPanel() {
  const e = $('#apv'), id = ui.sel; if (!e) return; if (!id) { e.innerHTML = `<p class="fine">${esc(ui.view === 'tiles' || ui.view === 'list' ? T.mapS : T.turn)}</p>`; return; } const k = ui.layer, p = PL.p[id], v = lval(k, id);
  e.innerHTML = `<h2>${esc(pname(id))}</h2>${k === 'quakes' ? '' : `<p class="pv1"><b>${esc(show(k, v))}</b> ${C.layers[k].u ? esc(L(C.layers[k].u)) : ''}</p>`}<div id="apn"></div><div class="row"><a class="btn" href="#place-${id}">${esc(T.openPlace(pname(id)))}</a><button class="tx" data-act="unpick">${esc(T.seeAll)}</button></div>`;
  const own = st.desk.filter(d => d.p === id).slice(-1)[0]; archive(st.lang).then(a => { const b = $('#apn'), i = p.s[st.lang].find(j => a[j].p.length < 5); if (b && ui.sel === id) b.innerHTML = (own ? `<p><b>${esc(X.yours)}</b><br>${esc(own.t)}</p>` : '') + (i !== undefined ? `<p><span class="fine">${esc(T.latest)}${sep()}${esc(date(a[i].d * 1000))}</span><br>${esc(a[i].t)}</p>` : ''); }).catch(() => {});
}
function atlasPick(id) { ui.sel = ui.sel === id ? null : id; const p = ui.sel && prov(ui.sel); atlasPaint(); if (R3 && (ui.view === '3d' || ui.view === 'flat')) { R3.raise(p ? p.id : null, .05); const w = innerWidth > 1000, d = p && Math.max(1.5, Math.min(3, Math.sqrt(p.area) / 62)); R3.flyTo(p ? { ...atlasCam(), x:p.x, y:p.y, d:w ? d + .5 : d + .9, pitch:ui.view === 'flat' ? 90 : 46, oy:0 } : atlasCam(), 1300); } }
let hov = null; function atlasHover(id) { if (hov === id) return; hov = id; $$('.lb.hov').forEach(e => e.classList.remove('hov')); if (id) $(`.lb[data-p="${id}"]`)?.classList.add('hov'); }
let tT = null; const stopTime = () => { clearInterval(tT); tT = null; const b = $('#ptime'); if (b) b.textContent = T.play; };
function playTime() { if (tT) return stopTime(); if (ui.ti >= steps(ui.layer)) ui.ti = 0; $('#ptime').textContent = T.pause; atlasPaint(); tT = setInterval(() => { if (!$('.atlas') || ui.ti >= steps(ui.layer)) return stopTime(); ui.ti++; atlasPaint(); }, ui.layer === 'signal' ? 1400 : ui.layer === 'quakes' ? 1100 : 650); }
function setLayer(k) { stopTime(); ui.layer = k; const Y = C.layers[k]; ui.ti = Y.time ? (k === 'signal' ? 1 : steps(k)) : null; history.replaceState(history.state, '', '#map-' + k); $('#aq').textContent = L(Y.q); $('#ad').textContent = L(Y.d); $('#aleg').innerHTML = legend(k); $('#asrc').innerHTML = srcOf(k); $('#since').hidden = k !== 'news'; $('#tline').hidden = !Y.time; if (Y.time) $('#trange').max = steps(k); document.title = L(Y.q) + ' | Amu'; atlasPaint(); }
async function sharePic() {
  const k = ui.layer, Y = C.layers[k], c = document.createElement('canvas'), W = c.width = 1080, H = c.height = 1080, x = c.getContext('2d'); x.fillStyle = '#07131B'; x.fillRect(0, 0, W, H); const F = '"Schibsted Grotesk",Estedad,Arial,sans-serif'; await document.fonts.load('700 60px "Schibsted Grotesk"').catch(() => {}); x.direction = T.dir; x.textAlign = 'start'; const sx = rtl() ? W - 60 : 60;
  const K = 960 / MAP.w; x.save(); x.translate(60, 250); x.scale(K, K); MAP.provinces.forEach(p => { const q = new Path2D(p.d); x.fillStyle = fill(k, p.id) || '#123848'; x.fill(q); x.strokeStyle = '#07131B'; x.lineWidth = 1.4; x.stroke(q); }); if (k === 'quakes') { const [from, to] = qspan(); PL.q.filter(q => q[4] < to).forEach(q => { x.globalAlpha = q[4] >= from ? .6 : .2; x.fillStyle = '#F6E9CB'; x.beginPath(); x.arc(q[0], q[1], Math.pow(q[2] - 3.2, 1.7) * 3.4, 0, 7); x.fill(); x.globalAlpha = 1; }); } x.restore();
  x.fillStyle = '#F4F7F7'; x.font = `700 58px ${F}`; const w = L(Y.q).split(' '), lines = ['']; w.forEach(q => { const t = (lines[lines.length - 1] + ' ' + q).trim(); if (x.measureText(t).width > W - 120) lines.push(q); else lines[lines.length - 1] = t; }); lines.slice(0, 3).forEach((l, i) => x.fillText(l, sx, 110 + i * 70));
  x.font = `400 26px ${F}`; x.fillStyle = '#D9C7A3'; x.fillText(`${T.src}: ${Y.src}${Y.time ? sep() + stepName(k, ui.ti) : ''}`, sx, 1025, W - 60 - 128 - 90); const m = new Image(); m.src = '../assets/amu-mark-white.svg'; await m.decode().catch(() => {}); try { x.drawImage(m, rtl() ? 60 : W - 60 - 128, 950, 128, 90); c.toBlob(b => { down(b, `map-${k}.png`); toast(T.picDone); }); } catch (e) { toast(T.liveOff); }
}
const down = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };

/* ---- one page for every province ---- */
const archive = l => js(`../js/archive-${l}.js`).then(() => window.AMU_ARCHIVE[l]);
const placeCam = p => { const w = innerWidth > 1000; return { x:p.x, y:p.y, d:Math.max(1.7, Math.min(3.2, Math.sqrt(p.area) / 55)), pitch:40, yaw:rtl() ? 12 : -12, ox:w ? (rtl() ? -.3 : .3) : 0, oy:w ? -.05 : -.1 }; };
const med = (k, t) => { const v = MAP.provinces.map(p => val(k, p.id, t)).filter(q => q !== null).sort((a, b) => a - b); return v.length % 2 ? v[(v.length - 1) / 2] : (v[v.length / 2 - 1] + v[v.length / 2]) / 2; };
function chart(k, id, b) {
  const get = i => PL.months.map((m, t) => val(k, i, t)), a = get(id), m = PL.months.map((q, t) => med(k, t)), o = b ? get(b) : null, all = [...a, ...m, ...(o || [])].filter(v => v !== null), lo = Math.min(...all), hi = Math.max(...all), pad = (hi - lo) * .12 || 1, W = 520, H = 170, xx = t => (rtl() ? LAST - t : t) / LAST * W, y = v => H - 8 - (v - lo + pad) / (hi - lo + 2 * pad) * (H - 16), path = s => s.reduce((d, v, t) => v === null ? d : d + (d && s[t - 1] !== null ? 'L' : 'M') + xx(t).toFixed(1) + ' ' + y(v).toFixed(1), '');
  return `<figure class="ch" data-ch="${k}" data-a="${id}" data-b="${b || ''}"><figcaption>${esc({ bread:T.q1, work:T.q2, diesel:T.q3 }[k])}</figcaption><p class="big"><b>${dec(a[LAST], k === 'work' ? 1 : 0)}</b> ${esc(k === 'work' ? T.kgBread : T.afn)}</p><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${esc(`${pname(id)}: ${stepName('x', 0)} ${dec(a[0])}, ${stepName('x', LAST)} ${dec(a[LAST])}${o ? `. ${pname(b)}: ${dec(o[0])}, ${dec(o[LAST])}` : ''}`)}"><path class="m" d="${path(m)}"/>${o ? `<path class="o" d="${path(o)}"/>` : ''}<path class="a" d="${path(a)}"/><line class="cur" x1="${xx(LAST)}" x2="${xx(LAST)}" y1="0" y2="${H}"/></svg><input class="cr" type="range" min="0" max="${LAST}" value="${LAST}" aria-label="${esc({ bread:T.q1, work:T.q2, diesel:T.q3 }[k] + sep() + T.month)}"><p class="rd" data-rd aria-live="polite">${rd(k, id, b, LAST)}</p></figure>`;
}
const rd = (k, id, b, t) => `<span>${esc(stepName('x', t))}</span><span class="ka">${esc(pname(id))} <b>${esc(show(k, val(k, id, t)))}</b></span>${b ? `<span class="ko">${esc(pname(b))} <b>${esc(show(k, val(k, b, t)))}</b></span>` : ''}<span class="km">${esc(T.median)} <b>${esc(show(k, med(k, t)))}</b></span>`;
function placePage(id) {
  const p = prov(id), F = PL.p[id]; if (!p) return home(); const qs = PL.q.filter(q => near(q[0], q[1]) === id || Math.hypot(q[0] - p.x, q[1] - p.y) < 46).sort((a, b) => b[4] - a[4]), keep = st.places.includes(id);
  return header() + `<section class="plh"><div class="stage3" id="mapslot" data-mode="place" data-p="${id}">${st.light ? '' : '<img class="flat" src="../assets/relief-night.webp" alt="">'}</div><div class="wrap"><h1>${esc(pname(p))}</h1><p class="nb">${esc(T.near)}: ${placeLinks(F.nb, 9)}</p><div class="row"><button class="btn" data-place="${id}" aria-pressed="${keep}">${esc(keep ? T.dropPlace : T.addPlace)}</button><a class="tx" href="#map">${esc(T.openMap)}</a></div></div></section>
  <main class="wrap place" id="main"><section><div class="sh2"><h2>${esc(T.facts)}</h2><p class="sub"><label for="cmp">${esc(T.compare)}</label> <select id="cmp"><option value="">${esc(T.nobody)}</option>${provOpts()}</select></p></div><div class="charts" id="charts">${['bread', 'work', 'diesel'].map(k => chart(k, id)).join('')}</div><p class="fine">${esc(T.src)}: <a href="${C.layers.bread.url}" target="_blank" rel="noopener noreferrer">WFP</a>${sep()}${esc(T.today_)}</p>
  <div class="facts"><p><b>${pct(F.hun)}</b> ${esc(T.hungerL)} <small>IPC</small></p><p><b>${n(F.ret)}</b> ${esc(T.retL)} <small>UNHCR</small></p><p><b>${n(qs.length)}</b> ${esc(qs.length ? T.quakes : T.noQuakes)} <small>USGS${qs.length ? sep() + esc(T.mag) + ' ' + dec(Math.max(...qs.map(q => q[2]))) : ''}</small></p></div></section>
  <section><div class="sh2"><h2>${esc(T.told)}</h2><p class="sub">${F.s[st.lang].length ? esc(T.toldS) : ''}</p></div><div id="plist"><p>${esc(T.loading)}</p></div></section></main>` + footer();
}
function placeList(id) { const own = st.desk.filter(d => d.p === id).slice(-2).reverse(); archive(st.lang).then(a => { const e = $('#plist'); if (!e || !location.hash.endsWith(id)) return; const l = PL.p[id].s[st.lang].map(i => a[i]); e.innerHTML = `<ol class="plist">${own.map(d => `<li><time>${esc(X.yours)}</time><div><h3>${esc(d.t)}</h3></div></li>`).join('')}${l.map(s => { const k = S.find(q => q.lang === st.lang && q.t === s.t), u = k ? '#story-' + k.id : s.u; return `<li><time>${esc(date(s.d * 1000))}</time><div><h3><a href="${esc(u)}"${k ? '' : ' target="_blank" rel="noopener noreferrer"'}>${esc(s.t)}</a></h3><p>${esc(cut(s.b[0] || '', 230))}</p></div></li>`; }).join('')}</ol>${l.length || own.length ? '' : `<p>${esc(T.none)}</p>`}`; }).catch(() => { const e = $('#plist'); if (e) e.innerHTML = `<p>${esc(T.none)}</p>`; }); }

/* ---- data and the newsroom desk ---- */
const right = id => C.rights.find(r => r[0] === id), tval = id => (right(id)?.[1] || 0) + (st.track[id] || 0), tname = id => right(id) ? L(right(id)[2]) : L(C.trackers.find(t => t.id === id).t);
const trackers = () => [...C.rights.map(r => r[0]), ...Object.keys(st.track).filter(k => !right(k))].map(id => `<li data-t="${id}"><b>${n(right(id)?.[1] ?? st.track[id])}${right(id)?.[3] || ''}</b><span>${esc(tname(id))}${st.track[id] ? ` (${right(id) ? '+' + n(st.track[id]) + ' ' : ''}${esc(T.newCount)})` : ''}</span></li>`).join('');
function dataSection() {
  return `<section id="data"><div class="sh2"><h2>${esc(T.dataT)}</h2><p class="sub">${esc(T.dataS)}</p></div><div class="figs">${C.figures.map(f => { const m = Math.max(...f.bars.map(b => b[1])); return `<div class="fig"><p class="n">${f.suf ? pct(f.n) : n(f.n)}</p><p>${esc(L(f.t))}</p><div class="bars" aria-hidden="true">${f.bars.map(b => `<div><b>${dec(b[1])}</b><i style="height:${Math.round(b[1] / m * 72)}px"></i><span>${esc(st.lang === 'en' ? b[0] : String(b[0]).split('–').map(m => C.months[m] ? C.months[m][LI() - 1] : n(m)).join('–'))}</span></div>`).join('')}</div><p class="fine"><a href="#story-${f.s}">${esc(T.source)}</a> (${esc(f.src)})</p></div>`; }).join('')}</div>
  <div class="rights"><div><h3>${esc(T.rightsT)}</h3><p class="sub">${esc(T.rightsS)} <a href="https://amu.tv/human-rights-violations-by-taliban/" target="_blank" rel="noopener noreferrer">${esc(T.rightsL)}</a></p></div><ul class="trk" id="trk">${trackers()}</ul></div>
  <div class="desk" id="desk"><div><h3>${esc(T.deskT)}</h3><p>${esc(T.deskS)}</p><textarea id="rep" aria-label="${esc(T.deskT)}">${esc(C.deskSample[st.lang])}</textarea><button class="btn" data-act="readrep">${esc(T.deskBtn)}</button></div><div class="dout" id="dout" aria-live="polite"></div></div>
  <div class="survey"><div><h3>${esc(T.surveyT)}</h3><p class="sub">${esc(T.surveyS)}</p></div><ul class="sv">${C.survey.map(v => `<li><b>${pct(v[0])}</b><span>${esc(v[1 + LI()])}</span><i style="--v:${v[0]}%"></i></li>`).join('')}</ul></div></section>`;
}
const UNITS = { one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19, یک:1,دو:2,سه:3,چهار:4,پنج:5,شش:6,هفت:7,هشت:8,ده:10,یازده:11,دوازده:12,سیزده:13,چهارده:14,پانزده:15,شانزده:16,هفده:17,هجده:18,هژده:18,نوزده:19, یو:1,یوه:1,دوه:2,درې:3,څلور:4,پنځه:5,شپږ:6,اووه:7,اوه:7,اته:8,نهه:9,لس:10,یوولس:11,دولس:12,دیارلس:13,څوارلس:14,پنځلس:15,شپاړس:16,اوولس:17,اتلس:18,نولس:19,یوویشت:21,دوویشت:22,درویشت:23,څلېرویشت:24,څلرویشت:24 };
const TENS = { twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90, بیست:20,سی:30,چهل:40,پنجاه:50,شصت:60,هفتاد:70,هشتاد:80,نود:90, شل:20,ویشت:20,دېرش:30,څلوېښت:40,پنځوس:50,شپېته:60,اویا:70,اتیا:80,نوي:90 };
const MANY = { hundred:100,thousand:1000, صد:100,هزار:1000, سل:100,سوه:100,زره:1000 };
/* turns a run of number words into one figure: twenty five, بیست و پنج, پنځه ویشت, two hundred */
function figures(w) {
  const has = (o, x) => Object.prototype.hasOwnProperty.call(o, x), val = (x, nx) => /^\d+$/.test(x) ? +x : x === 'نه' ? (/^(تن|نفر|صد|هزار|کودک|زن|مرد)/.test(nx || '') ? 9 : null) : has(UNITS, x) ? UNITS[x] : has(TENS, x) ? TENS[x] : has(MANY, x) ? MANY[x] : null, out = [];
  for (let i = 0; i < w.length; i++) {
    let c = val(w[i], w[i + 1]); if (c === null) { out.push(w[i]); continue; }
    if (/^\d+$/.test(w[i]) && !has(MANY, w[i + 1])) { out.push(w[i]); continue; }
    for (;;) {
      const a = w[i + 1], j = ['و', 'او', 'and'].includes(a) ? i + 2 : i + 1, x = w[j], v = x === undefined || /^\d/.test(x) ? null : val(x, w[j + 1]); if (v === null) break;
      if (has(MANY, x) && j === i + 1) c = (c < v ? c : 1) * v; else if (c < 10 && has(TENS, x) && j === i + 1 && /[ټډړږښځڅېۍ]|ویشت/.test(w[i] + x)) c += v; else if ((c >= 100 && v < 100) || (c >= 20 && c % 10 === 0 && v < 10)) c += v; else break; i = j;
    }
    out.push(String(c));
  }
  return out;
}
const NOUN = { killed:/^(killed|dead|died|کشته|ووژل|وژل|وژل‌شوي)/, injured:/^(injured|wounded|hurt|زخمی|زخمي|ټپ[يی])/, detained:/^(detained|arrested|بازداشت|نیول|ونیول)/, flogged:/^(flogged|lashed|شلاق|دورو)/, executed:/^(executed|اعدام)/, evicted:/^(evicted|eviction|اخراج|شړل)/ };
function readReport(txt) {
  const t = txt.toLowerCase().replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
  const p = MAP.provinces.map(q => ({ q, i:Math.min(...spell(q.id).map(a => { const i = named(t, a.toLowerCase()); return i < 0 ? 1e9 : i; })) })).sort((a, b) => a.i - b.i)[0];
  const mo = '(january|february|march|april|may|june|july|august|september|october|november|december|حمل|ثور|جوزا|سرطان|اسد|سنبله|میزان|عقرب|قوس|جدی|دلو|حوت|جنوری|فبروری|مارچ|اپریل|می|جون|جولای|اگست|سپتمبر|سپتامبر|اکتوبر|نومبر|نوامبر|دسمبر|دسامبر)';
  const s = t.replace(/(\d)[,٬،](?=\d{3}(?!\d))/g, '$1').replace(/\d{1,2}(:\d\d)?\s*(am|pm|a\.m|p\.m)(?![a-z])/g, ' ').replace(/(ساعت|بجو)\s*\d{1,2}(:\d\d)?|\d{1,2}:\d\d|\d{1,2}\s*(بجې|بجو)/g, ' ')
    .replace(new RegExp(`(?<!\\d)\\d{1,2}(st|nd|rd|th)?\\s+${mo}(?!\\p{L})(?!\\s+(have|be|not|also|still|yet|been)(?!\\p{L}))|(?<!\\p{L})${mo}\\s+\\d{1,2}(?!\\d)`, 'gu'), ' ').replace(/\b(19|20)\d\d\b/g, ' ')
    .replace(/‌(?=صد|هزار|ویشت)/g, ' ').replace(/\b(twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)-(?=[a-z])/g, '$1 ').replace(/[.,;:،؛!?؟"“”«»()\n]+/g, ' | ');
  const w = figures(s.split(/\s+/).filter(Boolean)).join(' ').replace(/\d+[ -]years?[ -]old|\baged? \d+|\d+[ ‌-]?(ساله|کلن|کلنه)/g, ' ').split(/\s+/).filter(Boolean), c = {}, used = new Set(), ps = /[ټډړږښځڅېۍګ]/.test(t);
  const NO = ['no', 'not', 'nobody', 'none', 'never', 'هیچ', 'هیچکس', 'هیچ‌کس', 'هېڅ', 'هېڅوک'], VAGUE = /^(dozens|scores|several|many|hundreds|thousands|ده‌ها|دهها|صدها|هزاران|چندین|شماری|لسګونه|سلګونه|ګڼ|ګڼ‌شمېر|شمېر)$/;
  const back = (i, k) => { const o = []; for (let j = i - 1; j >= 0 && o.length < k && w[j] !== '|'; j--) o.push(w[j]); return o; }, denied = i => back(i, 4).some(b => NO.includes(b) || (ps && b === 'نه')) || /^(نشد|نشده|نشدند|نشده‌اند|نه|not)$/.test(w[i + 1] || '');
  const seekN = (i, step, max, stop) => { for (let j = i + step, k = 0; j >= 0 && j < w.length && k < max; j += step, k++) { if (stop.includes(w[j])) return; if (!used.has(j) && /^\d+$/.test(w[j])) { used.add(j); return +w[j]; } } };
  for (const k in NOUN) w.forEach((x, i) => { if (!NOUN[k].test(x) || c[k] !== undefined || denied(i)) return; const f = k === 'evicted' ? 1 : seekN(i, 1, 4, ['|', 'and', 'or', 'in', 'on', 'at', 'و', 'او']) ?? seekN(i, -1, 6, ['|']) ?? (back(i, 6).some(b => VAGUE.test(b)) ? undefined : 1); if (f !== undefined) c[k] = f; });
  const said = r => w.some((x, i) => r.test(x) && !denied(i));
  if (said(/^(explosion|blast|bomb|انفجار|چاودن)/)) c.explosion = 1;
  if (said(/^(decree|ban$|bans$|banned|فرمان|ممنوع|بندیز)/)) c.decree = 1;
  if (c.detained && !/journalist|reporter|خبرنگار|خبریال/.test(t)) delete c.detained;
  return { p: p.i < 1e9 ? p.q.id : null, c, t: txt.trim() };
}
function deskOut() {
  const r = ui.rep, o = $('#dout'), ks = Object.keys(r.c);
  o.innerHTML = ks.length ? `<h4>${esc(T.found)}</h4><dl>${r.p ? `<dt>${esc(X.prov)}</dt><dd>${esc(pname(r.p))}</dd>` : ''}${ks.map(k => `<dt>${esc(tname(k))}</dt><dd>${n(tval(k))} ${rtl() ? '←' : '→'} ${n(tval(k) + r.c[k])}</dd>`).join('')}</dl><div class="row"><button class="btn" data-act="approve">${esc(T.approve)}</button><button class="tx" data-act="reject">${esc(T.reject)}</button></div>` : `<p>${esc(T.deskNone)}</p>`;
}
function approve() {
  const r = ui.rep; if (!r) return; for (const k in r.c) st.track[k] = (st.track[k] || 0) + r.c[k];
  if (r.p) st.desk.push({ p:r.p, t:(/^\s*\[/.test(r.t) ? '' : T.exTag + ' ') + r.t.slice(0, 260) }); save(); ui.rep = null;
  $('#trk').innerHTML = trackers(); Object.keys(r.c).forEach(k => $(`[data-t="${k}"]`)?.classList.add('up'));
  $('#dout').innerHTML = `<h4>${esc(T.published)}</h4>${r.p ? `<button class="btn" data-act="seemap" data-p="${r.p}">${esc(X.seeMap)}</button>` : ''}`;
}

/* ---- story ---- */
function story(id) {
  const s = byId(id); if (!s) return home();
  const rel = S.filter(x => x.lang === s.lang && x.id !== id).map(x => ({ x, k:(x.th === s.th ? 2 : 0) + x.p.filter(p => s.p.includes(p)).length })).sort((a, b) => b.k - a.k).slice(0, 5).map(o => o.x);
  return header() + `<div class="prog" aria-hidden="true">${riverSvg('rp')}</div><main class="article wrap" id="main"><a class="tx" href="#home">${esc(T.back)}</a>
  <h1 class="${size(s.t)}">${esc(s.t)}</h1><div class="acts"><button class="tx" data-listen="${id}">${esc(T.listen)}</button><button class="tx" data-brief="${id}">${esc(T.short)}</button><button class="tx" data-ask="${esc(s.t)}">${esc(T.askThis)}</button></div>${s.img && !st.light ? `<figure class="hero">${img(s.img)}</figure>` : ''}
  <div class="body"><div class="txt" id="txt">${s.b.map((p, i) => `<p data-i="${i}">${esc(p)}</p>`).join('')}</div>
  <aside><h2>${esc(T.words)}</h2><dl class="know"><dt>${esc(T.pub)}</dt><dd>${esc(date(s.d) + sep() + clock(s.d))}</dd>${s.a ? `<dt>${esc(T.by)}</dt><dd>${esc(s.a)}</dd>` : ''}<dt>${esc(T.filed)}</dt><dd>${esc(T.th[s.th] || '')}</dd>${s.p.length ? `<dt>${esc(T.where)}</dt><dd>${placeLinks(s.p, 9)}${where(s.p)}</dd>` : ''}<dt>${esc(T.sources)}</dt><dd><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(T.orig)}</a></dd></dl><h2>${esc(T.related)}</h2>${rel.map(r => `<a class="r" href="#story-${r.id}">${esc(r.t)}</a>`).join('')}</aside></div></main>` + footer();
}
const where = ps => `<svg class="where" viewBox="-6 -6 ${MAP.w + 12} ${MAP.h + 12}" aria-hidden="true">${MAP.provinces.map(p => `<path d="${p.d}" class="${ps.includes(p.id) ? 'in' : ''}"/>`).join('')}</svg>`;

/* ---- listen: uses a voice on this computer if it has one, otherwise the text advances on its own ---- */
const voiceFor = l => (window.speechSynthesis ? speechSynthesis.getVoices() : []).find(v => v.lang.toLowerCase().startsWith(l) && v.localService !== false);
let play = null;
function stopListen() { if (!play) return; clearTimeout(play.t); play = null; if (window.speechSynthesis) speechSynthesis.cancel(); $$('.say').forEach(e => e.classList.remove('say')); $$('[data-listen].on').forEach(e => { e.classList.remove('on'); e.textContent = T.listen; }); $$('.voice .bar i').forEach(e => { e.style.transition = 'none'; e.style.width = 0; }); }
const ms = (t, l) => Math.max(2500, t.split(/\s+/).length * (l === 'en' ? 380 : 430));
function speak(text, lang, done) {
  const v = voiceFor(lang), me = play; if (!me) return; let once = false; const end = () => { if (!once && play === me) { once = true; done(); } };
  if (!v) { me.t = setTimeout(end, ms(text, lang)); return; }
  const u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; let began = 0; u.onstart = () => { began = 1; }; u.onend = () => { if (began) end(); else u.onerror(); }; u.onerror = () => { if (play === me && !once) me.t = setTimeout(end, ms(text, lang)); }; me.u = u; speechSynthesis.speak(u);
}
function listen(id, btn) {
  if (play && play.id === id) return stopListen(); stopListen(); stopDay(); if (P.v) P.v.pause();
  const s = byId(id), parts = [s.t, ...s.b]; play = { id }; if (!voiceFor(s.lang)) toast(T.noVoice);
  $$(`[data-listen="${id}"]`).forEach(b => { b.classList.add('on'); b.textContent = T.stop; });
  let i = 0; const step = () => { $$('.say').forEach(e => e.classList.remove('say')); if (i >= parts.length) return stopListen(); const el = $(`#txt [data-i="${i - 1}"]`); if (el) { el.classList.add('say'); el.scrollIntoView({ block:'center', behavior:'smooth' }); } speak(parts[i++], s.lang, step); }; step();
}
function voice(i, el) {
  const id = 'v' + i; if (play && play.id === id) return stopListen(); stopListen(); stopDay(); if (P.v) P.v.pause(); const v = C.voices[st.lang][i]; play = { id }; if (!voiceFor(st.lang)) toast(T.noVoice);
  const b = $('.bar i', el); b.style.transition = 'none'; b.style.width = 0; void b.offsetWidth; b.style.transition = `width ${ms(v.q, st.lang)}ms linear`; b.style.width = '100%'; speak(v.q, st.lang, stopListen);
}

/* ---- briefing: full-screen story reel cut to the time the viewer has ---- */
let br = null;
function brief(slides, title) {
  stopListen(); const d = $('#brief'); br = { slides, i:0, el:0, on:true, last:performance.now(), title };
  d.innerHTML = `<div class="bf"><div class="segs">${slides.map(() => '<i><b></b></i>').join('')}</div><div class="bfh"><span>${esc(title)}</span><span class="row"><button class="tx" data-br="prev">${esc(T.prevS)}</button><button class="tx" data-br="toggle">${esc(T.pause)}</button><button class="tx" data-br="next">${esc(T.nextS)}</button><button class="tx" data-br="close">${esc(T.close)}</button><button class="tx" data-act="leave">${esc(T.leave)}</button></span></div><div id="bslide"></div></div>`;
  if (!d.open) d.showModal(); slide(); const me = br, tick = t => { if (br !== me) return; if (br.on) { br.el += t - br.last; const s = br.slides[br.i], f = Math.min(1, br.el / s.ms); $$('.segs b', d)[br.i].style.width = f * 100 + '%'; const k = Math.min(s.parts.length - 1, Math.floor(f * s.parts.length)); if (k !== br.k) { br.k = k; $('#bp').textContent = s.parts[k]; } if (f >= 1) move(1); } br.last = t; requestAnimationFrame(tick); }; requestAnimationFrame(tick);
}
function slide() { const s = br.slides[br.i]; br.el = 0; br.k = 0; $$('#brief .segs b').forEach((b, i) => b.style.width = i < br.i ? '100%' : 0); const old = $('#brief .bf>img'); if (old) old.remove(); if (s.img && !st.light) $('#brief .bf').insertAdjacentHTML('afterbegin', img(s.img)); $('#bslide').innerHTML = `<div class="strap"><h2>${esc(s.t)}</h2><p id="bp">${esc(s.parts[0])}</p>${s.id ? `<div class="acts"><a class="tx" href="#story-${s.id}">${esc(T.read)}</a></div>` : ''}</div>`; }
function move(d) { if (!br) return; const i = br.i + d; if (i >= br.slides.length) return $('#brief').close(); br.i = Math.max(0, i); slide(); }
const cut = (t, m) => { if (t.length <= m) return t; const e = Math.max(...['. ', '؟ ', '.” '].map(x => t.lastIndexOf(x, m))); return e > m * .4 ? t.slice(0, e + 1) : t.slice(0, t.lastIndexOf(' ', m)) + '…'; };
function timeBrief(sec) { const c = { 30:[4,1], 120:[8,1], 600:[12,5] }[sec], ids = [C.lead[st.lang], ...C.grid[st.lang]].slice(0, c[0]); brief(ids.map(byId).filter(Boolean).map(s => ({ id:s.id, t:s.t, img:s.img, ms:sec * 1000 / c[0], parts:s.b.slice(0, c[1]).map(p => cut(p, sec === 30 ? 240 : 260)) })), T.brief + ': ' + { 30:T.t30, 120:T.t2, 600:T.t10 }[sec]); }
function shortOf(id) { const s = byId(id); brief(s.b.slice(0, 3).map(p => ({ id, t:s.t, img:s.img, ms:10000, parts:[cut(p, 230)] })), T.short); }

/* ---- Ask Amu: finds and quotes passages from the stories on this device. It never writes text of its own. ---- */
const STOP = new Set('still getting get much now anyone province provinces ولایت ولایات ولایتونه the a an of in on at to for is are was were be been do does did what who whom whose why how when where which and or not it its this that these those with from by about as has have had will would can could should i me my you your we our they their he she his her happening happened happen going latest news story week today month now tell say says said afghanistan afghan afghans taliban amu در به از که این آن را با برای است هست بود شد شده می و یا چه چی چرا چگونه کی کجا خبر خبرها هفته امروز افغانستان طالبان آمو ها های وضعیت می‌گویند می‌شود په د له چې دا هغه او یا څه څنګه ولې چېرته دی ده دي شو شوي سره ته یې کې خبرونه اوونۍ نن وايي وایي افغانستان'.split(' '));
const SYN = { economy:['economic','growth','gdp'], slowing:['growth','slow'], university:['universities','education'], school:['education','universities'], women:['girls','female'], returnees:['return','refugees','deported'], journalist:['media','rsf'], snow:['roads','snowfall'], اقتصاد:['اقتصادی','اقتصادي','رشد'], دانشگاه:['دانشگاه‌ها','دانشجو'], پوهنتون:['پوهنتونونه','پوهنتونونو'], ښځو:['ښځې','نجونو'], کارگران:['کارگر','کارگران'], برېښنا:['برق'] };
const norm = t => t.toLowerCase().replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/[ًٌٍَُِّْ]/g, '');
const stem = w => /^[a-z]/.test(w) && w.length > 4 ? w.replace(/(ational|ations|ation|ions|ion|ings|ing|ies|ied|ed|es|e|s|y)$/, '') : w.replace(/‌?(ها|های|هایی)$/, '');
const STOPN = new Set([...STOP].map(norm));
const toks = t => norm(t).split(/[^\p{L}\p{N}‌]+/u).filter(w => w.length > 1 && !STOPN.has(w)).map(stem);
/* the archive of province stories joins the 70 full stories, so Ask Amu can search both */
const CORPUS = {}; const corpus = l => { const a = (window.AMU_ARCHIVE || {})[l], k = l + (a ? 1 : 0); if (CORPUS[k]) return CORPUS[k]; const own = S.filter(s => s.lang === l), have = new Set(own.map(s => s.t)); return CORPUS[k] = [...own, ...(a || []).filter(s => !have.has(s.t)).map(s => ({ t:s.t, b:s.b, d:s.d * 1000, url:s.u, p:s.p, pm:s.p }))].map(s => ({ s, t:new Set(toks(s.t)), b:s.b.map(p => new Set(toks(p))) })); };
const href = s => s.id ? `href="#story-${s.id}"` : `href="${esc(s.url)}" target="_blank" rel="noopener noreferrer"`;
function askAmu(q) {
  const raw = norm(q), I = corpus(st.lang), ps = MAP.provinces.filter(p => spell(p.id).some(a => named(raw, norm(a)) >= 0)).map(p => p.id);
  const pv = new Set(ps.flatMap(id => spell(id).flatMap(toks))), base = [...new Set(toks(q))].filter(w => !pv.has(w));
  const groups = base.map(w => [w, ...Object.entries(SYN).filter(e => stem(norm(e[0])) === w).flatMap(e => e[1].map(a => stem(norm(a))))]);
  if (!groups.length && !ps.length) { if (!raw.trim()) return null; if (/week|today|happening|latest|news|خبر|امروز|هفته|نن|اوونۍ/.test(raw)) return pack(C.grid[st.lang].slice(0, 3).map(id => ({ s:byId(id), i:0 }))); return null; }
  const df = g => I.filter(x => g.some(w => x.t.has(w) || x.b.some(b => b.has(w)))).length, all = groups.map(g => [g, df(g)]), lost = all.filter(a => !a[1]).map(a => a[0]), G = all.filter(a => a[1]), W = G.map(a => Math.log(1 + I.length / (1 + a[1])));
  /* a word Amu never used is passed over, unless it is a name: then Amu has not reported on it */
  if (lost.length && (!G.length && !ps.length || lost.some(g => new RegExp(`\\S\\s+["“]?${g[0][0].toUpperCase()}${g[0].slice(1, 4)}`).test(q)))) return null;
  const some = lost.length > 0; groups.splice(0, groups.length, ...G.map(a => a[0])); const top = W.indexOf(Math.max(...W));
  const R = I.map(x => {
    let k = 0, hit = 0; groups.forEach((g, j) => { const inT = g.some(w => x.t.has(w)), nB = x.b.filter(b => g.some(w => b.has(w))).length; if (inT || nB) { hit++; k += W[j] * ((inT ? 3 : 0) + Math.min(3, nB) * .6); } });
    const inP = ps.some(p => x.s.p.includes(p)); if (ps.length) { if (!ps.some(p => x.s.pm.includes(p))) return null; k += groups.length ? 1 + inP : inP * 2 + 2 + [...pv].filter(w => x.t.has(w)).length * 3; }
    if (groups.length && !ps.length && (hit / groups.length < .5 || !groups[top].some(w => x.t.has(w) || (!some && x.b.some(b => b.has(w)))))) return null;
    const best = x.b.map((b, i) => ({ i, k:groups.reduce((a, g, j) => a + (g.some(w => b.has(w)) ? W[j] : 0), 0) + (ps.length && [...pv].some(w => b.has(w)) ? 1.5 : 0) - i * .04 })).sort((a, b) => b.k - a.k)[0]; return { s:x.s, k, i:best.i };
  }).filter(r => r && r.k > .9).sort((a, b) => b.k - a.k);
  if (!R.length) return null; return pack(R.filter(r => r.k > R[0].k * .5).slice(0, 4));
}
const pack = r => r.filter(x => x.s && x.s.b[x.i]).map(x => ({ s:x.s, q:cut(x.s.b[x.i], 340) }));
async function askOpen(q) {
  stopListen(); stopDay(); const d = $('#ask'); if (q) { try { await Promise.race([archive(st.lang), new Promise(r => setTimeout(r, 3500))]); } catch (e) {} } const a = q ? askAmu(q) : null, N = corpus(st.lang).length;
  d.innerHTML = `<div class="sh"><div class="row"><h2 id="askh">${esc(T.askTitle)}</h2><span class="row"><button class="tx" data-act="leave">${esc(T.leave)}</button><button class="tx" data-close>${esc(T.close)}</button></span></div><form class="askline" data-form="ask2"><input name="q" aria-label="${esc(T.askTitle)}" value="${esc(q)}" placeholder="${esc(T.askPh)}" autocomplete="off"><button class="btn">${esc(T.askBtn)}</button></form></div><div class="sb">${!q ? '' : a ? `<h3>${esc(T.askFrom(a.length))}</h3><div class="ans">${a.map((x, i) => `<blockquote><p>${esc(x.q)}</p><footer><a ${href(x.s)}>${esc(x.s.t)}</a> <time>${esc(date(x.s.d))}</time></footer></blockquote>`).join('')}</div>` : `<p class="empty">${esc(T.askEmpty)}</p>`}<h3>${esc(T.tryAsk)}</h3><div class="sug">${C.asks[st.lang].map(x => `<button data-ask="${esc(x)}">${esc(x)}</button>`).join('')}</div><p class="fine">${esc(T.askNote)} ${esc(T.askN(N))}</p></div>`;
  if (!d.open) d.showModal(); d.scrollTop = 0; if (!q) $('input', d).focus(); else { const h = $('.sb h3,.sb .empty', d); h.tabIndex = -1; h.focus({ preventScroll:true }); }
}

/* ---- live: Amu's public stream, with the three hours before now ---- */
const LIVE = 'https://jmc-live.ercdn.net/amutv/amutv.m3u8';
const P = { el:null, v:null, hls:null, on:false, save:false, sound:false, err:false };
function buildPlayer() {
  const e = P.el = document.createElement('div'); e.id = 'dock'; e.className = 'dock'; document.body.append(e);
  e.addEventListener('input', x => { if (x.target.id !== 'scrub') return; const r = seek(); if (r) { const g = lag() || 0; P.v.currentTime = Math.max(r[0] + 5, P.v.currentTime + g - Math.max(30, (r[1] - r[0]) * (1 - x.target.value / 1000))); tick(); } });
}
function dressPlayer() {
  const e = P.el; const keep = P.v; const cap = `<p class="dcap" id="dcap" hidden></p>`;
  e.innerHTML = `<div class="scr">${P.on ? '' : `<button class="cover" data-act="golive">${st.light ? '' : `<img src="../assets/yt/${C.shows[st.lang === 'ps' ? 'n8' : 'n6'].v[0][0]}.webp" alt="">`}<span>${esc(T.watch)}</span></button>`}<p class="snd">${esc(T.soundOn)}</p><p class="err">${esc(T.liveOff)}</p>${cap}</div><div class="ctl"><button data-act="lplay" id="lplay">${esc(T.pause)}</button><button data-act="lmute" id="lmute">${esc(T.mute)}</button><input type="range" id="scrub" step="10" min="0" max="1000" value="1000" aria-label="${esc(T.liveS)}"><output id="lat"></output><button class="gol" data-act="tolive" id="tolive">${esc(T.toLive)}</button><button data-act="lsound" aria-pressed="${P.sound}">${esc(T.sound)}</button><button data-act="lsave" aria-pressed="${P.save}">${esc(T.save)}</button><button class="x" data-act="lclose">${esc(T.shut)}</button></div>`;
  if (keep) $('.scr', e).prepend(keep); e.classList.toggle('on', P.on); e.classList.toggle('sound', P.sound); e.classList.toggle('bad', P.err); if (P.on) tick();
}
/* the player sits in the page's live section when it is on screen, and in the corner when it is not */
function homePlayer() { const s = $('#slot'), e = P.el, was = P.v && !P.v.paused; if (s) { if (e.parentNode !== s) s.append(e); } else if (e.parentNode !== document.body) document.body.append(e); e.hidden = !s && !P.on; dressPlayer(); if (was && P.v.paused) P.v.play().catch(() => {}); dockCheck(); }
function dockCheck() { const s = $('#slot'), r = s && s.getBoundingClientRect(); P.el.classList.toggle('mini', P.on && (!s || r.bottom < 90 || r.top > innerHeight - 60)); }
async function startLive() {
  if (P.err) stopLive(); stopListen(); if (P.on && P.v) { P.v.play().catch(() => {}); return; } P.on = true; P.err = false; P.frag = null; const v = P.v = document.createElement('video'); v.playsInline = true; v.setAttribute('aria-label', T.live); v.addEventListener('timeupdate', tick); ['play', 'pause', 'volumechange'].forEach(k => v.addEventListener(k, tick)); dressPlayer(); P.el.hidden = false;
  const bad = () => { P.err = true; P.el.classList.add('bad'); };
  try { await js('../js/hls.min.js'); } catch (e) {}
  if (P.v !== v) return;
  if (window.Hls && Hls.isSupported()) { const h = P.hls = new Hls({ maxBufferLength:20, backBufferLength:20, capLevelToPlayerSize:true, startLevel:P.save ? 0 : -1, manifestLoadPolicy:{ default:{ maxTimeToFirstByteMs:8000, maxLoadTimeMs:10000, timeoutRetry:null, errorRetry:null } } }); let t = 0; h.on(Hls.Events.ERROR, (_, d) => { if (!d.fatal) return; if (/^manifest/.test(d.details)) { if (t++ < 1) setTimeout(() => P.hls === h && h.loadSource(LIVE), 1500); else bad(); return; } if (d.type === 'mediaError' && t++ < 2) h.recoverMediaError(); else if (d.type === 'networkError' && t++ < 3) setTimeout(() => P.hls === h && h.startLoad(), 1500); else bad(); }); let first = 1; h.on(Hls.Events.MANIFEST_PARSED, () => { low(); if (!play && !$('#book.film[open]')) v.play().catch(tick); else tick(); }); h.on(Hls.Events.FRAG_CHANGED, (_, d) => { P.frag = d.frag; t = 0; if (P.err) { P.err = false; P.el.classList.remove('bad'); } if (first) { first = 0; const g = lag(); if (g > 60) v.currentTime += g - 30; } }); h.loadSource(LIVE); h.attachMedia(v); }
  else if (v.canPlayType('application/vnd.apple.mpegurl')) { v.src = LIVE; v.onerror = bad; v.play().catch(tick); } else bad();
}
const low = () => { const h = P.hls; if (!h || !h.levels.length) return; const i = h.levels.reduce((a, l, k, all) => l.bitrate < all[a].bitrate ? k : a, 0); h.nextLevel = P.save || P.sound ? i : -1; };
function stopLive() { if (P.hls) P.hls.destroy(); P.hls = null; if (P.v) { P.v.pause(); P.v.removeAttribute('src'); P.v.load(); P.v.remove(); } P.v = null; P.on = false; P.sound = false; P.err = false; homePlayer(); }
const stamp = f => f && +(/-(\d{9,})\.ts/.exec(f.relurl || f.url || '') || [])[1];
const lag = () => { const h = P.hls, f = P.frag, d = f && h && h.levels[f.level] && h.levels[f.level].details; if (!d || !d.fragments.length) return null; const a = stamp(d.fragments[d.fragments.length - 1]), b = stamp(f); return a && b ? Math.max(0, a - b + f.duration - (P.v.currentTime - f.start)) : null; };
const seek = () => { const L0 = P.hls && P.hls.levels, d = L0 && (L0[P.hls.currentLevel] || L0[P.hls.loadLevel] || {}).details; if (d && d.fragments.length) return [d.fragments[0].start, d.edge]; const s = P.v && P.v.seekable; return s && s.length && isFinite(s.end(s.length - 1)) ? [s.start(0), s.end(s.length - 1)] : null; };
function tick() {
  if (!P.on || !$('#lat')) return; const r = seek(), v = P.v; $('#lplay').textContent = v.paused ? T.play : T.pause; $('#lmute').textContent = v.muted ? T.unmute : T.mute; if (!r) { $('#lat').textContent = T.loading; return; }
  const g = lag(), behind = g === null ? Math.max(0, r[1] - v.currentTime) : g, live = behind < 60, s = $('#scrub'); if (document.activeElement !== s || !s.matches(':active')) s.value = live ? 1000 : Math.max(0, 1 - behind / (r[1] - r[0])) * 1000; s.style.setProperty('--f', s.value / 10 + '%');
  const when = clock(Date.now() - behind * 1000); $('#lat').textContent = live ? T.onair : when; s.setAttribute('aria-valuetext', live ? T.onair : T.kabul + ' ' + when); P.el.classList.toggle('behind', !live);
}
const liveAt = r => { const h = P.hls && P.hls.liveSyncPosition; return h && h < r[1] ? h : r[1] - 20; };
const caption = () => { const c = $('#dcap'); if (!c) return; c.hidden = !ui.dub; if (!ui.dub) return; const a = C.captions[ui.dub]; ui.capi = (ui.capi ?? -1) + 1; c.lang = ui.dub; c.dir = ['fa', 'ps', 'ur', 'ar'].includes(ui.dub) ? 'rtl' : 'ltr'; c.textContent = ({ fa:'[زیرنویس نمایشی] ', ps:'[نمایشي لیکنه] ' }[ui.dub] || '[Demo caption] ') + a[ui.capi % a.length]; };
function episode(id, title) { stopDay(); stopListen(); if (P.v) P.v.pause(); const d = $('#book'); d.classList.add('film'); d.innerHTML = `<div><div class="yt"><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0" title="${esc(title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div><div class="row"><h2>${esc(title)}</h2>${closer()}</div></div>`; if (!d.open) d.showModal(); }

/* ---- pocket edition: ten stories in one small file that opens with no connection ---- */
function pocket() {
  const ids = [C.lead[st.lang], ...C.grid[st.lang]].map(byId).filter(Boolean).slice(0, 10), h = `<!doctype html><html lang="${st.lang}" dir="${T.dir}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Amu ${esc(date(ASOF))}</title><style>body{font:18px/1.7 Arial,Tahoma,sans-serif;max-width:38em;margin:0 auto;padding:16px;background:#fff;color:#0b1a22}h1{font-size:28px}h2{font-size:22px;line-height:1.4;margin:0}summary{padding:14px 0;border-top:1px solid #bbb;cursor:pointer}summary h2{display:inline}</style><h1>Amu</h1><p>${esc(date(ASOF))}. ${esc(T.poc)}</p>${ids.map(s => `<details><summary><h2>${esc(s.t)}</h2></summary><p>${esc(date(s.d))}${s.p.length ? sep() + esc(s.p.map(pname).join(sep())) : ''}</p>${s.b.map(p => `<p>${esc(p)}</p>`).join('')}<p>${esc(s.url)}</p></details>`).join('')}</html>`, b = new Blob([h], { type:'text/html' });
  down(b, `${kdate(ASOF)}.html`); toast(T.pocketD(Math.round(b.size / 1024)));
}

/* ---- small forms ---- */
function box(html) { const d = $('#book'); d.innerHTML = html; if (!d.open) d.showModal(); }
const leaveB = () => `<button type="button" class="tx" data-act="leave">${esc(T.leave)}</button>`, closer = () => `<button type="button" class="tx" data-close>${esc(T.close)}</button>${leaveB()}`;
function book(i) {
  const q = C.people[i][1 + LI()], days0 = [1, 2, 3, 4].map(k => new Date(Date.now() + k * 864e5)); const dayName = d => st.lang === 'en' ? d.toLocaleDateString('en-GB', { timeZone:'Asia/Kabul', weekday:'long', day:'numeric', month:'short' }) : WD[st.lang][new Date(+d + 4.5 * 36e5).getUTCDay()] + ' ' + adate(d), days = days0.map(dayName);
  box(`<form data-form="book"><h2>${esc(T.bookT)} ${esc(q[0])}</h2><fieldset><legend>${esc(T.pickDay)}</legend><div class="opts">${days.map((d, k) => `<label><input type="radio" name="d" value="${esc(d)}" ${k ? '' : 'checked'}><span>${esc(d)}</span></label>`).join('')}</div></fieldset><fieldset><legend>${esc(T.pickTime)}</legend><div class="opts">${[17, 17.0834, 17.1667, 19.5, 19.5834].map((h, k) => `<label><input type="radio" name="t" value="${hhmm(h)}" ${k ? '' : 'checked'}><span class="time">${hhmm(h)}</span></label>`).join('')}</div></fieldset><fieldset><label for="bt">${esc(T.topic)}</label><input id="bt" type="text" name="topic" required></fieldset><fieldset><label for="bn">${esc(T.name)}</label><input id="bn" type="text" name="name" required></fieldset><p class="sub">${esc(T.bookNote)}</p><div class="row"><button class="btn amber">${esc(T.confirm)}</button>${closer()}</div></form>`);
}
function sendForm(kind) { const h = { voice:T.voiceSend, opinion:T.opB, claim:T.factB, seeing:T.send, jan:C.ent[st.lang].janB }[kind]; box(`<form data-form="send"><h2>${esc(h)}</h2><fieldset><label for="sm">${esc(X.formT)}</label><textarea id="sm" required style="height:150px;padding:12px 14px"></textarea></fieldset><div class="row"><button class="btn amber">${esc(X.formB)}</button>${closer()}</div></form>`); }
const doneBox = (h, p) => box(`<div><h2>${esc(h)}</h2><p class="sub">${esc(p)}</p><div class="row">${closer()}</div></div>`);

/* ---- big story mode ---- */
const LIVEPOST = () => { const f = C.big.more.slice(0, ui.big).map((m, i) => [hhmm(dayH(kabul())), ...m, i === ui.big - 1]).reverse(); return [...f, ...C.big.feed.map(p => [hhmm((kabul() - p[0] / 60 + 24) % 24), ...p.slice(1), false])]; };
const posts = () => LIVEPOST().map(p => `<article class="post ${p[2]}${p[4] ? ' new' : ''}"><header>${esc(pname(prov(p[1])))}. <b>${esc(T[p[2]])}</b></header><p>${esc(L(p[3]))}</p></article>`).join('');
function big() {
  const b = C.big, s = L(b.s); return `<div class="bigm">${header()}<div class="bigbar"><div class="wrap"><span>${esc(T.bigBar)}</span><a class="tx" href="#home">${esc(T.bigBack)}</a></div></div><main class="wrap bigg" id="main"><section><div class="bigp">${img(pic(s))}<div><h1>${esc(L(b.t))}</h1><p>${esc(L(b.d))}</p><div class="acts"><a class="tx on" href="#story-${s}">${esc(T.read)}</a><button class="tx" data-brief="${s}">${esc(T.short)}</button></div></div></div><div class="caught"><h2>${esc(T.caught)}</h2><ol>${L(b.pts).map(p => `<li>${esc(p)}</li>`).join('')}</ol></div></section>
  <section><h2 style="font-size:26px;margin-bottom:12px">${esc(T.incoming)}</h2><p class="fine" style="margin-bottom:14px">${esc(T.bigDemo)}</p><div class="row" style="margin-bottom:18px"><button class="btn amber" data-act="post" ${ui.big >= b.more.length ? 'hidden' : ''}>${esc(T.newPost)}</button><button class="tx" data-send="seeing">${esc(T.send)}</button></div><div id="posts" aria-live="polite">${posts()}</div></section></main>${footer()}</div>`;
}

/* ---- entertainment ---- */
function ent() {
  const e = C.ent[st.lang], V = C.shows, set = [['village', V.village.v[0]], ['village', V.village.v[1]], ['eid', V.eid.v[1]], ['life', V.life.v[0]]];
  return `<div class="entp">${header()}<main id="main"><section class="enth"><div class="wrap"><h1>${esc(e.h)}</h1><p>${esc(e.s)}</p></div></section><div class="wrap"><section><p class="fine">${esc(T.outside_)}</p><div class="again">${ep(set[0], 'first')}<div class="eps">${set.slice(1).map(x => ep(x)).join('')}</div></div></section><section class="two"><div><h2>${esc(e.vote)}</h2><p class="sub">${esc(e.voteS)}</p><ol class="votes">${[0, 1, 2, 3].map(i => `<li><button data-vote="${i}"><span>${n(i + 1)}</span><span>${esc(e.song)}</span><span data-vn="${i}">${st.votes[i] ? '+' + n(st.votes[i]) : ''}</span></button></li>`).join('')}</ol></div><div class="jan"><h2>${esc(e.jan)}</h2><p>${esc(e.janS)}</p><button class="btn" data-send="jan">${esc(e.janB)}</button></div></section><p><a class="tx" href="#home">${esc(e.back)}</a></p></div></main>${footer()}</div>`;
}

/* ---- routing and events ---- */
const pos = {}; history.scrollRestoration = 'manual';
function render(keep) {
  stopListen(); stopDay(); stopTime(); br = null; $$('dialog[open]').forEach(d => d.close()); ui.timers.forEach(clearInterval); ui.timers = []; ui.rep = null; if (R3) { R3.fly = null; R3.c.remove(); } if (P.el.parentNode !== document.body) { const was = P.v && !P.v.paused; document.body.append(P.el); if (was) P.v.play().catch(() => {}); }
  T = C.ui[st.lang]; X = C.extra[st.lang]; const h = document.documentElement; h.lang = st.lang; h.dir = T.dir; document.body.className = (st.light ? 'light ' : '') + (st.night ? 'night ' : '') + (document.body.classList.contains('no3d') ? 'no3d' : '');
  const H0 = location.hash; if (!H0.startsWith('#story') && ui.back) { st.lang = ui.back; ui.back = null; T = C.ui[st.lang]; X = C.extra[st.lang]; h.lang = st.lang; h.dir = T.dir; } const H = H0.slice(1), i = H.indexOf('-'), r = i < 0 ? H : H.slice(0, i), id = i < 0 ? '' : H.slice(i + 1); if (r === 'story' && byId(id) && byId(id).lang !== st.lang) { ui.back ??= st.lang; st.lang = byId(id).lang; return render(keep); }
  document.body.classList.toggle('dark', r === 'map'); if (r === 'map') ui.sel = keep ? ui.sel : null;
  $('#app').innerHTML = r === 'story' ? story(id) : r === 'place' ? placePage(id) : r === 'map' ? atlas(id, keep) : r === 'entertainment' ? ent() : r === 'big' ? big() : home();
  document.title = (r === 'story' && byId(id) ? byId(id).t : r === 'place' && prov(id) ? pname(id) : r === 'map' ? L(C.layers[ui.layer].q) : r === 'entertainment' ? T.ent : r === 'big' ? L(C.big.t) : 'Amu TV') + ' | Amu';
  homePlayer(); if ($('#feed')) { feed(); showDay(ui.di, { jump:1 }); every(caption, 5200); } if (r === 'place' && prov(id)) placeList(id); if (r === 'map') atlasPaint();
  const c = () => $$('[data-clock]').forEach(e => e.textContent = T.kabul + ' ' + clock(Date.now())); c(); every(c, 15000); mount3(); if (!keep) { const k = history.state?.k; if (!k) history.replaceState({ k:Date.now() }, ''); scrollTo({ top:pos[k] || 0, behavior:'instant' }); if (ui.seen) { const e = $('#app h1'); if (e) { e.tabIndex = -1; e.focus({ preventScroll:true }); } } } ui.seen = 1; progress();
}
const progress = () => { const p = $('.rp .run'); if (p) { const e = $('#txt'), b = e.getBoundingClientRect(); const k = Math.max(0, Math.min(1, (innerHeight * .8 - b.top) / b.height)) * 100; p.style.clipPath = rtl() ? `inset(-9px -9px -9px ${100 - k}%)` : `inset(-9px ${100 - k}% -9px -9px)`; } };
const goTo = id => { const f = () => { const e = document.getElementById(id); if (!e) return; e.scrollIntoView(); if (id === 'main') { e.tabIndex = -1; e.focus({ preventScroll:true }); } }; if (id !== 'main' && !document.getElementById(id)) { location.hash = '#home'; setTimeout(f, 140); } else f(); };
const press = (b, on) => b.setAttribute('aria-pressed', on);
const acts = {
  menu:b => { const o = $('#nav').classList.toggle('open'); b.setAttribute('aria-expanded', o); }, night:() => { st.night = !st.night; save(); render(1); $('.fend [data-act=night]')?.focus({ preventScroll:true }); }, light:() => { st.light = !st.light; save(); if (st.light) stopLive(); render(1); $('.fend [data-act=light]')?.focus({ preventScroll:true }); if (st.light) toast(X.lite); },
  playday:playDay, golive:() => { if ($('#slot')) goTo('live'); startLive(); }, lplay:() => { if (!P.v) return; if (P.v.paused) { stopListen(); P.v.play().catch(() => {}); } else P.v.pause(); }, lmute:() => { if (P.v) P.v.muted = !P.v.muted; }, tolive:() => { stopListen(); const r = seek(); if (r) { P.v.currentTime += Math.max(0, (lag() ?? r[1] - P.v.currentTime) - 30); P.v.play().catch(() => {}); } }, lsound:b => { P.sound = !P.sound; press(b, P.sound); P.el.classList.toggle('sound', P.sound); low(); }, lsave:b => { P.save = !P.save; press(b, P.save); low(); if (P.save) toast(T.saveOn); }, lclose:stopLive,
  zin:() => R3 && R3.flyTo({ d:Math.max(1.2, R3.cam.d * .75) }, 350), zout:() => R3 && R3.flyTo({ d:Math.min(7, R3.cam.d * 1.33) }, 350), unpick:() => { atlasPick(ui.sel); $('input[name=layer]:checked')?.focus({ preventScroll:true }); }, dprev:() => { stopDay(); if (ui.di > 0) showDay(ui.di - 1); }, dnext:() => { stopDay(); if (ui.di < ui.day.length - 1) showDay(ui.di + 1); }, ptime:playTime, pic:sharePic,
  pocket, leave:() => { stopListen(); const m = document.createElement('meta'); m.name = 'referrer'; m.content = 'no-referrer'; document.head.append(m); location.replace('https://www.google.com/'); }, readrep:() => { ui.rep = readReport($('#rep').value); deskOut(); }, approve, reject:() => { ui.rep = null; $('#dout').innerHTML = ''; }, seemap:b => { location.hash = '#place-' + b.dataset.p; },
  post:b => { ui.big++; $('#posts').innerHTML = posts(); if (ui.big >= C.big.more.length) b.hidden = true; },
  real:() => box(`<div><h2>${esc(T.about)}</h2><ul>${X.real.map(r => `<li>${esc(r)}</li>`).join('')}</ul><div class="row"><a class="tx" href="../first/index.html" target="_blank" rel="noopener">${esc(T.first)}</a>${closer()}</div></div>`),
  reset:() => { const l = st.lang; try { ['amu-revamp-v1', KEY].forEach(k => localStorage.removeItem(k)); } catch (e) {} st = fresh(); st.lang = l; ui.big = 0; ui.sel = null; ui.since = 0; render(); toast(T.wiped); },
  mirrors:() => box(`<div><h2>${esc(T.mirB)}</h2><ul>${T.ways.map(w => `<li>${esc(w)}</li>`).join('')}</ul><div class="row">${closer()}</div></div>`)
};
document.addEventListener('click', e => {
  const b = e.target.closest('a,button'); if (!b) { if (e.target.matches('dialog.sheet,dialog.box')) e.target.close(); return; } const d = b.dataset;
  if (!d.go && b.matches('a[href^="#"]') && b.getAttribute('href') === (location.hash || '#home')) { const o = $$('dialog[open]'); o.forEach(x => x.close()); if (!o.length) { e.preventDefault(); scrollTo({ top:0, behavior:still() ? 'instant' : 'smooth' }); } }
  if (d.go) { e.preventDefault(); $('#nav')?.classList.remove('open'); return goTo(d.go); }
  if (d.lang) { st.lang = d.lang; st.theme = 'all'; save(); const go = () => { if (location.hash.startsWith('#story')) location.hash = '#home'; else render(1); $(`[data-lang="${d.lang}"]`)?.focus({ preventScroll:true }); }; ui.back = null; return document.startViewTransition && !still() ? void document.startViewTransition(go) : go(); }
  if (d.act) return acts[d.act]?.(b);
  if (d.day) { stopDay(); return showDay(+d.day); }
  if (d.view) { ui.view = d.view; $$('[data-view]').forEach(x => x.tagName === 'BUTTON' && press(x, x === b)); atlasPaint(); if (R3 && (d.view === '3d' || d.view === 'flat')) R3.flyTo(atlasCam(), 900); return; }
  if (d.since) { ui.since = +d.since; $$('[data-since]').forEach(x => { x.classList.toggle('on', x === b); press(x, x === b); }); return atlasPaint(); }
  if (d.pv) { atlasPick(d.pv); $(`button[data-pv="${d.pv}"]`)?.focus({ preventScroll:true }); return; }
  if (d.place) { const on = st.places.includes(d.place); if (!on && st.places.length > 3) return toast(T.maxPlaces); st.places = on ? st.places.filter(x => x !== d.place) : [...st.places, d.place]; save(); press(b, !on); b.textContent = on ? T.addPlace : T.dropPlace; return; }
  if ('dub' in d) { ui.dub = d.dub || null; caption(); $$('[data-dub]').forEach(x => press(x, !!d.dub && x === b)); return; }
  if (d.yt) return episode(d.yt, d.title);
  if (d.time) { stopDay(); return timeBrief(+d.time); } if (d.brief) return shortOf(d.brief); if (d.listen) return listen(d.listen, b); if (d.voice) return voice(+d.voice, b);
  if (d.ask) return askOpen(d.ask); if (d.book) return book(+d.book); if (d.send) return sendForm(d.send);
  if (d.theme) { st.theme = d.theme; save(); feed(); $(`[data-theme="${d.theme}"]`)?.focus({ preventScroll:true }); return; }
  if (d.follow) { const on = st.follow.includes(d.follow); st.follow = on ? st.follow.filter(x => x !== d.follow) : [...st.follow, d.follow]; save(); press(b, !on); if (b.matches('.tx')) b.classList.toggle('on', !on); b.textContent = on ? d.label : T.following; return; }
  if (d.vote) { st.votes[d.vote] = (st.votes[d.vote] || 0) + 1; save(); $(`[data-vn="${d.vote}"]`).textContent = '+' + n(st.votes[d.vote]); return; }
  if (d.br) { if (d.br === 'close') $('#brief').close(); else if (d.br === 'toggle') { br.on = !br.on; b.textContent = br.on ? T.pause : T.play; } else move(d.br === 'next' ? 1 : -1); return; }
  if ('close' in d) b.closest('dialog').close();
});
document.addEventListener('submit', e => { const f = e.target, k = f.dataset.form; e.preventDefault(); if (k === 'ask' || k === 'ask2') return askOpen(f.elements.q.value.trim()); if (k === 'letter') { f.reset(); return toast(X.formD); } if (k === 'book') return doneBox(T.done, `${f.elements.d.value}, ${f.elements.t.value}. ${T.doneS}`); if (k === 'send') return doneBox(X.formB, X.formD); });
document.addEventListener('change', e => { const t = e.target; if (t.id === 'pvs' && t.value) location.hash = '#place-' + t.value; if (t.name === 'layer') setLayer(t.value); if (t.id === 'cmp') { const id = $('#mapslot').dataset.p; $('#charts').innerHTML = ['bread', 'work', 'diesel'].map(k => chart(k, id, t.value && t.value !== id ? t.value : '')).join(''); } });
document.addEventListener('input', e => { if (e.target.matches('.cr')) readAt(e.target.closest('.ch'), +e.target.value); if (e.target.id === 'trange') { stopTime(); ui.ti = +e.target.value; atlasPaint(); } });
const readAt = (f, k) => { const x = (rtl() ? LAST - k : k) / LAST * 520; $('.cur', f).setAttribute('x1', x); $('.cur', f).setAttribute('x2', x); $('[data-rd]', f).innerHTML = rd(f.dataset.ch, f.dataset.a, f.dataset.b, k); const r = $('.cr', f); r.value = k; r.setAttribute('aria-valuetext', stepName('x', k)); };
document.addEventListener('pointermove', e => { const s = e.target.closest?.('.ch svg'); if (!s) return; const b = s.getBoundingClientRect(); let k = (e.clientX - b.left) / b.width; if (rtl()) k = 1 - k; readAt(s.closest('.ch'), Math.max(0, Math.min(LAST, Math.round(k * LAST)))); });
document.addEventListener('keydown', e => { const r = e.target.closest?.('.river li button'); if (r && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); const k = +r.dataset.day + ((e.key === 'ArrowRight') !== rtl() ? 1 : -1), q = $(`[data-day="${k}"]`); if (q) { q.focus(); stopDay(); showDay(k); } } });
$('#brief').addEventListener('close', () => { br = null; $('#brief').innerHTML = ''; }); $('#book').addEventListener('close', () => { $('#book').innerHTML = ''; $('#book').classList.remove('film'); });
addEventListener('keydown', e => { if (!br) return; const f = rtl() ? -1 : 1; if (e.key === 'ArrowRight') move(f); if (e.key === 'ArrowLeft') move(-f); });
let sc = 0; addEventListener('scroll', () => { if (!sc) sc = requestAnimationFrame(() => { sc = 0; const k = history.state?.k; if (k) pos[k] = scrollY; dockCheck(); progress(); }); }, { passive:true });
addEventListener('hashchange', () => render()); if (window.speechSynthesis) speechSynthesis.getVoices();
T = C.ui[st.lang]; X = C.extra[st.lang]; buildPlayer(); render();
})();
