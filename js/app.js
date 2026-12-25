/* Amu TV revamp mock: the first design, with the interactive map from the second. Plain scripts, no build step.
   Nothing typed here is sent anywhere.
   The only outside addresses it calls are Amu's own live stream and, when an episode is opened, YouTube. */
(() => {
'use strict';
const S = window.AMU_STORIES, MAP = window.AMU_MAP, C = window.AMU, PL = window.AMU_PLACES, G = window.AMU_GUIDE;
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const esc = v => String(v ?? '').replace(/([a-z])-([a-z]) (?=[A-Z])/g, '$1-\u2060$2 ').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
const byId = id => S.find(s => s.id === id), prov = id => MAP.provinces.find(p => p.id === id);

/* ---- choices, kept in this browser only ---- */
const KEY = 'amu-revamp-v3';
const fresh = () => ({ lang:'en', light:false, night:false, theme:'all', follow:[], places:[], track:{}, desk:[], votes:{}, rem:[], mix:[] });
let st = fresh(); try { st = Object.assign(st, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ ...st, lang:ui.back || st.lang })); } catch (e) {} };
let T, X, R3 = null, ui = { dub:null, big:0, timers:[], gd:null, gi:null, layer:'news', view:'3d', since:0, ti:null, sel:null };
const n = v => C.num(v, st.lang), L = o => o[st.lang] ?? o.en, rtl = () => T.dir === 'rtl', LI = () => ({ en:0, fa:1, ps:2 }[st.lang]);
const sep = () => st.lang === 'en' ? ', ' : '، ', pct = v => n(v) + (st.lang === 'en' ? '%' : '٪');
const pname = p => { p = typeof p === 'string' ? prov(p) : p; return st.lang === 'fa' ? p.fa : st.lang === 'ps' ? C.psNames[p.id] : p.en; };
const dec = (v, k = 1) => n(Number(v).toFixed(k).replace(/\.0$/, '')).replace('.', st.lang === 'en' ? '.' : '٫');
const mins = s => Math.max(1, Math.round(s.b.join(' ').split(/\s+/).length / 210));
const img = (src, alt = '', extra = '') => st.light ? '' : `<img src="${esc(src || 'assets/relief-night.webp')}" alt="${esc(alt)}" ${src ? '' : 'class="norelief"'} ${extra}>`;
const pic = id => `assets/img/${id}.webp`;
const every = (f, ms) => { ui.timers.push(setInterval(f, ms)); };
const still = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const js = src => js[src] || (js[src] = new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { delete js[src]; no(new Error(src)); }; document.head.append(s); }));
let toastT; const toast = m => { const e = $('#toast'); e.textContent = m; e.className = 'toast'; try { e.hidePopover(); } catch (x) {} try { e.showPopover(); } catch (x) {} clearTimeout(toastT); toastT = setTimeout(() => { e.textContent = ''; e.className = ''; try { e.hidePopover(); } catch (x) {} }, 5200); };

/* ---- Kabul time and the Afghan calendar ---- */
const MON = { en:['Hamal','Sawr','Jawza','Saratan','Asad','Sonbola','Mizan','Aqrab','Qaws','Jadi','Dalw','Hut'], fa:['حمل','ثور','جوزا','سرطان','اسد','سنبله','میزان','عقرب','قوس','جدی','دلو','حوت'], ps:['وری','غویی','غبرګولی','چنګاښ','زمری','وږی','تله','لړم','لیندۍ','مرغومی','سلواغه','کب'] };
const pf = new Intl.DateTimeFormat('en-u-ca-persian-nu-latn', { timeZone:'Asia/Kabul', year:'numeric', month:'numeric', day:'numeric' });
const afghan = d => { const p = Object.fromEntries(pf.formatToParts(d).map(x => [x.type, x.value])); return { d:+p.day, m:MON[st.lang][+p.month - 1], y:parseInt(p.year || p.relatedYear) }; };
const adate = (d, y) => { const a = afghan(d); return n(a.d) + ' ' + a.m + (y ? ' ' + n(String(a.y)) : ''); };
const GM = { fa:['جنوری','فبروری','مارچ','اپریل','می','جون','جولای','اگست','سپتامبر','اکتوبر','نوامبر','دسامبر'], ps:['جنوري','فبروري','مارچ','اپرېل','مې','جون','جولای','اګست','سپټمبر','اکتوبر','نومبر','ډسمبر'] };
const WD = { fa:['یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه','شنبه'], ps:['یکشنبه','دوشنبه','سې‌شنبه','چهارشنبه','پنجشنبه','جمعه','شنبه'] };
const gdate = (d, o = { day:'numeric', month:'long' }) => { if (st.lang === 'en') return new Date(d).toLocaleDateString('en-GB', { timeZone:'Asia/Kabul', ...o }); const k = new Date(+new Date(d) + 4.5 * 36e5); return [o.day && n(k.getUTCDate()), o.month && GM[st.lang][k.getUTCMonth()], o.year && n(String(k.getUTCFullYear()))].filter(Boolean).join(' '); };
const date = d => st.lang === 'en' ? gdate(d) : adate(new Date(d));
const clock = d => n(new Date(d).toLocaleTimeString('en-GB', { timeZone:'Asia/Kabul', hour:'2-digit', minute:'2-digit' }));
const kabul = () => { const d = new Date(Date.now() + 4.5 * 36e5); return d.getUTCHours() + d.getUTCMinutes() / 60; }, dayH = h => h < 6 ? h + 24 : h, hhmm = h => { const m = Math.round(h * 60) % 1440; return n(String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0')); };
const kdate = d => new Date(+new Date(d) + 4.5 * 36e5).toISOString().slice(0, 10);

/* a story belongs to a province when it leads with it or keeps returning to it, not on one passing mention */
const ALT = { daykundi:['Daikundi'], bamyan:['Bamiyan'], uruzgan:['Urozgan','اروزگان'], 'sar-e-pul':['Sar-e-Pul','Sar-e Pol'] }, spell = id => [prov(id).en, prov(id).fa, C.psNames[id], ...(ALT[id] || [])];
const named = (s, a) => { const m = new RegExp('(?<!\\p{L})' + a + '(?!\\p{L})', 'u').exec(s); return m ? m.index : -1; };
S.forEach(s => { s.p ||= MAP.provinces.map(p => p.id).filter(id => spell(id).some(a => named(s.t + ' ' + s.b.join(' '), a) >= 0)); s.pm = s.p; s.p = s.p.filter(id => { const names = spell(id), top = [s.t, ...s.b.slice(0, 4)].join(' '), all = s.b.join(' '); return names.some(a => top.includes(a) || all.split(a).length > 2); }); s.ts = +new Date(s.d); });
const ASOF = Math.max(...S.map(s => s.ts));

/* ---- shared pieces ---- */
const mark = (cls = '') => `<img class="${cls}" src="assets/amu-mark-white.svg" alt="Amu TV" width="468" height="328">`;
function header() {
  const go = [['stories',T.news],['live',T.live],['again',T.againN],['files',T.files]], go2 = [['data',T.data],['people',T.people],['opinion',T.opinion]], a = g => `<a href="#home" data-go="${g[0]}">${esc(g[1])}</a>`;
  return `<a class="skip" href="#main" data-go="main">${esc(T.skip)}</a><header class="top"><div class="wrap">
  <a class="logo" href="#home">${mark()}</a>
  <nav class="nav" id="nav">${go.map(a).join('')}<a href="#map">${esc(T.map)}</a>${go2.map(a).join('')}<a class="ent" href="#entertainment">${esc(T.ent)}</a><button class="mplus" data-act="plus">${esc(T.plus)}</button></nav>
  <div class="tools"><span class="when-k"><b>${esc(adate(new Date()))}</b><span class="time" data-clock></span></span>
  <button lang="en" data-lang="en" aria-pressed="${st.lang === 'en'}">English</button><button class="fa" lang="fa" data-lang="fa" aria-pressed="${st.lang === 'fa'}">دری</button><button class="ps" lang="ps" data-lang="ps" aria-pressed="${st.lang === 'ps'}">پښتو</button>
  <button class="opt" data-act="night" aria-pressed="${st.night}">${esc(T.night)}</button><button class="opt" data-act="light" aria-pressed="${st.light}">${esc(T.light)}</button><button class="opt plusb" data-act="plus">${esc(T.plus)}</button>
  <button class="menu-b" data-act="menu" aria-expanded="false" aria-controls="nav">${esc(T.menu)}</button></div></div></header>`;
}
function footer() {
  return `<footer><div class="wrap"><div class="fgrid">
  <section><h2>${esc(T.pocketT)}</h2><p>${esc(T.pocketS)}</p><div class="row"><button class="btn amber" data-act="pocket">${esc(T.pocketB)}</button><button class="tx" data-act="mirrors">${esc(T.mirB)}</button></div></section>
  <section><h2>${esc(T.plus)}</h2><p>${esc(T.plusS)}</p><div class="row"><button class="tx" data-act="plus">${esc(T.plusB)}</button></div></section></div>
  <div class="fend"><span>${esc(T.poc)}</span><span class="row"><a href="https://amu.tv/about-us/" target="_blank" rel="noopener noreferrer">${esc(T.aboutAmu)}</a><a href="https://amu.tv/careers/" target="_blank" rel="noopener noreferrer">${L({ en:'Careers', fa:'فرصت‌های کاری', ps:'د کار فرصتونه' })}</a><button data-act="tip">${esc(T.tipB)}</button><button data-act="real">${esc(T.about)}</button><a href="#big">${esc(T.big)}</a><button data-act="light">${esc(st.light ? T.full : T.light)}</button><button data-act="night">${esc(st.night ? T.day : T.night)}</button><button data-act="reset">${esc(X.reset)}</button></span></div></div></footer>`;
}
const placeLinks = (ids, k = 3) => ids.slice(0, k).map(id => `<a href="#place-${id}">${esc(pname(id))}</a>`).join(sep());
const size = t => t.length > 76 ? 'long' : t.length > 50 ? 'mid' : '';
const card = (s, big) => `<article class="st${big ? ' big' : ''}${s.img && !st.light ? '' : ' bare'}">${s.img ? `<a class="ph" href="#story-${s.id}" tabindex="-1" aria-hidden="true">${img(s.img, '', 'loading="lazy"')}</a>` : ''}${s.k === 'ex' || s.k === 'op' ? `<p class="kick">${esc(s.k === 'ex' ? T.only : T.opinionBy)}</p>` : ''}<h3><a href="#story-${s.id}">${esc(s.t)}</a></h3><p class="meta"><time datetime="${s.d}">${esc(kdate(s.d) === kdate(ASOF) ? clock(s.d) : date(s.d))}</time>${sep()}${s.p.length ? placeLinks(s.p, 1) : esc(T.th[s.th] || '')}${sep()}${n(mins(s))} ${esc(T.min)}</p><p class="does">${AU[s.id] ? `<button data-listen="${s.id}">${esc(T.listen)}</button>` : ''}<button data-brief="${s.id}">${esc(T.short)}</button>${C.storyClip[s.id] && !st.light ? `<button data-clip="${C.storyClip[s.id]}" data-l="home">${esc(T.watchClip)}</button>` : ''}</p></article>`;
const follow = (id, label) => { const on = st.follow.includes(id); return `<button class="btn" data-follow="${id}" data-label="${esc(label)}" aria-pressed="${on}">${esc(on ? T.following : label)}</button>`; };

/* ---- the 3D map: labels and mounting ---- */
/* labels follow points on the 3D model; the larger province wins where two would touch */
function place3() {
  const slot = $('#mapslot'); if (!R3 || !slot || !R3.M) return; const W = R3.M.w, H = R3.M.h, m = $('#marks'); if (!m) return; const taken = [];
  $$('.lb', m).sort((a, b) => (b.dataset.k || 0) - (a.dataset.k || 0)).forEach(e => { const p = prov(e.dataset.p), q = R3.project(p.x, p.y); let ok = q && q[0] > 20 && q[0] < W - 20 && q[1] > 12 && q[1] < H - 12; if (ok) { const w = e.w || (e.w = e.offsetWidth + 8), h = e.h || (e.h = e.offsetHeight + 2), r = [q[0] - w / 2, q[1] - h / 2, w, h]; ok = !taken.some(t => r[0] < t[0] + t[2] && r[0] + r[2] > t[0] && r[1] < t[1] + t[3] && r[1] + r[3] > t[1]); if (ok) { taken.push(r); e.style.transform = `translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px) translate(-50%,-50%)`; } } e.classList.toggle('hid', !ok); });
}
async function mount3() {
  const slot = $('#mapslot'); if (!slot || st.light) return; const r = R3 || (R3 = await window.AmuRelief()); if (!r) { document.body.classList.add('no3d'); if (slot.dataset.mode === 'atlas') { if (ui.view === '3d' || ui.view === 'flat') ui.view = 'tiles'; $$('.views button[data-view]').forEach(b => press(b, b.dataset.view === ui.view)); atlasPaint(); } return; } if (!slot.isConnected) return; if (!r.hooked) { r.on.push(place3); r.hooked = 1; r.pal = { c0:[.05,.13,.27], c1:[.09,.33,.52], c2:[.9,.96,.99], wall:[.04,.3,.47], line:[.12,.66,.85,1] }; new ResizeObserver(() => { r.draw(); $$('.lb').forEach(e => { e.w = 0; }); }).observe(r.c); drag3(r); }
  slot.classList.add('has3'); slot.prepend(r.c); r.fly = null; r.dim = 1; r.liftTo.fill(0); r.lift.fill(0); const m = slot.dataset.mode;
  if (m === 'atlas') { r.view(atlasCam()); atlasPaint(); } else { const p = prov(slot.dataset.p); r.view({ x:MAP.w / 2, y:MAP.h / 2, d:R3.frame(1000, 763), pitch:58, yaw:0, ox:0, oy:0 }); r.paint(id => id === p.id ? '#1E94D0' : null, { alpha:.75, sel:p.id }); r.raise(p.id, .05); r.flyTo(placeCam(p), 1700); }
}
function drag3(r) {
  let d = null; const c = r.c; c.addEventListener('pointerdown', e => { d = { x:e.clientX, y:e.clientY, yaw:r.cam.yaw, pitch:r.cam.pitch, go:0 }; });
  addEventListener('pointermove', e => { if (!d) { if (e.target === c && $('#mapslot[data-mode=atlas]')) { const b = c.getBoundingClientRect(), id = r.pick(e.clientX - b.left, e.clientY - b.top); c.style.cursor = id ? 'pointer' : 'grab'; atlasHover(id); } return; } const dx = e.clientX - d.x, dy = e.clientY - d.y; if (!d.go && Math.hypot(dx, dy) < 6) return; if (!d.go) { d.go = 1; try { c.setPointerCapture(e.pointerId); } catch (x) {} } if (r.cam.pitch > 86 && ui.view === 'flat') return; r.view({ yaw:Math.max(-60, Math.min(60, d.yaw - dx * .16)), pitch:e.pointerType === 'touch' ? d.pitch : Math.max(22, Math.min(84, d.pitch + dy * .16)) }); });
  addEventListener('pointerup', e => { if (d && !d.go && e.target === c) { const b = c.getBoundingClientRect(), id = r.pick(e.clientX - b.left, e.clientY - b.top), m = $('#mapslot')?.dataset.mode; if (m === 'atlas') atlasPick(id); else if (id) location.hash = '#place-' + id; } d = null; }); addEventListener('pointercancel', () => { d = null; });
}

/* ---- home ---- */
const EPIS = () => { const a = C.shows, main = st.lang === 'ps' ? 'n8' : 'n6', v = a[main].v[0], rest = st.lang === 'ps' ? [['dareez',0],['maw',0],['n6',0],['dareez',1],['n8',1],['doc',1],['debate',1]] : [['maw',0],['n8',0],['dareez',0],['n6',1],['sarkhat',0],['doc',0],['talks',0],['debate',1],['tabasum',0]]; return { main:[main, v], rest:rest.map(([k, i]) => [k, a[k].v[i]]) }; };
const epTitle = (k, v) => k === 'n6' || k === 'n8' ? (st.lang === 'en' ? gdate(v[1]) : adate(new Date(v[1] + 'T12:00Z'))) : st.lang === 'en' ? C.epEn[v[0]] || v[2] : v[2].split('|')[0].replace(/^(سرخط|تبسم|جهان امروز|مناظره آمو|مستند|دریځ|برنامه [^\s]+)\s*[-:–]?\s*/, '').replace(/\s*(Dareez|DarIz|Darez).*$/i, '');
const ep = ([k, v], cls = '') => `<button class="ep ${cls}" data-yt="${v[0]}" data-title="${esc(L(C.showNames[k]) + ': ' + epTitle(k, v))}">${img(`assets/yt/${v[0]}.webp`, '', 'loading="lazy"')}<span><b>${esc(L(C.showNames[k]))}</b><span class="et">${esc(epTitle(k, v))}</span><small>${esc(date(v[1] + 'T12:00Z'))}${C.shows[k].n > 4 ? sep() + esc(T.eps(C.shows[k].n)) : ''}</small></span></button>`;
function home() {
  const lead = byId(C.lead[st.lang]), E = EPIS();
  return header() + `<section class="stage"><div class="wrap">
  <div class="askrow"><form class="askform" data-form="ask"><label for="q">${esc(T.ask)}</label><div class="askline"><input id="q" name="q" autocomplete="off" placeholder="${esc(T.askPh)}" aria-describedby="askn"><button type="button" class="tx mic" data-act="mic">${esc(T.mic)}</button><button class="btn amber">${esc(T.askBtn)}</button></div><span class="vh" id="askn">${esc(T.askNote)}</span><div class="qk">${['hear', 'week', 'tv'].map(k => `<button type="button" class="tx" data-qk="${k}">${esc(T.qk[k])}</button>`).join('')}<button type="button" class="tx micm" data-act="mic">${esc(T.mic)}</button></div></form>
  <div class="have"><span class="lbl">${esc(T.have)}</span><div class="seg">${[[30,T.t30],[120,T.t2],[600,T.t10]].map(b => `<button data-time="${b[0]}">${esc(b[1])}</button>`).join('')}</div></div></div>
  <div class="lower"><article class="lead"><div class="lv quiet" id="lv">${st.light ? '' : img(lead.img, '', 'fetchpriority="high"')}<button class="btn amber lvs" data-act="leadsound">${esc(T.lvSound)}</button><button class="btn amber lvp" data-act="leadplay">${esc(T.lvPlay)} <span class="time">&nbsp;${esc(n('2:59'))}</span></button></div>
  <div class="strap"><p class="when"><time datetime="${lead.d}">${esc(date(lead.d) + sep() + clock(lead.d))}</time> ${placeLinks(lead.p, 3)}</p><h1><a href="#story-${lead.id}">${esc(lead.t)}</a></h1><p class="deck">${esc(L(C.leadDeck))}</p><p class="lvc">${esc(T.lvCap)}</p><div class="acts"><a class="tx on" href="#story-${lead.id}">${esc(T.read)}</a><button class="tx" data-listen="${lead.id}">${esc(T.listen)}</button><button class="tx" data-brief="${lead.id}">${esc(T.short)}</button><button class="tx" data-ask="${esc(lead.t)}">${esc(T.askThis)}</button><button class="tx" data-yt="${E.main[1][0]}" data-title="${esc(L(C.showNames[E.main[0]]) + ': ' + epTitle(...E.main))}">${esc(T.bullet)}</button></div></div></article>
  <section class="tv" id="live" aria-label="${esc(T.live)}"><div class="slot" id="slot"></div><div class="tick" id="tick" role="group" aria-label="${esc(T.today)}"></div>
  <div class="tvin"><h2 id="nowt"></h2><p id="nextt"></p><details class="dubd"${ui.dub ? ' open' : ''}><summary>${esc(T.hear)}</summary><div class="dubs">${C.langs.map(l => `<button lang="${l[0]}" data-dub="${l[0]}" aria-pressed="${l[0] === ui.dub}">${l[1]}</button>`).join('')}</div><button class="tx" id="dubp" data-act="dubp" hidden>${esc(T.dubPlay)}</button><p class="note">${esc(T.dub)}</p></details></div></section></div></div></section>
  <main id="main"><div class="wrap flow">
  <section id="my" class="my">${myHtml()}</section>
  <section id="stories"><h2>${esc(T.stories)}</h2><p class="sub">${esc(T.storiesSub)}</p><div id="feed"></div></section>
  <section id="again"><h2>${esc(T.again)}</h2><p class="sub">${esc(T.againS)}</p><div class="again">${ep(E.main, 'first')}<div class="eps">${E.rest.slice(0, 6).map(e => ep(e)).join('')}</div></div></section>
  <section id="clips"><h2>${esc(T.clipT)}</h2><p class="sub">${esc(T.clipS)}</p><div class="clips">${C.clipRow[st.lang].map(id => clipCard(id, 'home')).join('')}</div></section>
  <section id="files"><h2>${esc(T.filesT)}</h2><p class="sub">${esc(T.filesS)}</p><div class="files">${C.files.map(fileCard).join('')}</div></section>
  <section id="voices"><h2>${esc(T.voicesT)}</h2><p class="sub">${esc(T.voicesS)}</p><div class="voices">${C.voices[st.lang].map(voiceCard).join('')}</div>${janBand()}</section>
  <section id="country"><div class="maph"><div><h2>${esc(T.mapT)}</h2><p class="sub">${esc(T.mapsS)}</p></div><div><label for="pvs">${esc(T.pickYours)}</label><select id="pvs"><option value="">${esc(T.choose)}</option>${provOpts()}</select></div></div>${st.places.length ? `<div class="mine"><b>${esc(T.yours)}</b>${myPlaces()}</div>` : ''}${atlasBody(ui.layer, true, true)}<div class="recent"><h3>${esc(T.recentT)}</h3><ul>${news().filter(s => s.p.length && s.p.length < 4).slice(0, 4).map(s => `<li><b>${placeLinks(s.p, 1)}</b><a href="#story-${s.id}">${esc(s.t)}</a><time>${esc(kdate(s.d) === kdate(ASOF) ? clock(s.d) : date(s.d))}</time></li>`).join('')}</ul></div></section>
  <section id="people"><h2>${esc(T.peopleT)}</h2><p class="sub">${esc(T.peopleS)}</p><div class="faces">${C.people.map((p, i) => { const q = p[1 + LI()], id = 'j-' + p[0]; return `<article class="face">${img(`assets/people/${p[0]}.webp`, q[0], 'loading="lazy"')}<h3><a href="#person-${p[0]}">${esc(q[0])}</a></h3><p>${esc(q[1])}</p><div class="acts"><button class="tx" data-book="${i}">${esc(T.book)}</button><button class="tx${st.follow.includes(id) ? ' on' : ''}" data-follow="${id}" data-label="${esc(X.followJ)}" aria-pressed="${st.follow.includes(id)}">${esc(st.follow.includes(id) ? T.following : X.followJ)}</button></div></article>`; }).join('')}</div><p style="margin:8px 0 14px"><a class="tx" href="https://amu.tv/about-us/" target="_blank" rel="noopener noreferrer">${esc(T.teamAll)}</a></p>${nowPanel()}</section>
  ${dataSection()}
  ${opinionSection()}
  <section class="letter"><div><h2>${esc(T.nlT)}</h2><p class="sub">${esc(T.nlS)}</p><button class="tx" data-act="nl">${esc(T.nlSee)}</button></div><form data-form="letter"><fieldset><legend>${esc(T.nlHow)}</legend><label><input type="radio" name="how" checked> ${esc(T.nlRead)}</label><label><input type="radio" name="how"> ${esc(T.nlHearIt)}</label></fieldset><input type="email" required name="email" aria-label="${esc(T.email)}" placeholder="${esc(T.email)}"><button class="btn">${esc(T.nlB)}</button></form></section>
  </div></main>` + footer();
}
function feed() {
  const all = news(), base = C.grid[st.lang].map(byId).filter(Boolean), themes = tuneThemes(), ex = all.filter(s => s.k === 'ex');
  if (!['all', 'ex'].includes(st.theme) && !themes.includes(st.theme)) st.theme = 'all'; const full = st.theme === 'all' ? [...base, ...all.filter(s => !base.includes(s))] : st.theme === 'ex' ? ex : all.filter(s => s.th === st.theme), k = ui.more ? 60 : 12;
  const list = full.slice(0, k), a = list.findIndex(s => s.img); if (a > 0) list.unshift(list.splice(a, 1)[0]); const c = (t, x) => `<button data-theme="${t}" aria-pressed="${st.theme === t}">${esc(x)}</button>`;
  $('#feed').innerHTML = `<div class="chips">${c('all', T.all)}${c('ex', T.only)}${themes.map(t => c(t, T.th[t])).join('')}</div><div class="grid${ui.more || full.length <= 12 ? " all" : ""}">${list.map((s, i) => card(s, i === 0 && list.length > 4)).join('')}</div>${full.length > 12 ? `<p style="margin-top:14px"><button class="btn" data-act="more">${esc(ui.more ? T.fewer : T.moreSt)}</button></p>` : ''}`;
  if (play && byId(play.id)) { const l = $$(`[data-listen="${play.id}"]`).filter(b => !b.closest('dialog:not([open])')); if (l.length) l.forEach(b => { b.classList.add('on'); b.textContent = T.stop; }); else stopListen(); }
}

/* ---- the TV guide: Amu's own broadcast week. A broadcast day runs from 06:00 to 06:00 in Kabul ---- */
const KT = 4.5 * 36e5, DAY = 864e5, PXM = 3, G0 = Math.floor(Date.parse(G.from + 'T00:00Z') / DAY);
const bday = (t = Date.now()) => Math.floor((t + KT - 6 * 36e5) / DAY), wkd = d => ((d - G0) % 7 + 7) % 7;
const airs = d => G.days[wkd(d)].map((e, i) => { const a = d * DAY + (e.t < 360 ? e.t + 1440 : e.t) * 6e4 - KT; return { ...e, i, d, a, z:a + e.m * 6e4, at:a - (d * DAY + 360 * 6e4 - KT), t:L(G.P[e.p]) }; });
const airing = (t = Date.now()) => airs(bday(t)).find(e => t >= e.a && t < e.z), after = e => airs(e.d)[e.i + 1] || airs(e.d + 1)[0];
const REW = 170 * 6e4, latestOf = e => { const k = G.P[e.p].s; return k && C.shows[k] ? [k, C.shows[k].v[0]] : null; };
const tag = e => e.f === 'l' ? T.tagL : e.f === 'n' ? T.tagN : T.tagR;
function guide(first) {
  const box = $('#rail'); if (!box) return; const today = ui.today = bday(), d = ui.gd ?? today, A = airs(d), start = d < G0 || d > G0 + 6 ? today - wkd(today) : G0;
  $('#gdays').innerHTML = Array.from({ length:7 }, (_, i) => { const q = start + i, D = new Date(q * DAY + 12 * 36e5 - KT); return `<button data-gday="${q}" aria-pressed="${q === d}">${esc(q === today ? T.todayN : st.lang === 'en' ? D.toLocaleDateString('en-GB', { timeZone:'Asia/Kabul', weekday:'short' }) : WD[st.lang][new Date(q * DAY).getUTCDay()])} <small>${esc(st.lang === 'en' ? n(new Date(q * DAY).getUTCDate()) : adate(D))}</small></button>`; }).join('');
  box.style.width = 1440 * PXM + 'px'; box.innerHTML = A.map(e => `<button class="prog k-${G.P[e.p].k}" data-air="${e.i}" style="width:${e.m * PXM - 2}px;inset-inline-start:${e.at / 6e4 * PXM}px"><span class="time">${esc(clock(e.a))}</span><b>${esc(e.t)}</b><small class="t-${e.f}">${esc(tag(e))}${e.ep ? sep() + esc(T.epN(e.ep)) : ''}</small></button>`).join('') + (d === today ? '<span class="nowm" aria-hidden="true"></span><span class="needle" id="needle" aria-hidden="true"><span class="time"></span></span>' : '');
  const c = d === today ? airing() : null; if (ui.gi === null || !A[ui.gi]) ui.gi = c ? c.i : 0; nowLine(); detail(); if (first !== 0) center();
}
/* the whole guide, in its own window */
function guideOpen(d, i) {
  const g = $('#gd'); $$('dialog[open]').forEach(x => x !== g && x.close());
  g.innerHTML = `<section class="dayline" id="guide"><div class="dl-h"><h2>${esc(T.today)}</h2><div class="gdays" id="gdays"></div><span class="gnav"><button class="tx" data-act="gprev">${esc(T.earlier)}</button><button class="tx" data-act="gnext">${esc(T.later)}</button></span></div><div class="railbox" id="railbox"><div class="rail" id="rail"></div></div><div class="dl-f" id="dlf" aria-live="polite"></div><p class="note">${esc(T.wkNote)} ${esc(T.outside_)}</p><div class="gx">${closer()}</div></section>`;
  if (!g.open) g.showModal(); ui.gd = d === undefined || d === bday() ? null : d; ui.gi = i ?? null; guide();
}
/* the coming programmes, rolling under the live screen. It stops under a pointer, when focused, or with its pause button */
function ticker() {
  const b = $('#tick'); if (!b) return; const l = []; let e = airing(); while (e && l.length < 12) { l.push(e); e = after(e); } if (!l.length) return; ui.tk = l[0].a; ui.tkoff ??= still() || st.light;
  const one = h => `<span style="display:flex"${h ? ' aria-hidden="true"' : ''}>${l.map((e, i) => `<button data-tk="${e.d}|${e.i}"${i ? '' : ' class="on"'}${h ? ' tabindex="-1"' : ''}><span class="time">${esc(i ? clock(e.a) : T.now)}</span>${esc(e.t)}</button>`).join('')}</span>`;
  b.classList.toggle('still', !!ui.tkoff); b.style.setProperty('--t', l.length * 5 + 's'); b.innerHTML = `<button class="tkp" data-act="tickp" aria-label="${esc(ui.tkoff ? T.tkGo : T.tkStop)}"><i></i></button><div class="tkw"><div class="tkr">${one()}${one(1)}</div></div><button data-act="guide">${esc(T.guideB)}</button>`;
}
/* the top story's video. It starts silently by itself on a wide screen; on a phone, in the light edition or with data saving on, only when asked */
const LV = { say:(f, ...a) => { const w = $('#lv iframe')?.contentWindow; if (w) w.postMessage(JSON.stringify({ event:'command', func:f, args:a }), '*'); } };
const hushLead = () => { LV.held = 1; LV.kill = LV.state === 2 ? 0 : 1; const b = $('#lv'); if (b && !b.classList.contains('on')) $('iframe', b)?.remove(); else LV.say('pauseVideo'); };
function leadPlay(loud) {
  const b = $('#lv'); if (!b) return; let f = $('iframe', b); LV.held = LV.kill = 0; b.classList.toggle('quiet', !loud); if (loud) { stopListen(); if (P.on && P.v && !P.v.readyState) stopLive(); else if (P.v) P.v.pause(); } if (!f || (loud && !b.classList.contains('on'))) { LV.state = null; LV.muted = !loud; }
  if (f && loud && !b.classList.contains('on')) { f.remove(); f = null; }
  if (f) { if (loud) { LV.say('unMute'); LV.say('setVolume', 100); LV.say('seekTo', 0, true); } return LV.say('playVideo'); }
  f = document.createElement('iframe'); const id = C.leadV; f.title = T.lvCap; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin';
  f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=${loud ? 0 : 1}&loop=1&playlist=${id}&rel=0&playsinline=1&enablejsapi=1`; f.tabIndex = loud ? 0 : -1;
  f.onload = () => { f.contentWindow.postMessage(JSON.stringify({ event:'listening', id:1 }), '*'); if (loud) b.classList.add('on'); }; b.append(f);
}
addEventListener('message', e => { const f = $('#lv iframe'); if (!f || e.source !== f.contentWindow || !/^https:\/\/www\.youtube(-nocookie)?\.com$/.test(e.origin)) return; let m; try { m = JSON.parse(e.data); } catch (x) { return; } const i = m.info, was = LV.state === 1 && LV.muted === false; if (i && typeof i === 'object') { if ('muted' in i) LV.muted = i.muted; }
  const n = m.event === 'onStateChange' ? i : i?.playerState; if (typeof n === 'number' && n !== LV.state) { LV.state = n; if (n === 1) { $('#lv').classList.add('on'); f.tabIndex = 0; if (LV.kill) return LV.say('pauseVideo'); LV.held = 0; } if (n === 2) { LV.kill = 0; if (LV.vis) LV.held = 1; } }
  if (!was && LV.state === 1 && LV.muted === false) { $('#lv').classList.remove('quiet'); LV.held = 0; if (P.on && P.v && !P.v.readyState) stopLive(); else if (P.v) P.v.pause(); if (play) stopListen(); } });
function leadWatch() {
  const b = $('#lv'); if (!b || st.light || still() || innerWidth <= 720 || navigator.connection?.saveData) return;
  const o = new IntersectionObserver(q => { if (!b.isConnected) return o.disconnect(); const on = LV.vis = q[q.length - 1].isIntersecting; if (on && !LV.held && !(P.v && !P.v.paused)) { if (b.classList.contains('quiet')) leadPlay(); } else if (!on) LV.say('pauseVideo'); }, { threshold:.35 }); LV.held = 0; o.observe(b);
}
const center = () => { const b = $('#railbox'), e = $$('.prog', b)[ui.gi]; if (e) b.scrollLeft = (rtl() ? -1 : 1) * Math.max(0, parseFloat(e.style.insetInlineStart) - 90); };
/* the amber line is the moment being watched; the thin white one is now */
function nowLine() {
  if ($('#rail') && ui.today !== undefined && bday() !== ui.today) { if (ui.gd === ui.today) ui.gd = null; if (ui.gd === null) ui.gi = null; return guide(); }
  const now = Date.now(), c = airing(now), x = c && after(c); if (c && $('#tick') && ui.tk !== c.a) ticker(); if ($('#nowt') && c) { $('#nowt').textContent = c.t; $('#nextt').textContent = `${T.next}: ${x.t}${sep()}${clock(x.a)}`; }
  const d = ui.gd ?? bday(), s0 = d * DAY + 6 * 36e5 - KT, px = t => (t - s0) / 6e4 * PXM, N = $('#needle'); $$('#rail .prog').forEach((e, i) => { const a = airs(d)[i]; e.classList.toggle('on', now >= a.a && now < a.z); e.classList.toggle('past', a.z <= now); e.setAttribute('aria-pressed', i === ui.gi); });
  if (c && ui.cur !== c.a && $('#dlf')) { const was = ui.cur; ui.cur = c.a; if (was && d === ui.today) { if (ui.gi === c.i - 1) { ui.gi = c.i; $$('#rail .prog').forEach((e, i) => e.setAttribute('aria-pressed', i === c.i)); } detail(); } }
  if (!N) return; const g = P.on && P.v ? (lag() || 0) * 1000 : 0, at = ui.nd ?? (g > 6e4 ? now - g : now); N.style.insetInlineStart = px(at) + 'px'; $('.time', N).textContent = clock(at); $('#rail .nowm').style.insetInlineStart = px(now) + 'px';
}
function detail() {
  const d = ui.gd ?? bday(), e = airs(d)[ui.gi], b = $('#dlf'); if (!e || !b) return; const now = Date.now(), on = now >= e.a && now < e.z, ep1 = latestOf(e), back = e.a <= now && now - e.a < REW;
  b.innerHTML = `<span class="dt"><b>${esc(e.t)}</b> <span>${esc(clock(e.a))}–${esc(clock(e.z))}${on ? sep() + esc(T.nowOn) : ''}</span></span>${on ? `<button class="btn amber" data-act="golive">${esc(T.watch)}</button>` : ''}${back ? `<button class="tx" data-watch="${e.a}">${esc(T.fromStart)}</button>` : ''}${e.a > now ? `<button class="tx" data-remind="${e.i}">${esc(T.remind)}</button>` : ''}${ep1 ? `<button class="tx" data-yt="${ep1[1][0]}" data-title="${esc(L(C.showNames[ep1[0]]) + ': ' + epTitle(...ep1))}">${esc(T.latestEp)}</button>` : ''}`;
}
function ics(i, d) {
  const e = airs(d)[i], z = t => new Date(t).toISOString().replace(/[-:]|\.\d+/g, ''), q = s => s.replace(/[\\;,]/g, '\\$&');
  down(new Blob([['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Amu TV mock//EN', 'BEGIN:VEVENT', `UID:${e.a}-${e.p}@mock.invalid`, `DTSTAMP:${z(Date.now())}`, `DTSTART:${z(e.a)}`, `DTEND:${z(e.z)}`, `SUMMARY:${q('Amu TV: ' + e.t)}`, 'BEGIN:VALARM', 'TRIGGER:-PT10M', 'ACTION:DISPLAY', `DESCRIPTION:${q(e.t)}`, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n')], { type:'text/calendar' }), `amu-${kdate(e.a)}-${e.p}.ics`); toast(T.icsD);
}
/* drag the amber line back, up to about three hours, to watch from there */
let nd = false; const ndAt = x => { const b = $('#rail').getBoundingClientRect(), k = (rtl() ? b.right - x : x - b.left) / PXM * 6e4, s0 = bday() * DAY + 6 * 36e5 - KT, now = Date.now(); return Math.max(now - REW, s0, Math.min(now, s0 + k)); };
document.addEventListener('pointerdown', e => { if (!e.target.closest?.('#needle')) return; e.preventDefault(); nd = true; try { $('#needle').setPointerCapture(e.pointerId); } catch (x) {} });
document.addEventListener('pointermove', e => { if (nd && $('#needle')) { ui.nd = ndAt(e.clientX); nowLine(); } });
['pointerup', 'pointercancel'].forEach(k => document.addEventListener(k, e => { if (!nd) return; nd = false; const t = ui.nd; ui.nd = null; if (k === 'pointerup' && t) { if (Date.now() - t > 6e4) { outG(); watchAt(t); } else if (P.on) acts.tolive(); } nowLine(); }));
const provOpts = sel => MAP.provinces.slice().sort((a, b) => pname(a).localeCompare(pname(b), st.lang)).map(p => `<option value="${p.id}"${p.id === sel ? ' selected' : ''}>${esc(pname(p))}</option>`).join('');
const myPlaces = () => st.places.length ? `<ul class="plc">${st.places.map(id => { const k = PL.series.bread[id]; return `<li><a href="#place-${id}">${esc(pname(id))}</a><span>${esc(T.latest)}: ${esc(PL.p[id].last ? date(PL.p[id].last * 1000) : T.never)}${sep()}${esc(T.q1)}: ${dec(k[k.length - 1], 0)} ${esc(T.afn)}${sep()}${esc(T.today_)}</span></li>`; }).join('')}</ul>` : `<p class="sub">${esc(T.mapS)}</p>`;

/* ---- the living map ---- */
const RAMP = { river:['#12335F','#17609A','#1E94D0','#6CC6EE','#DDF1FA'], silt:['#2C3A58','#6A5A45','#A67B22','#F0A92A','#FFE2A0'] };
const LAST = PL.months.length - 1;
function val(k, id, t = ui.ti ?? LAST) { const p = PL.p[id], s = PL.series; if (k === 'news') return st.desk.some(d => d.p === id) ? 0 : p.last ? Math.max(0, (ASOF / 1000 - p.last) / 86400) : null; if (k === 'work') { const w = s.wage[id][t], b = s.bread[id][t]; return w && b ? w / b : null; } if (k === 'bread' || k === 'diesel') return s[k][id][t]; if (k === 'hunger') return p.hun; if (k === 'returns') return p.ret; return null; }
function cls(k, v) { if (v === null || v === undefined) return -1; const c = C.layers[k].cuts; let i = c.findIndex(x => k === 'news' ? v <= x : v < x); if (i < 0) i = 4; return k === 'news' || C.layers[k].rev ? 4 - i : i; }
const col = (k, id, t) => { const i = cls(k, val(k, id, t)); return i < 0 ? '#0B1A36' : RAMP[C.layers[k].ramp][i]; };
const ago = v => v === null ? T.never : v < 1 ? T.lastDay : date(ASOF - v * 864e5);
const show = (k, v) => v === null || v === undefined ? T.noData : k === 'news' ? ago(v) : k === 'hunger' ? pct(v) : k === 'returns' ? n(v) : k === 'signal' ? T.sig[v] : dec(v, k === 'work' ? 1 : 0);
const legend = k => { const c = C.layers[k].cuts; if (k === 'signal') return `<span class="leg key">${[2, 1, 4, 3, 0].map(i => `<span><i style="background:${SIGC[i]}"></i>${esc(T.sig[i])}</span>`).join('')}</span>`; if (!c) return ''; const q = RAMP[C.layers[k].ramp], f = v => k === 'hunger' ? pct(v) : n(v), r = k === 'news' || C.layers[k].rev, lab = k === 'news' ? c.slice().reverse().map(v => n(v)) : r ? c.slice().reverse().map(f) : c.map(f); return `<span class="leg"><i style="background:${q[0]}"></i>${lab.map((l, i) => `<em>${l}</em><i style="background:${q[i + 1]}"></i>`).join('')}<small>${esc(k === 'news' ? T.recent + sep() + T.daysAgo : C.layers[k].ramp === 'silt' ? T.harder : '')}</small></span>`; };
const TILES = { faryab:[2,1],jawzjan:[3,1],balkh:[4,1],kunduz:[6,1],takhar:[7,1],badakhshan:[8,1],badghis:[1,2],'sar-e-pul':[3,2],samangan:[5,2],baghlan:[6,2],panjshir:[7,2],nuristan:[8,2],herat:[1,3],ghor:[2,3],bamyan:[4,3],parwan:[5,3],kapisa:[6,3],laghman:[7,3],kunar:[8,3],farah:[1,4],daykundi:[3,4],wardak:[4,4],kabul:[5,4],logar:[6,4],nangarhar:[7,4],nimroz:[1,5],helmand:[2,5],uruzgan:[3,5],ghazni:[4,5],paktia:[5,5],khost:[6,5],kandahar:[2,6],zabul:[3,6],paktika:[5,6] };
/* September 2025. 0 no measurement here, 1 disrupted, 2 near zero, 3 returning (Cloudflare); 4 cut reported by Amu on 17 September, not measured */
const REP = ['kunduz','badakhshan','helmand','nimroz','herat','uruzgan'];
const SIG = { balkh:[[15,22,2],[23,28,1]], takhar:[[16,20,2],[21,28,1]], baghlan:[[17,20,1],[23,28,1]], kandahar:[[17,21,1]], nangarhar:[[19,22,1]], uruzgan:[[19,22,2],[23,28,1]], herat:[[22,25,1]] };
const sigAt = (id, t) => { const d = 14 + t; if (d === 29 || d === 30) return 2; if (d > 30) return 3; return (SIG[id] || []).reduce((a, r) => d >= r[0] && d <= r[1] ? r[2] : a, d >= 17 && d < 29 && REP.includes(id) ? 4 : 0); };
const steps = k => k === 'quakes' ? 11 : k === 'signal' ? 17 : LAST;
const qspan = () => { const [y, m] = PL.months.slice(-12)[ui.ti].split('-').map(Number); return [ui.ti ? Date.UTC(y, m - 1, 1) / 1000 - 16200 : 0, Date.UTC(y, m, 1) / 1000 - 16200]; /* months in Kabul time */ };
const stepName = (k, t) => { if (k === 'signal') { const d = new Date(Date.UTC(2025, 8, 14 + t, 12)); return gdate(d, { day:'numeric', month:'long', year:'numeric' }); } const [y, m] = (k === 'quakes' ? PL.months.slice(-12) : PL.months)[t].split('-'); return gdate(new Date(Date.UTC(+y, m - 1, 12)), { month:'long', year:'numeric' }); };
const SIGC = ['#23406A','#7A6A45','#030812','#1E94D0','#A0592C'];
const lval = (k, id) => k === 'signal' ? sigAt(id, ui.ti) : val(k, id);
const fill = (k, id) => k === 'signal' ? SIGC[sigAt(id, ui.ti)] : k === 'quakes' ? null : k === 'news' && ui.since ? (val(k, id) <= ui.since ? '#6CC6EE' : '#0F2748') : col(k, id);
const lum = f => [1, 3, 5].reduce((a, i) => a + parseInt(f.slice(i, i + 2), 16) * [.3, .59, .11][(i - 1) / 2], 0);
/* the country is framed in the part of the map that the words do not cover */
const shortM = s => st.lang === 'en' ? s.replace(/(Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]+/, '$1') : s;
const atlasCam = () => { const w = innerWidth > 1000, f = ui.view === 'flat', a = $('.atlas .aside'), W = $('#mapslot').clientWidth, spare = w && a ? (a.offsetWidth + 64) / W : 0; return { x:MAP.w / 2, y:MAP.h / 2 + (f ? 0 : 14), d:R3.frame(1000 / (1 - spare) * (w ? 1.03 : 1.13), 763 * (f ? 1.1 : w ? .96 : 1.12)), pitch:f ? 90 : 54, yaw:0, ox:(rtl() ? -1 : 1) * spare * .98, oy:w ? .03 : 0 }; };
function atlasBody(k, keep, home) {
  if (C.layers[k]) ui.layer = k; k = ui.layer; if (st.light && (ui.view === '3d' || ui.view === 'flat')) { ui.was = ui.view; ui.view = 'tiles'; } if (!st.light && ui.was) { ui.view = ui.was; ui.was = null; } const Y = C.layers[k]; if (!keep || ui.ti == null || !Y.time) ui.ti = Y.time ? (k === 'signal' ? 1 : steps(k)) : null;
  const h = home ? 'h3' : 'h1', w = home ? 'div' : 'main'; return `<${w} class="atlas${home ? ' card' : ''}"${home ? '' : ' id="main"'}><div class="stage3" id="mapslot" data-mode="atlas"><div class="marks" id="marks"></div></div>
  <div class="aside"><${h} id="aq">${esc(L(Y.q))}</${h}><p id="ad">${esc(L(Y.d))}</p><div id="aleg">${legend(k)}</div><p class="fine" id="asrc">${srcOf(k)}</p>
   <fieldset class="lay"><legend>${esc(T.layers)}</legend>${Object.keys(C.layers).map(q => `<label><input type="radio" name="layer" value="${q}"${q === k ? ' checked' : ''}><span>${esc(L(C.layers[q].short))}</span></label>`).join('')}</fieldset>
   <div class="row since" id="since"${k === 'news' ? '' : ' hidden'}><span>${esc(T.since)}</span>${[[0,T.sAll],[1,T.s1],[3,T.s3],[7,T.s7]].map(q => `<button class="tx${ui.since === q[0] ? ' on' : ''}" data-since="${q[0]}" aria-pressed="${ui.since === q[0]}">${esc(q[1])}</button>`).join('')}</div></div>
  <div class="views" role="group">${[['3d',T.view3],['flat',T.viewF],['tiles',T.viewT],['list',T.viewL]].map(v => st.light && (v[0] === '3d' || v[0] === 'flat') ? '' : `<button data-view="${v[0]}" aria-pressed="${ui.view === v[0]}">${esc(v[1])}</button>`).join('')}<span class="zz"><button data-act="zin" aria-label="${esc(T.zoomIn)}">+</button><button data-act="zout" aria-label="${esc(T.zoomOut)}">−</button></span></div>
  <div class="tilebox" id="tilebox"></div>
  <aside class="apv" id="apv" aria-live="polite"></aside>
  <div class="tline" id="tline"${Y.time ? '' : ' hidden'}><button class="btn small" data-act="ptime" id="ptime">${esc(T.play)}</button><input type="range" id="trange" min="0" max="${steps(k)}" value="${ui.ti ?? 0}" aria-label="${esc(L(Y.short))}"><output id="tout"></output></div>${home ? `<a class="tx fullm" href="#map-${k}">${esc(T.fullMap)}</a>` : ''}</${w}>`;
}
const atlas = (k, keep) => header() + atlasBody(k, keep, false) + footer();
const srcOf = k => k === 'signal' ? `${esc(T.src)}: <a href="${esc(C.layers[k].url)}" target="_blank" rel="noopener noreferrer">Cloudflare</a>${sep()}<a href="https://amu.tv/200292/" target="_blank" rel="noopener noreferrer">Amu</a>${sep()}RFE/RL. <button class="lk" data-act="pic">${esc(T.pic)}</button>` : `${esc(T.src)}: <a href="${esc(C.layers[k].url)}" target="_blank" rel="noopener noreferrer">${esc(C.layers[k].src)}</a>${['bread', 'work', 'diesel'].includes(k) ? sep() + `<span id="adate">${esc(stepName(k, ui.ti ?? LAST))}</span>` : ''}. <button class="lk" data-act="pic">${esc(T.pic)}</button>`;
function atlasPaint() {
  if (!$('.atlas')) return; const k = ui.layer, Y = C.layers[k], wide = innerWidth > 1000; if (Y.time) { $('#tout').textContent = stepName(k, ui.ti); if ($('#adate')) $('#adate').textContent = stepName(k, ui.ti); $('#trange').value = ui.ti; $('#trange').setAttribute('aria-valuetext', stepName(k, ui.ti)); }
  const [from, to] = k === 'quakes' ? qspan() : [0, 0], box = $('#tilebox'), mode = ui.view, flat = mode === 'tiles' || mode === 'list'; $('.atlas').dataset.view = mode; const noteS = k === 'signal' ? T.sigNote(14 + ui.ti) : ''; if (k === 'signal') $('#ad').innerHTML = `${esc(noteS)}<br><span class="fine">${esc(L(Y.d))}</span>`;
  if (k === 'quakes' && flat || mode === 'list') box.innerHTML = k === 'quakes' ? `<table><thead><tr><th>${esc(T.when)}</th><th>${esc(T.mag)}</th><th>${esc(T.where)}</th></tr></thead><tbody>${PL.q.slice().reverse().filter(q => q[4] >= from && q[4] < to).map(q => { const id = near(q[0], q[1]); return `<tr><td>${esc(date(q[4] * 1000))}</td><td>${dec(q[2])}</td><td>${id ? `<a href="#place-${id}">${esc(pname(id))}</a>` : esc(T.outside)}</td></tr>`; }).join('')}</tbody></table>` : `<table><thead><tr><th>${esc(T.choose)}</th><th>${esc(L(Y.short))}</th></tr></thead><tbody>${MAP.provinces.slice().sort((a, b) => pname(a).localeCompare(pname(b), st.lang)).map(p => `<tr><td><a href="#place-${p.id}">${esc(pname(p))}</a></td><td><i style="background:${fill(k, p.id)}"></i>${esc(show(k, lval(k, p.id)))}</td></tr>`).join('')}</tbody></table>`;
  else if (mode === 'tiles') box.innerHTML = `<div class="tiles">${MAP.provinces.map(p => { const f = fill(k, p.id), [x, y] = TILES[p.id], c = lum(f); return `<button data-pv="${p.id}" style="grid-area:${y}/${x};background:${f};color:${c > 105 ? '#06122A' : '#FFFFFF'}" aria-pressed="${ui.sel === p.id}" aria-label="${esc(pname(p) + sep() + show(k, lval(k, p.id)))}"><b>${esc(pname(p))}</b>${k === 'signal' && !wide ? '' : `<span>${esc(shortM(show(k, lval(k, p.id))))}</span>`}</button>`; }).join('')}</div>`; else box.innerHTML = '';
  if (R3 && !flat) { R3.dim = k === 'signal' && ui.ti >= 15 && ui.ti <= 16 ? .3 : 1;
    R3.paint(id => fill(k, id), { alpha:.94, sel:ui.sel, line:k === 'signal' ? 'rgba(244,247,247,.22)' : 'rgba(6,18,42,.78)', marks:k === 'quakes' ? PL.q.filter(q => q[4] < to).map(q => ({ x:q[0], y:q[1], r:Math.pow(q[2] - 3.2, 1.7) * 3.4, c:q[4] >= from ? '#FF4A5E' : '#FFE2A0', a:q[4] >= from ? .8 : .26, s:'#FFE2A0' })) : [], });
    $('#marks').innerHTML = k === 'quakes' && !ui.sel ? '' : MAP.provinces.filter(p => wide || p.id === ui.sel || p.area > 9000).map(p => { const v = lval(k, p.id), t = k === 'signal' ? '' : k === 'news' ? (v !== null && v < 1.01 ? T.lastDay : ago(v)) : show(k, v); return `<span class="lb${p.id === ui.sel ? ' sel' : ''}${lum(fill(k, p.id) || '#000000') > 150 ? ' dk' : ''}" data-p="${p.id}" data-k="${p.id === ui.sel ? 1e9 : p.area}"><b>${esc(pname(p))}</b>${t && k !== 'quakes' ? `<i>${esc(t)}</i>` : ''}</span>`; }).join(''); R3.draw(); }
  atlasPanel();
}
const hitC = document.createElement('canvas').getContext('2d'), hitP = MAP.provinces.map(p => [p.id, new Path2D(p.d)]);
const near = (x, y) => (hitP.find(p => hitC.isPointInPath(p[1], x, y)) || [null])[0];
function atlasPanel() {
  const e = $('#apv'), id = ui.sel; if (!e) return; if (!id) { e.innerHTML = `<p class="fine">${esc(ui.view === 'tiles' || ui.view === 'list' ? T.mapS : T.turn)}</p><div class="tours">${tourLinks()}</div>`; return; } const k = ui.layer, p = PL.p[id], v = lval(k, id);
  e.innerHTML = `<h2>${esc(pname(id))}</h2>${k === 'quakes' ? '' : `<p class="pv1"><b>${esc(show(k, v))}</b> ${C.layers[k].u ? esc(L(C.layers[k].u)) : ''}</p>`}<div id="apn"></div><div class="row"><a class="btn amber" href="#place-${id}">${esc(T.openPlace(pname(id)))}</a><button class="tx" data-act="unpick">${esc(T.seeAll)}</button></div>`;
  const own = st.desk.filter(d => d.p === id).slice(-1)[0]; archive(st.lang).then(a => { const b = $('#apn'), i = p.s[st.lang].find(j => a[j].p.length < 5); if (b && ui.sel === id) b.innerHTML = (own ? `<p><b>${esc(X.yours)}</b><br>${esc(own.t)}</p>` : '') + (i !== undefined ? `<p><span class="fine">${esc(T.latestIn)}${sep()}${esc(date(a[i].d * 1000))}</span><br>${esc(a[i].t)}</p>` : ''); }).catch(() => {});
}
function atlasPick(id) { ui.sel = ui.sel === id ? null : id; const p = ui.sel && prov(ui.sel); atlasPaint(); if (R3 && (ui.view === '3d' || ui.view === 'flat')) { R3.raise(p ? p.id : null, .05); const w = innerWidth > 1000, cam = atlasCam(), card = w ? ($('.apv')?.offsetWidth || 0) / $('#mapslot').clientWidth : 0, d = p && Math.max(1.5, Math.min(3, Math.sqrt(p.area) / 62)); R3.flyTo(p ? { ...cam, ox:cam.ox - (rtl() ? -1 : 1) * card * .55, x:p.x, y:p.y, d:w ? d + .5 : d + .9, pitch:ui.view === 'flat' ? 90 : 46, oy:w ? .2 : 0 } : cam, 1300); } }
let hov = null; function atlasHover(id) { if (hov === id) return; hov = id; $$('.lb.hov').forEach(e => e.classList.remove('hov')); if (id) $(`.lb[data-p="${id}"]`)?.classList.add('hov'); }
let tT = null; const stopTime = () => { clearInterval(tT); tT = null; const b = $('#ptime'); if (b) b.textContent = T.play; };
function playTime() { if (tT) return stopTime(); if (ui.ti >= steps(ui.layer)) ui.ti = 0; $('#ptime').textContent = T.pause; atlasPaint(); tT = setInterval(() => { if (!$('.atlas') || ui.ti >= steps(ui.layer)) return stopTime(); ui.ti++; atlasPaint(); }, ui.layer === 'signal' ? 1400 : ui.layer === 'quakes' ? 1100 : 650); }
function setLayer(k) { stopTime(); ui.layer = k; const Y = C.layers[k]; ui.ti = Y.time ? (k === 'signal' ? 1 : steps(k)) : null; const full = $('main.atlas'); if (full && !ui.tour) { history.replaceState(history.state, '', '#map-' + k); document.title = L(Y.q) + ' | Amu'; } else if (!full) $('.fullm').href = '#map-' + k; $('#aq').textContent = L(Y.q); $('#ad').textContent = L(Y.d); $('#aleg').innerHTML = legend(k); $('#asrc').innerHTML = srcOf(k); $('#since').hidden = k !== 'news'; $('#tline').hidden = !Y.time; if (Y.time) $('#trange').max = steps(k); atlasPaint(); }
async function sharePic() {
  const k = ui.layer, Y = C.layers[k], c = document.createElement('canvas'), W = c.width = 1080, H = c.height = 1080, x = c.getContext('2d'); x.fillStyle = '#06122A'; x.fillRect(0, 0, W, H); const F = '"Red Hat Display",Estedad,Arial,sans-serif'; await document.fonts.load('700 60px "Red Hat Display"').catch(() => {}); x.direction = T.dir; x.textAlign = 'start'; const sx = rtl() ? W - 60 : 60;
  const K = 960 / MAP.w; x.save(); x.translate(60, 250); x.scale(K, K); MAP.provinces.forEach(p => { const q = new Path2D(p.d); x.fillStyle = fill(k, p.id) || '#12335F'; x.fill(q); x.strokeStyle = '#06122A'; x.lineWidth = 1.4; x.stroke(q); }); if (k === 'quakes') { const [from, to] = qspan(); PL.q.filter(q => q[4] < to).forEach(q => { x.globalAlpha = q[4] >= from ? .6 : .2; x.fillStyle = '#FFE2A0'; x.beginPath(); x.arc(q[0], q[1], Math.pow(q[2] - 3.2, 1.7) * 3.4, 0, 7); x.fill(); x.globalAlpha = 1; }); } x.restore();
  x.fillStyle = '#FFFFFF'; x.font = `700 58px ${F}`; const w = L(Y.q).split(' '), lines = ['']; w.forEach(q => { const t = (lines[lines.length - 1] + ' ' + q).trim(); if (x.measureText(t).width > W - 120) lines.push(q); else lines[lines.length - 1] = t; }); lines.slice(0, 3).forEach((l, i) => x.fillText(l, sx, 110 + i * 70));
  x.font = `400 26px ${F}`; x.fillStyle = '#FFC24D'; x.fillText(`${T.src}: ${Y.src}${Y.time ? sep() + stepName(k, ui.ti) : ''}`, sx, 1025, W - 60 - 128 - 90); const m = new Image(); m.src = 'assets/amu-mark-white.svg'; await m.decode().catch(() => {}); try { x.drawImage(m, rtl() ? 60 : W - 60 - 128, 950, 128, 90); c.toBlob(b => { down(b, `map-${k}.png`); toast(T.picDone); }); } catch (e) { toast(T.liveOff); }
}
const down = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };

/* ---- one page for every province ---- */
const archive = l => js(`js/archive-${l}.js`).then(() => window.AMU_ARCHIVE[l]);
const placeCam = p => { const w = innerWidth > 1000; return { x:p.x, y:p.y, d:Math.max(1.7, Math.min(3.2, Math.sqrt(p.area) / 55)), pitch:40, yaw:rtl() ? 12 : -12, ox:w ? (rtl() ? -.3 : .3) : 0, oy:w ? -.05 : -.1 }; };
const med = (k, t) => { const v = MAP.provinces.map(p => val(k, p.id, t)).filter(q => q !== null).sort((a, b) => a - b); return v.length % 2 ? v[(v.length - 1) / 2] : (v[v.length / 2 - 1] + v[v.length / 2]) / 2; };
function chart(k, id, b) {
  const get = i => PL.months.map((m, t) => val(k, i, t)), a = get(id), m = PL.months.map((q, t) => med(k, t)), o = b ? get(b) : null, all = [...a, ...m, ...(o || [])].filter(v => v !== null), lo = Math.min(...all), hi = Math.max(...all), pad = (hi - lo) * .12 || 1, W = 520, H = 170, xx = t => (rtl() ? LAST - t : t) / LAST * W, y = v => H - 8 - (v - lo + pad) / (hi - lo + 2 * pad) * (H - 16), path = s => s.reduce((d, v, t) => v === null ? d : d + (d && s[t - 1] !== null ? 'L' : 'M') + xx(t).toFixed(1) + ' ' + y(v).toFixed(1), '');
  return `<figure class="ch" data-ch="${k}" data-a="${id}" data-b="${b || ''}"><figcaption>${esc({ bread:T.q1, work:T.q2, diesel:T.q3 }[k])}</figcaption><p class="big"><b>${dec(a[LAST], k === 'work' ? 1 : 0)}</b> ${esc(k === 'work' ? T.kgBread : T.afn)}</p><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${esc(`${pname(id)}: ${stepName('x', 0)} ${dec(a[0])}, ${stepName('x', LAST)} ${dec(a[LAST])}${o ? `. ${pname(b)}: ${dec(o[0])}, ${dec(o[LAST])}` : ''}`)}"><path class="m" d="${path(m)}"/>${o ? `<path class="o" d="${path(o)}"/>` : ''}<path class="a" d="${path(a)}"/><line class="cur" x1="${xx(LAST)}" x2="${xx(LAST)}" y1="0" y2="${H}"/></svg><input class="cr" type="range" min="0" max="${LAST}" value="${LAST}" aria-label="${esc({ bread:T.q1, work:T.q2, diesel:T.q3 }[k] + sep() + T.month)}"><p class="rd" data-rd aria-live="polite">${rd(k, id, b, LAST)}</p></figure>`;
}
const rd = (k, id, b, t) => `<span>${esc(stepName('x', t))}</span><span class="ka">${esc(pname(id))} <b>${esc(show(k, val(k, id, t)))}</b></span>${b ? `<span class="ko">${esc(pname(b))} <b>${esc(show(k, val(k, b, t)))}</b></span>` : ''}<span class="km">${esc(T.median)} <b>${esc(show(k, med(k, t)))}</b></span>`;
function placePage(id) {
  const p = prov(id), F = PL.p[id]; if (!p) return home(); const qs = PL.q.filter(q => near(q[0], q[1]) === id || Math.hypot(q[0] - p.x, q[1] - p.y) < 46).sort((a, b) => b[4] - a[4]), keep = st.places.includes(id);
  return header() + `<section class="plh"><div class="stage3" id="mapslot" data-mode="place" data-p="${id}">${st.light ? '' : '<img class="flat" src="assets/relief-night.webp" alt="">'}</div><div class="wrap"><div class="strap"><h1>${esc(pname(p))}</h1><p class="nb">${esc(T.near)}: ${placeLinks(F.nb, 9)}</p><div class="row"><button class="btn amber" data-place="${id}" aria-pressed="${keep}">${esc(keep ? T.dropPlace : T.addPlace)}</button><a class="tx" href="#map">${esc(T.openMap)}</a></div></div></div></section>
  <main class="wrap flow place" id="main"><section><div class="shx"><h2>${esc(T.facts)}</h2><p class="sub"><label for="cmp">${esc(T.compare)}</label> <select id="cmp"><option value="">${esc(T.nobody)}</option>${provOpts()}</select></p></div><div class="charts" id="charts">${['bread', 'work', 'diesel'].map(k => chart(k, id)).join('')}</div><p class="fine">${esc(T.src)}: <a href="${C.layers.bread.url}" target="_blank" rel="noopener noreferrer">WFP</a>${sep()}${esc(T.today_)}</p>
  <div class="facts"><p><b>${pct(F.hun)}</b> ${esc(T.hungerL)} <small>IPC</small></p><p><b>${n(F.ret)}</b> ${esc(T.retL)} <small>UNHCR</small></p><p><b>${n(qs.length)}</b> ${esc(qs.length ? T.quakes : T.noQuakes)} <small>USGS${qs.length ? sep() + esc(T.mag) + ' ' + dec(Math.max(...qs.map(q => q[2]))) : ''}</small></p></div>${(l => Object.keys(l).length ? `<p class="deskp">${Object.entries(l).map(([k, v]) => esc(T.deskP(tname(k), n(v)))).join('<br>')}</p>` : '')(st.desk.filter(d => d.p === id).reduce((a, d) => { for (const k in d.c || {}) a[k] = (a[k] || 0) + d.c[k]; return a; }, {}))}</section>
  <section><div class="shx"><h2>${esc(T.told)}</h2><p class="sub">${F.s[st.lang].length ? esc(T.toldS) : ''}</p></div><div id="plist"><p>${esc(T.loading)}</p></div></section></main>` + footer();
}
function placeList(id) { const own = st.desk.filter(d => d.p === id).slice(-2).reverse(); archive(st.lang).then(a => { const e = $('#plist'); if (!e || !location.hash.endsWith(id)) return; const l = PL.p[id].s[st.lang].map(i => a[i]); e.innerHTML = `<ol class="plist">${own.map(d => `<li><time>${esc(X.yours)}</time><div><h3>${esc(d.t)}</h3></div></li>`).join('')}${l.map(s => { const k = S.find(q => q.lang === st.lang && q.t === s.t), u = k ? '#story-' + k.id : s.u; return `<li><time>${esc(date(s.d * 1000))}</time><div><h3><a href="${esc(u)}"${k ? '' : ' target="_blank" rel="noopener noreferrer"'}>${esc(s.t)}</a></h3><p>${esc(cut(s.b[0] || '', 230))}</p></div></li>`; }).join('')}</ol>${l.length || own.length ? '' : `<p>${esc(T.none)}</p>`}`; }).catch(() => { const e = $('#plist'); if (e) e.innerHTML = `<p>${esc(T.none)}</p>`; }); }

/* ---- data and the newsroom desk ---- */
const right = id => C.rights.find(r => r[0] === id), tval = id => (right(id)?.[1] || 0) + (st.track[id] || 0), tname = id => right(id) ? L(right(id)[2]) : L(C.trackers.find(t => t.id === id).t);
const trackIds = () => [...C.rights.map(r => r[0]), ...C.trackers.map(t => t.id).filter(k => !right(k))];
const trackers = () => trackIds().map(id => `<li data-t="${id}"><button data-track="${id}"><b>${right(id) || st.track[id] ? n(right(id)?.[1] ?? st.track[id]) + (right(id)?.[3] || '') : ''}</b><span>${esc(tname(id))}${st.track[id] ? ` (${right(id) ? '+' + n(st.track[id]) + ' ' : ''}${esc(T.newCount)})` : right(id) ? '' : `<small>${esc(T.tkPend)}</small>`}</span></button></li>`).join('');
function dataSection() {
  return `<section id="data"><h2>${esc(T.dataT)}</h2><p class="sub">${esc(T.dataS)}</p><div class="mvb">${moves()}</div><div id="trend">${trends()}</div><div class="figs">${C.figures.map(f => { const m = Math.max(...f.bars.map(b => b[1])); return `<div class="fig"><div class="n">${f.suf ? pct(f.n) : n(f.n)}</div><p>${esc(L(f.t))}</p><div class="bars" aria-hidden="true">${f.bars.map(b => `<div><b>${dec(b[1])}</b><i style="height:${Math.round(b[1] / m * 34)}px"></i><span>${esc(st.lang === 'en' ? b[0] : String(b[0]).split('–').map(m => C.months[m] ? C.months[m][LI() - 1] : n(m)).join('–'))}</span></div>`).join('')}</div>${f.cmp ? `<p class="src">${esc(L(f.cmp))}</p>` : ''}<p class="src"><a href="#story-${f.s}">${esc(T.source)}</a> (${esc(f.src)})</p></div>`; }).join('')}</div>
  <div class="two"><div class="panel"><h3>${esc(T.rightsT)}</h3><p class="sub">${esc(T.rightsS)} <a href="https://amu.tv/human-rights-violations-by-taliban/" target="_blank" rel="noopener noreferrer">${esc(T.rightsL)}</a></p><ul class="trk" id="trk">${trackers()}</ul></div><div class="panel"><h3>${esc(T.surveyT)}</h3><p class="sub">${esc(T.surveyS)}</p><ul class="sv">${C.survey.map(v => `<li><b>${pct(v[0])}</b><span>${esc(v[1 + LI()])}</span><i style="--v:${v[0]}%"></i></li>`).join('')}</ul><p style="margin-top:18px"><button class="tx" data-yt="3iujoeGlNcg" data-title="${esc(T.surveyT)}">${esc(T.fullSurvey)}</button></p><p class="fine" style="margin-top:14px">${esc(T.svNext)}</p></div></div>
  <div class="desk" id="desk"><div><h2>${esc(T.deskT)}</h2><p class="sub">${esc(T.deskS)}</p><textarea id="rep" aria-label="${esc(T.deskT)}">${esc(C.deskSample[st.lang])}</textarea><button class="btn amber" data-act="readrep">${esc(T.deskBtn)}</button></div><div class="dout" id="dout" aria-live="polite"></div></div></section>`;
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
  o.innerHTML = ks.length ? `<h4>${esc(T.found)}</h4><dl>${r.p ? `<dt>${esc(X.prov)}</dt><dd>${esc(pname(r.p))}</dd>` : ''}${ks.map(k => { const q = r.p ? st.desk.filter(d => d.p === r.p).reduce((a, d) => a + ((d.c || {})[k] || 0), 0) : 0, ar = rtl() ? '←' : '→'; return `<dt>${esc(tname(k) + sep() + T.whole)}</dt><dd>${n(tval(k))} ${ar} ${n(tval(k) + r.c[k])}</dd>${r.p ? `<dt>${esc(tname(k) + sep() + pname(r.p))} (${esc(T.newCount)})</dt><dd>${n(q)} ${ar} ${n(q + r.c[k])}</dd>` : ''}`; }).join('')}</dl><p class="sub">${esc(T.byYear)}</p><div class="row"><button class="btn amber" data-act="approve">${esc(T.approve)}</button><button class="tx" data-act="reject">${esc(T.reject)}</button></div>` : `<p>${esc(T.deskNone)}</p>`;
}
function approve() {
  const r = ui.rep; if (!r) return; for (const k in r.c) st.track[k] = (st.track[k] || 0) + r.c[k];
  if (r.p) st.desk.push({ p:r.p, t:(/^\s*\[/.test(r.t) ? '' : T.exTag + ' ') + r.t.slice(0, 260), c:r.c }); save(); ui.rep = null;
  $('#trk').innerHTML = trackers(); Object.keys(r.c).forEach(k => $(`[data-t="${k}"]`)?.classList.add('up'));
  $('#dout').innerHTML = `<h4>${esc(T.published)}</h4>${r.p ? `<button class="btn amber" data-act="seemap" data-p="${r.p}">${esc(X.seeMap)}</button>` : ''}`;
}

/* ---- story ---- */
function story(id) {
  const s = byId(id); if (!s) return home();
  const rel = S.filter(x => x.lang === s.lang && x.id !== id).map(x => ({ x, k:(x.th === s.th ? 2 : 0) + (x.k === 'op' && s.k === 'op' ? 3 : 0) + x.p.filter(p => s.p.includes(p)).length })).sort((a, b) => b.k - a.k).map(o => o.x), who = Object.keys(C.byline).find(p => bylined(s, p)), files = C.files.filter(f => inFile(s, f.id));
  const bare = !s.img || st.light;
  return header() + `<div class="pbar" aria-hidden="true"><i></i></div><main class="article" id="main"><a class="tx" href="#home">${esc(T.back)}</a>${bare ? '' : `<div class="hero">${img(s.img)}</div>`}<div class="strap${bare ? ' solo' : ''}">${s.k === 'ex' || s.k === 'op' ? `<p class="kick">${esc(s.k === 'ex' ? T.only : T.opinionBy)}</p>` : ''}<h1>${esc(s.t)}</h1><div class="acts"><button class="tx" data-listen="${id}">${esc(T.listen)}</button>${C.storyClip[id] ? `<button class="tx" data-clip="${C.storyClip[id]}" data-l="home">${esc(T.watchClip)}</button>` : ''}<button class="tx" data-brief="${id}">${esc(T.short)}</button><button class="tx" data-ask="${esc(s.t)}">${esc(T.askThis)}</button></div></div>
  <div class="body"><div class="txt" id="txt">${s.b.map((p, i) => `<p data-i="${i}">${esc(p)}</p>`).join('')}</div>
  <aside><h2>${esc(T.words)}</h2><dl class="know"><dt>${esc(T.pub)}</dt><dd>${esc(date(s.d) + sep() + clock(s.d))}</dd>${s.a ? `<dt>${esc(T.by)}</dt><dd>${who ? `<a class="byf" href="#person-${who}">${img(`assets/people/${who}.webp`, '')}<span>${esc(s.a)}</span></a>` : esc(s.a)}</dd>` : ''}${files.length ? `<dt>${esc(T.fileOf)}</dt><dd>${files.map(f => `<a href="#file-${f.id}">${esc(L(f.t))}</a>`).join(sep())}</dd>` : ''}<dt>${esc(T.filed)}</dt><dd>${esc(T.th[s.th] || '')}</dd>${s.p.length ? `<dt>${esc(T.where)}</dt><dd>${placeLinks(s.p, 9)}${where(s.p)}</dd>` : ''}<dt>${esc(T.sources)}</dt><dd><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(T.orig)}</a></dd>${s.k === 'op' ? '' : `<dt>${esc(T.howK)}</dt><dd>${esc(T.howKx)}</dd>`}</dl><h2>${esc(T.related)}</h2>${rel.slice(0, 5).map(r => `<a class="r" href="#story-${r.id}">${esc(r.t)}</a>`).join('')}</aside></div><section class="more10"><h2>${esc(T.moreSame)}</h2><ol>${rel.slice(5, 15).map(r => `<li><a href="#story-${r.id}">${esc(r.t)}</a><span>${esc(T.th[r.th] || '')}${sep()}${esc(date(r.d))}</span></li>`).join('')}</ol></section></main>` + footer();
}
const where = ps => `<svg class="where" viewBox="-6 -6 ${MAP.w + 12} ${MAP.h + 12}" aria-hidden="true">${MAP.provinces.map(p => `<path d="${p.d}" class="${ps.includes(p.id) ? 'in' : ''}"/>`).join('')}</svg>`;

/* ---- listen: uses a voice on this computer if it has one, otherwise the text advances on its own ---- */
const voiceFor = l => (window.speechSynthesis ? speechSynthesis.getVoices() : []).find(v => v.lang.toLowerCase().startsWith(l) && v.localService !== false);
let play = null;
function stopListen() { if (!play) return; clearTimeout(play.t); play = null; AUD.pause(); if (P.v) P.v.volume = 1; $('#dubp') && ($('#dubp').textContent = T.dubPlay); if (window.speechSynthesis) speechSynthesis.cancel(); $$('.say').forEach(e => e.classList.remove('say')); $$('[data-listen].on').forEach(e => { e.classList.remove('on'); e.textContent = T.listen; }); $$('.voice .bar i').forEach(e => { e.style.transition = 'none'; e.style.width = 0; }); }
const ms = (t, l) => Math.max(2500, t.split(/\s+/).length * (l === 'en' ? 380 : 430));
function speak(text, lang, done) {
  const v = voiceFor(lang), me = play; if (!me) return; let once = false; const end = () => { if (!once && play === me) { once = true; done(); } };
  if (!v) { me.t = setTimeout(end, ms(text, lang)); return; }
  const u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; let began = 0; u.onstart = () => { began = 1; }; u.onend = () => { if (began) end(); else u.onerror(); }; u.onerror = () => { if (play === me && !once) me.t = setTimeout(end, ms(text, lang)); }; me.u = u; speechSynthesis.speak(u);
}
function listen(id, btn) {
  if (play && play.id === id) return stopListen(); stopListen(); hushLive(); const s = byId(id), parts = [s.t, ...s.b]; play = { id };
  $$(`[data-listen="${id}"]`).forEach(b => { b.classList.add('on'); b.textContent = T.stop; });
  const say = i => { $$('.say').forEach(e => e.classList.remove('say')); const el = location.hash === '#story-' + id && $(`#txt [data-i="${i - 1}"]`); if (el) { el.classList.add('say'); el.scrollIntoView({ block:'center', behavior:still() ? 'instant' : 'smooth' }); } };
  const aloud = () => { if (!voiceFor(s.lang)) toast(T.noVoice); let i = 0; const step = () => { if (i >= parts.length) return stopListen(); say(i); speak(parts[i++], s.lang, step); }; step(); };
  if (!AU[id]) return aloud(); const len = parts.slice(0, AU[id][1]).map(p => p.length), sum = len.reduce((a, b) => a + b, 0); let was = 0;
  clip(id, bad => { if (bad) return aloud(); stopListen(); toast(T.rest); }, f => { let i = 0, c = len[0]; while (c / sum < f && i < len.length - 1) c += len[++i]; if (i !== was) { was = i; say(i); } });
}
function voice(i, el) {
  const id = 'v' + i, k = `v-${st.lang}-${i}`; if (play && play.id === id) return stopListen(); stopListen(); hushLive(); const v = C.voices[st.lang][i], b = $('.bar i', el); play = { id };
  const run = t => { b.style.transition = 'none'; b.style.width = 0; void b.offsetWidth; b.style.transition = `width ${t}ms linear`; b.style.width = '100%'; }, aloud = () => { if (!voiceFor(st.lang)) toast(T.noVoice); run(ms(v.q, st.lang)); speak(v.q, st.lang, stopListen); };
  if (!AU[k]) return aloud(); run(secs(k) * 1000); clip(k, bad => bad ? aloud() : stopListen());
}

/* ---- briefing: full-screen story reel cut to the time the viewer has ---- */
let br = null;
function brief(slides, title) {
  stopListen(); const d = $('#brief'); br = { slides, i:0, el:0, on:true, last:performance.now(), title };
  d.innerHTML = `<div class="bf"><div class="segs">${slides.map(() => '<i><b></b></i>').join('')}</div><div class="bfh"><span>${esc(title)}</span><span class="row"><button class="tx" data-br="prev">${esc(T.prevS)}</button><button class="tx" data-br="toggle">${esc(T.pause)}</button><button class="tx" data-br="next">${esc(T.nextS)}</button><button class="tx" data-br="close">${esc(T.close)}</button></span></div><div id="bslide"></div></div>`;
  if (!d.open) d.showModal(); slide(); const me = br, tick = t => { if (br !== me) return; if (br.on) { br.el += t - br.last; const s = br.slides[br.i], f = Math.min(1, br.el / s.ms); $$('.segs b', d)[br.i].style.width = f * 100 + '%'; const k = Math.min(s.parts.length - 1, Math.floor(f * s.parts.length)); if (k !== br.k) { br.k = k; $('#bp').textContent = s.parts[k]; } if (f >= 1) move(1); } br.last = t; requestAnimationFrame(tick); }; requestAnimationFrame(tick);
}
function slide() { const s = br.slides[br.i]; br.el = 0; br.k = 0; $$('#brief .segs b').forEach((b, i) => b.style.width = i < br.i ? '100%' : 0); const old = $('#brief .bf>img'); if (old) old.remove(); if (s.img && !st.light) $('#brief .bf').insertAdjacentHTML('afterbegin', img(s.img)); $('#bslide').innerHTML = `<div class="strap"><h2>${esc(s.t)}</h2><p id="bp">${esc(s.parts[0])}</p>${s.id ? `<div class="acts"><a class="tx" href="#story-${s.id}">${esc(T.read)}</a></div>` : ''}</div>`; }
function move(d) { if (!br) return; const i = br.i + d; if (i >= br.slides.length) return $('#brief').close(); br.i = Math.max(0, i); slide(); }
const cut = (t, m) => { if (t.length <= m) return t; const e = Math.max(...['. ', '؟ ', '.” '].map(x => t.lastIndexOf(x, m))); return e > m * .4 ? t.slice(0, e + 1) : t.slice(0, t.lastIndexOf(' ', m)) + '…'; };
function timeBrief(sec) { const c = { 30:[4,1], 60:[6,1], 120:[8,1], 600:[12,5] }[sec], ids = [C.lead[st.lang], ...C.grid[st.lang]].slice(0, c[0]); brief(ids.map(byId).filter(Boolean).map(s => ({ id:s.id, t:s.t, img:s.img, ms:sec * 1000 / c[0], parts:s.b.slice(0, c[1]).map(p => cut(p, sec === 30 ? 240 : 260)) })), T.brief + ': ' + { 30:T.t30, 60:T.qk.min, 120:T.t2, 600:T.t10 }[sec]); }
function shortOf(id) { const s = byId(id); brief(s.b.slice(0, 3).map(p => ({ id, t:s.t, img:s.img, ms:10000, parts:[cut(p, 230)] })), T.short); }

/* ---- Ask Amu: finds and quotes passages from the stories on this device. It never writes text of its own. ---- */
const STOP = new Set('still getting get much now anyone province provinces ولایت ولایات ولایتونه the a an of in on at to for is are was were be been do does did what who whom whose why how when where which and or not it its this that these those with from by about as has have had will would can could should i me my you your we our they their he she his her happening happened happen going latest news story week today month now tell say says said afghanistan afghan afghans taliban amu در به از که این آن را با برای است هست بود شد شده می و یا چه چی چرا چگونه کی کجا خبر خبرها هفته امروز افغانستان طالبان آمو ها های وضعیت می‌گویند می‌شود په د له چې دا هغه او یا څه څنګه ولې چېرته دی ده دي شو شوي سره ته یې کې خبرونه اوونۍ نن وايي وایي افغانستان'.split(' '));
const SYN = { programme:['program','wfp'], economy:['economic','growth','gdp'], slowing:['growth','slow'], university:['universities','education'], school:['education','universities'], women:['girls','female'], returnees:['return','refugees','deported'], journalist:['media','rsf'], snow:['roads','snowfall'], اقتصاد:['اقتصادی','اقتصادي','رشد'], دانشگاه:['دانشگاه‌ها','دانشجو'], پوهنتون:['پوهنتونونه','پوهنتونونو'], ښځو:['ښځې','نجونو'], کارگران:['کارگر','کارگران'], برېښنا:['برق'] };
const norm = t => t.toLowerCase().replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/[ًٌٍَُِّْ]/g, '');
const stem = w => /^[a-z]/.test(w) && w.length > 4 ? w.replace(/(ational|ations|ation|ions|ion|ings|ing|ies|ied|ed|es|e|s|y)$/, '') : w.replace(/‌?(ها|های|هایی)$/, '');
const STOPN = new Set([...STOP].map(norm));
const toks = t => norm(t).split(/[^\p{L}\p{N}‌]+/u).filter(w => w.length > 1 && !STOPN.has(w)).map(stem);
/* the archive of province stories joins the full stories, so Ask Amu can search both */
const CORPUS = {}; const corpus = l => { const a = (window.AMU_ARCHIVE || {})[l], k = l + (a ? 1 : 0); if (CORPUS[k]) return CORPUS[k]; const own = S.filter(s => s.lang === l && s.k !== 'op'), have = new Set(own.map(s => s.t)); return CORPUS[k] = [...own, ...(a || []).filter(s => !have.has(s.t)).map(s => ({ t:s.t, b:s.b, d:s.d * 1000, url:s.u, p:s.p, pm:s.p }))].map(s => ({ s, t:new Set(toks(s.t)), b:s.b.map(p => new Set(toks(p))) })); };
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
/* one conversation: figures come from the map's own data through fixed sentences, words come from Amu's stories */
const qLang = q => /[ټډړږښځڅېۍګ]/.test(q) ? 'ps' : /[\u0600-\u06ff]/.test(q) ? (st.lang === 'en' ? 'fa' : st.lang) : /[a-z]/i.test(q) ? 'en' : st.lang;
const inLang = (l, f) => { const o = [st.lang, T, X]; st.lang = l; T = C.ui[l]; X = C.extra[l]; try { return f(); } finally { [st.lang, T, X] = o; } };
const FIGK = ['bread', 'diesel', 'work', 'hunger', 'returns', 'quakes'], quakesOf = id => { const p = prov(id); return PL.q.filter(q => near(q[0], q[1]) === id || Math.hypot(q[0] - p.x, q[1] - p.y) < 46); };
function figAnswer(q, f) {
  const say = C.say[st.lang], raw = norm(q), p = f ? f.p : MAP.provinces.filter(x => spell(x.id).some(a => named(raw, norm(a)) >= 0)).map(x => x.id)[0] || '', pv = p ? spell(p).flatMap(toks) : []; let k = f ? f.k : FIGK.find(t => C.topics[t].test(q));
  if (!k && p && ui.topic && !toks(q).some(w => !pv.includes(w) && !/^(چطور|چگونه)$/.test(w))) k = ui.topic;
  if (!k) {
    const c = Object.keys(C.countWords).find(t => C.countWords[t].test(q)); if (c) return { x:[say.count(tname(c), n(tval(c)) + (right(c)?.[3] || ''))], link:['#home', 'data', T.source] };
    if (C.tvWords.test(q) && !/food|غذا|خوړو|جهانی|نړیوال|nuclear|هسته/i.test(q)) { const a = airing(), b = after(a); return { x:[say.tv(a.t, b.t + sep() + clock(b.a)), (l => l.length ? l : evening(bday() + 1))(evening().filter(e => e.a > Date.now())).map(e => clock(e.a) + ' ' + e.t).join(sep())].filter(Boolean), link:['#home', 'guide', T.today] }; }
    return null;
  }
  const at = p ? pname(p) : say.all; let x;
  if (k === 'returns') x = p ? [say.returns(at, n(PL.p[p].ret))] : [say.retAll]; else if (k === 'quakes') { const l = p ? quakesOf(p) : PL.q; x = [l.length ? say.quakes(p ? at : say.land, n(l.length), dec(Math.max(...l.map(q => q[2])))) : at + ': ' + T.noQuakes]; }
  else if (k === 'hunger') { const v = p ? PL.p[p].hun : med('hunger'); if (v === null) return null; x = [say.hunger(at, pct(v))]; }
  else { const g = t => p ? val(k, p, t) : med(k, t), d = c => { const v = Math.round((g(LAST) - g(LAST - c)) * 10) / 10; return v ? (v > 0 ? T.trUp : T.trDown)(dec(Math.abs(v))) : T.trSame; }; if (g(LAST) === null) return null; x = [say[k](at, dec(g(LAST)))]; if (g(LAST - 1) !== null && g(LAST - 12) !== null) x.push(say.cmp(d(1), d(12))); }
  return { x, k, p, map:'#map-' + k, src:C.layers[k].src };
}
function answerHtml(o) {
  const F = o.fig, a = o.a, first = a && a.find(x => x.s.id), chips = [], P2 = [...st.places, 'kabul', 'kandahar', 'herat', 'nangarhar'].filter((x, i, l) => x !== (F?.p || o.p) && l.indexOf(x) === i);
  if (F && F.k) { P2.slice(0, 2).forEach(p => chips.push(`<button data-fig="${F.k}|${p}|${st.lang}">${esc(T.askAnd(pname(p)))}</button>`)); if (F.p) chips.push(`<button data-fig="${F.k}||${st.lang}">${esc(T.askWhole)}</button>`); } else if (o.p) ['bread', 'work', 'hunger'].forEach(k => chips.push(`<button data-fig="${k}|${o.p}|${st.lang}">${esc(L(C.layers[k].short) + ': ' + pname(o.p))}</button>`));
  return `<div class="qa" lang="${st.lang}" dir="${T.dir}">${F ? `<div class="figa"><small>${esc(F.link && F.link[1] === 'guide' ? L({ en:'From the programme guide', fa:'از جدول برنامه‌ها', ps:'د خپرونو له مهالویش' }) : T.askFig)}${F.src ? sep() + esc(F.src) : ''}</small>${F.x.map(x => `<p>${esc(x)}</p>`).join('')}${F.map ? `<a class="tx" href="${F.map}">${esc(T.askMap)}</a>` : `<a class="tx" href="${F.link[0]}" data-go="${F.link[1]}">${esc(F.link[2])}</a>`}</div>` : ''}${a ? `<h3>${esc(T.askFrom(a.length))}</h3><div class="ans">${a.map(x => `<blockquote><p>${esc(x.q)}</p><footer><a ${href(x.s)}>${esc(x.s.t)}</a> <time>${esc(date(x.s.d))}</time></footer></blockquote>`).join('')}</div>` : F ? '' : `<p class="empty">${esc(T.askEmpty)}</p>`}${first || chips.length ? `<div class="chips fol">${first && AU[first.s.id] ? `<button data-listen="${first.s.id}">${esc(T.listen)}</button>` : ''}${first ? `<button data-brief="${first.s.id}">${esc(T.askShort)}</button>` : ''}${o.p ? `<a href="#place-${o.p}">${esc(T.openPlace(pname(o.p)))}</a>` : ''}${chips.join('')}</div>` : ''}</div>`;
}
async function askOpen(q, f) {
  stopListen(); const d = $('#ask'), l = f ? f.l || st.lang : q ? qLang(q) : st.lang; if (q) { try { await Promise.race([archive(l), new Promise(r => setTimeout(r, 3500))]); } catch (e) {} } ui.thread ||= [];
  const top = q ? inLang(l, () => { const fig = figAnswer(q, f), raw = norm(q), p = f ? f.p : MAP.provinces.filter(x => spell(x.id).some(a => named(raw, norm(a)) >= 0)).map(x => x.id)[0] || ''; if (fig) ui.topic = fig.k || null; let a = f || fig && !fig.k ? null : askAmu(q); if (fig && a) { a = a.filter(x => C.topics[fig.k].test(x.s.t + ' ' + x.q)).slice(0, 2); if (!a.length) a = null; } return { q, l, fig, p, a }; }) : null, past = ui.thread.slice(); if (top) { ui.thread.unshift(top); ui.thread = ui.thread.slice(0, 6); } const N = corpus(st.lang).length;
  d.innerHTML = `<div class="sh"><div class="row"><h2 id="askh">${esc(T.askTitle)}</h2><span class="row">${ui.thread.length ? `<button class="tx" data-act="askclear">${esc(T.again_)}</button>` : ''}<button class="tx" data-close>${esc(T.close)}</button></span></div><form class="askline" data-form="ask2"><input name="q" aria-label="${esc(T.askTitle)}" value="" placeholder="${esc(ui.thread.length ? T.askPh2 : T.askPh)}" autocomplete="off"><button type="button" class="tx mic" data-act="mic">${esc(T.mic)}</button><button class="btn amber">${esc(T.askBtn)}</button></form></div><div class="sb">${top ? `<p class="asked" tabindex="-1"><small>${esc(T.askPrev)}</small>${esc(q)}</p>${inLang(l, () => answerHtml(top))}` : ''}${past.length ? past.map(o => `<details class="past"><summary>${esc(o.q)}</summary>${inLang(o.l, () => answerHtml(o))}</details>`).join('') : ''}<h3>${esc(T.tryAsk)}</h3><div class="sug">${C.asks[st.lang].map(x => `<button data-ask="${esc(x)}">${esc(x)}</button>`).join('')}</div><p class="fine">${esc(T.askNote)} ${esc(T.askHow)} ${esc(T.askN(N))}</p></div>`;
  if (!d.open) d.showModal(); d.scrollTop = 0; if (!q) $('input', d).focus(); else $('.asked', d).focus({ preventScroll:true });
}
async function mic() {
  const R = window.SpeechRecognition || window.webkitSpeechRecognition, l = { en:'en-US', fa:'fa-IR', ps:'ps-AF' }[st.lang];
  /* only a model that runs on this device: the ordinary browser service would send the voice to another company */
  try { if (!R || !R.available || await R.available({ langs:[l], processLocally:true }) !== 'available') throw 0; const r = new R(); r.lang = l; r.processLocally = true; r.onresult = e => askOpen(e.results[0][0].transcript); r.onerror = () => toast(T.micNo); r.start(); toast(T.micOn); } catch (e) { toast(T.micNo); }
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
  e.innerHTML = `<div class="scr">${P.on ? '' : `<button class="cover" data-act="golive">${st.light ? '' : `<img src="assets/yt/${C.shows[st.lang === 'ps' ? 'n8' : 'n6'].v[0][0]}.webp" alt="">`}<span class="onair">${esc(T.onair)}</span><span class="btn amber">${esc(T.watch)}</span></button>`}<p class="snd">${esc(T.soundOn)}</p><p class="err">${esc(T.liveOff)}</p>${cap}</div><div class="ctl"><button data-act="lplay" id="lplay">${esc(T.pause)}</button><button data-act="lmute" id="lmute">${esc(T.mute)}</button><input type="range" id="scrub" step="10" min="0" max="1000" value="1000" aria-label="${esc(T.liveS)}"><output id="lat"></output><button class="gol" data-act="tolive" id="tolive">${esc(T.toLive)}</button><button data-act="lsound" aria-pressed="${P.sound}">${esc(T.sound)}</button><button data-act="lsave" aria-pressed="${P.save}">${esc(T.save)}</button><button class="x" data-act="lclose">${esc(T.shut)}</button></div>`;
  if (keep) $('.scr', e).prepend(keep); e.classList.toggle('on', P.on); e.classList.toggle('sound', P.sound); e.classList.toggle('bad', P.err); if (P.on) tick();
}
/* the player sits in the page's live section when it is on screen, and in the corner when it is not */
function homePlayer() { const s = $('#slot'), e = P.el, was = P.v && !P.v.paused; if (s) { if (e.parentNode !== s) s.append(e); } else if (e.parentNode !== document.body) document.body.append(e); e.hidden = !s && !P.on; dressPlayer(); if (was && P.v.paused) P.v.play().catch(() => {}); dockCheck(); }
function dockCheck() { const s = $('#slot'), r = s && s.getBoundingClientRect(); P.el.classList.toggle('mini', P.on && (!s || r.bottom < 90 || r.top > innerHeight - 60)); }
async function startLive() {
  if (P.err) stopLive(); stopListen(); if (P.on && P.v) { P.v.play().catch(() => {}); return; } P.on = true; P.err = false; P.frag = null; const v = P.v = document.createElement('video'); v.playsInline = true; v.setAttribute('aria-label', T.live); v.addEventListener('timeupdate', tick); v.addEventListener('play', hushLead); ['play', 'pause', 'volumechange'].forEach(k => v.addEventListener(k, tick)); dressPlayer(); P.el.hidden = false; dockCheck();
  const bad = () => { P.err = true; P.el.classList.add('bad'); };
  try { await js('js/hls.min.js'); } catch (e) {}
  if (P.v !== v) return;
  if (window.Hls && Hls.isSupported()) { const h = P.hls = new Hls({ maxBufferLength:20, backBufferLength:20, capLevelToPlayerSize:true, startLevel:P.save ? 0 : -1, manifestLoadPolicy:{ default:{ maxTimeToFirstByteMs:8000, maxLoadTimeMs:10000, timeoutRetry:null, errorRetry:null } } }); let t = 0; h.on(Hls.Events.ERROR, (_, d) => { if (!d.fatal) return; if (/^manifest/.test(d.details)) { if (t++ < 1) setTimeout(() => P.hls === h && h.loadSource(LIVE), 1500); else bad(); return; } if (d.type === 'mediaError' && t++ < 2) h.recoverMediaError(); else if (d.type === 'networkError' && t++ < 3) setTimeout(() => P.hls === h && h.startLoad(), 1500); else bad(); }); let first = 1; h.on(Hls.Events.MANIFEST_PARSED, () => { low(); if (!play && !$('#book.film[open]')) v.play().catch(tick); else tick(); }); h.on(Hls.Events.FRAG_CHANGED, (_, d) => { P.frag = d.frag; t = 0; if (P.err) { P.err = false; P.el.classList.remove('bad'); } if (first) { first = 0; const g = lag(); if (P.want) { seekAt(P.want); P.want = 0; } else if (g > 60) v.currentTime += g - 30; } }); h.loadSource(LIVE); h.attachMedia(v); }
  else if (v.canPlayType('application/vnd.apple.mpegurl')) { v.src = LIVE; v.onerror = bad; v.play().catch(tick); } else bad();
}
const low = () => { const h = P.hls; if (!h || !h.levels.length) return; const i = h.levels.reduce((a, l, k, all) => l.bitrate < all[a].bitrate ? k : a, 0); h.nextLevel = P.save || P.sound ? i : -1; };
const seekAt = t => { const r = seek(), g = lag() || 0; if (r) P.v.currentTime = Math.max(r[0] + 5, P.v.currentTime + g - Math.max(30, (Date.now() - t) / 1000)); tick(); };
function watchAt(t) { stopListen(); if (P.on && P.v && P.frag && !P.err) { seekAt(t); P.v.play().catch(() => {}); } else { if (P.err) stopLive(); P.want = t; startLive(); } dockCheck(); setTimeout(nowLine, 900); }
function stopLive() { if (P.hls) P.hls.destroy(); P.hls = null; if (P.v) { P.v.pause(); P.v.removeAttribute('src'); P.v.load(); P.v.remove(); } P.v = null; P.want = 0; P.on = false; P.sound = false; P.err = false; homePlayer(); }
const stamp = f => f && +(/-(\d{9,})\.ts/.exec(f.relurl || f.url || '') || [])[1];
const lag = () => { const h = P.hls, f = P.frag, d = f && h && h.levels[f.level] && h.levels[f.level].details; if (!d || !d.fragments.length) return null; const a = stamp(d.fragments[d.fragments.length - 1]), b = stamp(f); return a && b ? Math.max(0, a - b + f.duration - (P.v.currentTime - f.start)) : null; };
const seek = () => { const L0 = P.hls && P.hls.levels, d = L0 && (L0[P.hls.currentLevel] || L0[P.hls.loadLevel] || {}).details; if (d && d.fragments.length) return [d.fragments[0].start, d.edge]; const s = P.v && P.v.seekable; return s && s.length && isFinite(s.end(s.length - 1)) ? [s.start(0), s.end(s.length - 1)] : null; };
function tick() {
  if (!P.on || !$('#lat')) return; const r = seek(), v = P.v; $('#lplay').textContent = v.paused ? T.play : T.pause; $('#lmute').textContent = v.muted ? T.unmute : T.mute; if (!r) { $('#lat').textContent = T.loading; return; }
  const g = lag(), behind = g === null ? Math.max(0, r[1] - v.currentTime) : g, live = behind < 60, s = $('#scrub'); if (document.activeElement !== s || !s.matches(':active')) s.value = live ? 1000 : Math.max(0, 1 - behind / (r[1] - r[0])) * 1000; s.style.setProperty('--f', s.value / 10 + '%');
  const when = clock(Date.now() - behind * 1000); $('#lat').textContent = live ? T.onair : when; s.setAttribute('aria-valuetext', live ? T.onair : T.kabul + ' ' + when); P.el.classList.toggle('behind', !live); if (!nd && $('#needle') && Math.abs(behind - (P.shown || 0)) > 20) { P.shown = behind; nowLine(); }
}
const liveAt = r => { const h = P.hls && P.hls.liveSyncPosition; return h && h < r[1] ? h : r[1] - 20; };
const caption = () => { const c = $('#dcap'); if (!c) return; c.hidden = !ui.dub; if (!ui.dub) return; const a = C.captions[ui.dub]; ui.capi = (ui.capi ?? -1) + 1; c.lang = ui.dub; c.dir = ['fa', 'ps', 'ur', 'ar'].includes(ui.dub) ? 'rtl' : 'ltr'; c.textContent = ({ fa:'[زیرنویس نمایشی] ', ps:'[نمایشي لیکنه] ' }[ui.dub] || '[Demo caption] ') + a[ui.capi % a.length]; };
const ytl = id => `<a class="tx" href="https://www.youtube.com/watch?v=${encodeURIComponent(id)}" target="_blank" rel="noopener noreferrer">${L({ en:'Open on YouTube', fa:'باز کردن در یوتیوب', ps:'په یوټیوب کې خلاص کړئ' })}</a>`;
function episode(id, title, list) {
  stopListen(); hushLive(); const d = $('#book'), me = epBy(id), more = me && !list ? C.shows[me[0]].v.filter(v => v[0] !== id).map(v => [me[0], v]).slice(0, 3) : []; if (more.length < 3 && me && !list) more.push(...EPIS().rest.filter(x => x[1][0] !== id && x[0] !== me[0]).slice(0, 3 - more.length)); d.className = 'box film';
  d.innerHTML = `<div><div class="yt"><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0${list ? '&playlist=' + list.map(encodeURIComponent).join(',') : ''}" title="${esc(title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div><div class="row"><h2>${esc(title)}</h2>${ytl(id)}${closer()}</div>${more.length ? `<div class="mlt"><h3>${esc(T.watchNext)}</h3><div>${more.map(x => ep(x)).join('')}</div></div>` : ''}</div>`; if (!d.open) d.showModal(); d.scrollTop = 0;
}

/* ---- pocket edition: ten stories in one small file that opens with no connection ---- */
function pocket() {
  const ids = [C.lead[st.lang], ...C.grid[st.lang]].map(byId).filter(Boolean).slice(0, 10), h = `<!doctype html><html lang="${st.lang}" dir="${T.dir}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Amu ${esc(date(ASOF))}</title><style>body{font:18px/1.7 Arial,Tahoma,sans-serif;max-width:38em;margin:0 auto;padding:16px;background:#fff;color:#0b1a22}h1{font-size:28px}h2{font-size:22px;line-height:1.4;margin:0}summary{padding:14px 0;border-top:1px solid #bbb;cursor:pointer}summary h2{display:inline}</style><h1>Amu</h1><p>${esc(date(ASOF))}. ${esc(T.poc)}</p>${ids.map(s => `<details><summary><h2>${esc(s.t)}</h2></summary><p>${esc(date(s.d))}${s.p.length ? sep() + esc(s.p.map(pname).join(sep())) : ''}</p>${s.b.map(p => `<p>${esc(p)}</p>`).join('')}<p>${esc(s.url)}</p></details>`).join('')}<h2 style="margin-top:32px">${esc(T.mirB)}</h2><ul>${T.ways.map(w => `<li>${esc(w)}</li>`).join('')}</ul></html>`, b = new Blob([h], { type:'text/html' });
  down(b, `${kdate(ASOF)}.html`); toast(T.pocketD(Math.round(b.size / 1024)));
}

/* ---- small forms ---- */
function box(html) { const d = $('#book'); d.innerHTML = html; if (!d.open) d.showModal(); }
const closer = () => `<button type="button" class="tx" data-close>${esc(T.close)}</button>`;
function book(i) {
  const q = C.people[i][1 + LI()], days0 = [1, 2, 3, 4].map(k => new Date(Date.now() + k * 864e5)); const dayName = d => st.lang === 'en' ? d.toLocaleDateString('en-GB', { timeZone:'Asia/Kabul', weekday:'long', day:'numeric', month:'short' }) : WD[st.lang][new Date(+d + 4.5 * 36e5).getUTCDay()] + ' ' + adate(d), days = days0.map(dayName);
  box(`<form data-form="book"><h2>${esc(T.bookT)} ${esc(q[0])}</h2><fieldset><legend>${esc(T.pickDay)}</legend><div class="opts">${days.map((d, k) => `<label><input type="radio" name="d" value="${esc(d)}" ${k ? '' : 'checked'}><span>${esc(d)}</span></label>`).join('')}</div></fieldset><fieldset><legend>${esc(T.pickTime)}</legend><div class="opts">${[17, 17.0834, 17.1667, 19.5, 19.5834].map((h, k) => `<label><input type="radio" name="t" value="${hhmm(h)}" ${k ? '' : 'checked'}><span class="time">${hhmm(h)}</span></label>`).join('')}</div></fieldset><fieldset><label for="bt">${esc(T.topic)}</label><input id="bt" type="text" name="topic" required></fieldset><fieldset><label for="bn">${esc(T.name)}</label><input id="bn" type="text" name="name" required></fieldset><p class="sub">${esc(T.bookNote)} ${esc(T.safe)}</p><div class="row"><button class="btn amber">${esc(T.confirm)}</button>${closer()}</div></form>`);
}
function sendForm(kind) { const h = { voice:T.voiceSend, opinion:T.opB, claim:T.factB, seeing:T.send, jan:C.ent[st.lang].janB }[kind]; box(`<form data-form="send"><h2>${esc(h)}</h2><fieldset><label for="sm">${esc(X.formT)}</label><textarea id="sm" required style="height:150px;padding:12px 14px"></textarea>${kind === 'claim' ? `<label for="sl" style="display:block;margin-top:14px">${esc(T.linkL)}</label><input id="sl" type="text" inputmode="url">` : ''}</fieldset>${kind === 'opinion' ? `<p class="sub">${esc(T.opsS)}</p>` : ''}<div class="row"><button class="btn amber">${esc(X.formB)}</button>${closer()}</div></form>`); }
const doneBox = (h, p) => box(`<div><h2>${esc(h)}</h2><p class="sub">${esc(p)}</p><div class="row">${closer()}</div></div>`);

/* ---- big story mode ---- */
const LIVEPOST = () => { const f = C.big.more.slice(0, ui.big).map((m, i) => [hhmm(dayH(kabul())), ...m, i === ui.big - 1]).reverse(); return [...f, ...C.big.feed.map(p => [hhmm((kabul() - p[0] / 60 + 24) % 24), ...p.slice(1), false])]; };
const posts = () => LIVEPOST().map(p => `<article class="post ${p[2]}${p[4] ? ' new' : ''}"><header>${esc(pname(prov(p[1])))}. <b>${esc(T[p[2]])}</b></header><p>${esc(L(p[3]))}</p></article>`).join('');
function big() {
  const b = C.big, s = L(b.s); return `<div class="bigm">${header()}<div class="bigbar"><div class="wrap"><span>${esc(T.bigBar)}</span><a class="tx" href="#home">${esc(T.bigBack)}</a></div></div><main class="wrap bigg" id="main"><section><div class="pinl">${esc(T.bigPin)}</div><div class="bigp">${img(pic(s))}<div><h1>${esc(L(b.t))}</h1><p>${esc(L(b.d))}</p><div class="acts"><a class="tx on" href="#story-${s}">${esc(T.read)}</a><button class="tx" data-brief="${s}">${esc(T.short)}</button><button class="tx" data-act="bighear">${esc(T.bigHear)}</button>${(e => `<button class="tx" data-yt="${e[1][0]}" data-title="${esc(L(C.showNames[e[0]]) + ': ' + epTitle(...e))}">${esc(T.bullet)}</button>`)(EPIS().main)}</div></div></div><div class="caught"><h2>${esc(T.caught)}</h2><p class="fine">${esc(T.bigEd)}</p><ol>${L(b.pts).map(p => `<li>${esc(p)}</li>`).join('')}</ol></div></section>
  <section><div class="slot" id="slot" style="margin-bottom:26px"></div><h2 style="font-size:26px;margin-bottom:12px">${esc(T.incoming)}</h2><p class="fine" style="margin-bottom:14px">${esc(T.bigDemo)}</p><div class="row" style="margin-bottom:18px"><button class="btn amber" data-act="post" ${ui.big >= b.more.length ? 'hidden' : ''}>${esc(T.newPost)}</button><button class="tx" data-send="seeing">${esc(T.send)}</button></div><div id="posts" aria-live="polite">${posts()}</div></section></main>${footer()}</div>`;
}

/* ---- entertainment ---- */
const mixB = id => `<button class="tx" data-mix="${id}" aria-pressed="${st.mix.includes(id)}">${esc(st.mix.includes(id) ? T.inMix : T.addMix)}</button>`, epm = x => `<div class="epm">${ep(x)}${mixB(x[1][0])}</div>`;
const allEps = () => Object.entries(C.shows).flatMap(([k, s]) => s.v.map(v => [k, v])), epBy = id => allEps().find(x => x[1][0] === id);
const mixHtml = () => { const M = C.entMore[st.lang], l = st.mix.map(epBy).filter(Boolean); return `<h2>${esc(M.list)}</h2><p class="sub">${esc(C.ent[st.lang].s)}</p>${l.length ? `<ol class="mixl">${l.map(x => `<li><span>${esc(L(C.showNames[x[0]]))}</span> ${esc(epTitle(...x))}</li>`).join('')}</ol><button class="btn amber" data-act="mixplay">${esc(M.listB)}</button>` : `<p class="fine">${esc(T.mixE)}</p>`}`; };
const votesHtml = () => [0, 1, 2, 3, 4].sort((a, b) => (st.votes[b] || 0) - (st.votes[a] || 0)).map((i, r) => `<li><button data-vote="${i}"><span class="k">${n(r + 1)}</span><span>${esc(C.ent[st.lang].song.replace(']', ' ' + n(i + 1) + ']'))}</span><span class="k" data-vn="${i}">${st.votes[i] ? '+' + n(st.votes[i]) : ''}</span></button></li>`).join('');
function ent() {
  const e = C.ent[st.lang], M = C.entMore[st.lang], V = C.shows, song = ['village', V.village.v[0]], today = p => { const l = airs(bday()).filter(x => G.P[x.p].k === p); return l.length ? l.map(x => `<span class="time">${esc(clock(x.a))}</span>`).join(sep()) : ''; };
  const cult = S.filter(s => s.lang === st.lang && s.th === 'culture').sort((a, b) => b.ts - a.ts).slice(0, 4), ids = ['music', 'talk', 'culture', 'drama', 'comedy'];
  return `<div class="entp">${header()}<main id="main"><section class="enth"><div><h1>${esc(e.h)}</h1><p>${esc(e.s)}</p><div class="row"><button class="btn amber" data-yt="${song[1][0]}" data-title="${esc(L(C.showNames.village) + ': ' + epTitle(...song))}">${esc(T.watch1)}</button><button class="tx" data-act="golive">${esc(T.watch)}</button></div></div>${img(pic('en127'))}</section>
  <nav class="entn" aria-label="${esc(M.cat)}"><div class="wrap">${e.nav.map((t, i) => `<a href="#entertainment" data-go="e-${ids[i]}">${esc(t)}</a>`).join('')}</div></nav><div class="wrap flow">
  <section id="e-music"><h2>${esc(e.nav[0])}</h2><p class="sub">${esc(M.now)}: ${today('music')}</p><div class="again song"><div>${ep(song, 'first')}<p class="fine">${esc(T.pickSong)}</p>${mixB(song[1][0])}</div><div><h3>${esc(e.vote)}</h3><p class="sub">${esc(e.voteS)}</p><ol class="votes" id="votes">${votesHtml()}</ol></div></div><div class="cuts">${[['village', V.village.v[1]], ['eid', V.eid.v[0]], ['eid', V.eid.v[1]]].map(epm).join('')}</div></section>
  <section id="mix" class="mix">${mixHtml()}</section>
  <section id="e-talk"><h2>${esc(M.talk)}</h2><div class="cuts">${[['tabasum', 0], ['dareez', 0], ['maw', 0], ['talks', 0], ['debate', 0], [st.lang === 'ps' ? 'janp' : 'jan', 0]].map(([k, i]) => epm([k, V[k].v[i]])).join('')}</div><div class="jan" style="margin-top:40px"><h2>${esc(e.jan)}</h2><p>${esc(e.janS)}</p><button class="btn amber" data-act="record">${esc(e.janB)}</button></div></section>
  <section id="e-culture"><h2>${esc(M.cult)}</h2><div class="grid" style="margin-top:24px">${cult.map(s => card(s)).join('')}</div><div class="cuts">${epm(['life', V.life.v[0]])}</div></section>
  <section class="again picst"><div>${st.light ? '' : img(pic('en128'))}</div><div><h2>${esc(T.picT)}</h2><p class="lead2">${esc(T.picX)}</p><p class="does row"><a class="tx" href="#story-${st.lang === 'en' ? 'en128' : 'fa233'}"${st.lang === 'ps' ? ' hreflang="fa"' : ''}>${esc(T.read)}${st.lang === 'ps' ? ' (دري)' : ''}</a><button class="tx" data-clip="beNkw-GkrLw" data-l="home">${esc(T.watchClip)}</button></p><p class="fine">${esc(T.picS)}</p></div></section>
  <section id="e-drama"><h2>${esc(T.dramaT)}</h2><p class="sub">${esc(T.dramaS)}</p><ul class="drama">${drama()}</ul></section>
  <section id="e-comedy" class="two"><div><h2>${esc(M.com)}</h2><p class="sub">${esc(M.comS)}</p></div><div><h2>${esc(T.kids)}</h2><p class="sub">${esc(L(G.P.kid))}: ${today('kids')}</p></div></section>
  <p class="fine">${esc(T.fromTube)}. ${esc(T.outside_)}</p><p><a class="btn" href="#home">${esc(e.back)}</a></p></div></main>${footer()}</div>`;
}
/* the evening dramas and music from the guide, first showings only */
const drama = () => ['saw', 'osm', 'baba', 'taq', 'mus'].map(p => { const x = G.days.map((d, i) => d.filter(e => e.p === p && e.f === 'n' && e.t >= 1200).map(e => [i, e.t])).flat(), t = x[0] && x[0][1], w = x.map(e => st.lang === 'en' ? ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'][e[0]] : WD[st.lang][(e[0] + 6) % 7]); return x.length ? `<li><b>${esc(L(G.P[p]))}</b><span class="time">${esc(hhmm(t / 60))}</span><span>${esc(x.length === 7 ? T.everyN : w.join(sep()))}</span></li>` : ''; }).join('');

/* ---- spoken clips: made in advance with a computer voice, so they work in every browser ---- */
const AU = window.AMU_AUDIO || {}, TL = window.AMU_TIMELINE, AUD = new Audio(); AUD.preload = 'none';
const dur = s => { s = Math.round(s); return n(Math.floor(s / 60)) + ':' + n(String(s % 60).padStart(2, '0')); }, secs = id => [].concat(AU[id] || 0)[0];
function clip(id, done, onT) {
  const me = play; let over = 0; const fin = bad => { if (over || play !== me) return; over = 1; done(bad); }; AUD.src = `assets/audio/${id}.m4a`; AUD.ontimeupdate = () => { if (play === me && onT) onT(Math.min(1, AUD.currentTime / (AUD.duration || secs(id) || 1))); };
  AUD.onended = () => fin(); AUD.onerror = () => fin(true); AUD.play().catch(e => { if (e.name !== 'AbortError') fin(true); });
}
const hushLive = () => { if (P.v) P.v.pause(); hushLead(); };
/* the car view: large buttons, a queue, and the phone's lock screen */
let Q = null; const headIds = k => [C.lead[st.lang], ...C.grid[st.lang]].filter(id => byId(id) && AU[id]).slice(0, k);
function car(ids, title) { stopListen(); hushLive(); ids = ids.filter(id => AU[id]); if (!ids.length) return; Q = { ids, i:0, title }; const d = $('#car'); carPlay(); if (!d.open) d.showModal(); }
function carDraw() {
  const s = byId(Q.ids[Q.i]); $('#car').innerHTML = `<div class="carp">${s.img ? img(s.img) : ''}<div class="sh1"><h2>${esc(Q.title)}</h2><button class="tx" data-close>${esc(T.close)}</button></div><div class="carn" lang="${s.lang}"><p>${esc(T.carNow)} <span class="time">${n(Q.i + 1)}/${n(Q.ids.length)}</span></p><h3 aria-live="polite">${esc(s.t)}</h3><div class="cprog"><i></i></div><div class="carb"><button data-car="-1">${esc(T.prevS)}</button><button class="btn amber" data-car="0" id="cart">${esc(T.pause)}</button><button data-car="1">${esc(T.nextS)}</button></div><a class="tx" href="#story-${s.id}">${esc(T.read)}</a></div></div><div class="carl"><p class="sub">${esc(T.carS)}</p><ol>${Q.ids.map((id, i) => `<li><button data-cari="${i}" aria-current="${i === Q.i}"><span>${esc(byId(id).t)}</span><span class="time">${dur(secs(id))}</span></button></li>`).join('')}</ol><p class="fine">${esc(T.carNote)}</p></div>`;
}
function carPlay() {
  if (!Q) return; Q.bad = 0; const id = Q.ids[Q.i], s = byId(id), had = $('#car').contains(document.activeElement) && document.activeElement.dataset; play = { car:1 }; carDraw(); if (had) (had.car ? $(`[data-car="${had.car}"]`, $('#car')) : $('#cart'))?.focus({ preventScroll:true });
  clip(id, bad => { if (!bad) return carMove(1); if (Q.bad) return; Q.bad = 1; const b = $('#cart'); if (b) { b.textContent = T.play; b.closest('.carb').insertAdjacentHTML('beforebegin', `<p role="status">${esc(T.badSound)}</p>`); } }, f => { const b = $('#car .cprog i'); if (b) b.style.width = f * 100 + '%'; });
  if ('mediaSession' in navigator) { try { navigator.mediaSession.metadata = new MediaMetadata({ title:s.t, artist:'Amu TV', album:Q.title, artwork:s.img ? [{ src:new URL(s.img, location.href).href }] : [] }); [['play', () => carMove(0)], ['pause', () => carMove(0)], ['nexttrack', () => carMove(1)], ['previoustrack', () => carMove(-1)]].forEach(a => navigator.mediaSession.setActionHandler(...a)); } catch (e) {} }
}
function carMove(k) { if (!Q) return; if (!k) { if (Q.bad) return carPlay(); if (AUD.paused) AUD.play().catch(() => {}); else AUD.pause(); const b = $('#cart'); if (b) b.textContent = AUD.paused ? T.play : T.pause; return; } const i = Q.i + k; if (i >= Q.ids.length) { stopListen(); $('#car').close(); return toast(T.carEnd); } Q.i = Math.max(0, i); carPlay(); }

/* ---- your briefing: chosen on this device from what the reader follows ---- */
const unum = u => (/\/(\d{5,7})/.exec(u || '') || [])[1], fileOf = id => C.files.find(f => f.id === id), inFile = (s, id) => fileOf(id).s[s.lang].includes(s.id) || TL[s.lang][id].some(t => unum(t[2]) === unum(s.url)), bylined = (s, id) => (C.byline[id] || []).some(a => (s.a || '').includes(a)), person = id => C.people.find(p => p[0] === id);
const news = () => S.filter(s => s.lang === st.lang && s.th !== 'bulletin' && s.k !== 'op').sort((a, b) => b.ts - a.ts);
function myList() {
  const all = news(), out = [], add = (s, w) => { if (s && out.length < 5 && !out.some(o => o.s === s)) out.push({ s, w }); };
  const want = [...st.places.map(p => [s => s.p.includes(p), T.whyP(pname(p))]), ...st.follow.map(f => f.startsWith('t-') ? [s => s.th === f.slice(2), T.whyT(T.th[f.slice(2)])] : f.startsWith('j-') ? person(f.slice(2)) && [s => bylined(s, f.slice(2)), T.whyJ(person(f.slice(2))[1 + LI()][0])] : fileOf(f) && [s => inFile(s, f), T.whyF(L(fileOf(f).t))]).filter(Boolean)];
  for (let r = 0; r < 3; r++) want.forEach(([f, w]) => add(all.filter(f)[r], w)); add(byId(C.lead[st.lang]), T.whyLead); C.grid[st.lang].map(byId).forEach(s => add(s && s.th !== 'bulletin' ? s : null, kdate(s.d) === kdate(ASOF) ? T.whyNew : T.th[s.th])); return out;
}
const tuneThemes = () => [...new Set(news().map(s => s.th))];
const myHtml = () => { const l = myList(); return `<div class="myh"><div><h2>${esc(T.myT)}</h2><p class="sub">${esc(T.myS)}</p></div><div class="row"><button class="btn amber" data-act="myhear">${esc(T.myHear)}</button><button class="btn" data-act="myplay">${esc(T.myPlay)}</button></div></div><ol class="myl">${l.map(o => `<li><a href="#story-${o.s.id}">${esc(o.s.t)}</a><span>${esc(o.w)}</span></li>`).join('')}</ol><div class="tune"><b>${esc(T.tune)}</b><div class="chips">${tuneThemes().map(t => `<button data-follow="t-${t}" data-keep aria-pressed="${st.follow.includes('t-' + t)}">${esc(T.th[t])}</button>`).join('')}</div><p class="fine">${esc(T.myMore)}: <a href="#home" data-go="country">${esc(T.map)}</a>${sep()}<a href="#home" data-go="files">${esc(T.files)}</a>${sep()}<a href="#home" data-go="people">${esc(T.people)}</a></p></div>`; };
const myPaint = () => { const e = $('#my'); if (e) e.innerHTML = myHtml(); };
const reel = (ids, title, sec = 11) => brief(ids.map(byId).map(s => ({ id:s.id, t:s.t, img:s.img, ms:sec * 1000, parts:[cut(s.b[0], 250)] })), title);
const missed = () => { const seen = {}; return news().filter(s => s.ts > ASOF - 7 * DAY && !seen[s.th] && (seen[s.th] = 1)).slice(0, 8).map(s => s.id); };

/* ---- the day in short video ---- */
const clipBy = id => C.clips.find(c => c[0] === id), clipT = c => c[4][st.lang] ?? c[4].en;
const clipMeta = c => `${date(c[1] + 'T12:00Z')}${sep()}${dur(c[2])}${c[3] === st.lang ? '' : sep() + T.clipIn[c[3]]}`;
const clipCard = (id, l) => { const c = clipBy(id); return `<button class="clip" data-clip="${id}" data-l="${l}">${img(`assets/yt/${id}.webp`, '', 'loading="lazy"')}<span><b>${esc(clipT(c))}</b><small>${esc(clipMeta(c))}</small></span></button>`; };
function clipOpen(id, l) {
  stopListen(); hushLive(); const ids = l === 'jan' ? C.janClips : C.clipRow[st.lang], c = clipBy(id), i = ids.indexOf(id), d = $('#book'); ui.clip = [ids, i, l]; d.className = 'box film tall';
  d.innerHTML = `<div><div class="yt"><iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1" title="${esc(clipT(c))}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div><div class="cinf"><p class="fine">${n(i + 1)}/${n(ids.length)}</p><h2>${esc(clipT(c))}</h2><p>${esc(clipMeta(c))}</p><p class="fine">${esc(T.clipAll)}</p><div class="row">${ids.length > 1 ? `<button class="btn amber" data-clip="${ids[(i + 1) % ids.length]}" data-l="${l}">${esc(T.swipe)}</button>` : ''}${ytl(id)}${closer()}</div></div></div>`; if (!d.open) d.showModal(); $('.btn', d)?.focus({ preventScroll:true });
}

/* ---- open files ---- */
const tlUrl = t => { const k = S.find(q => q.lang === st.lang && unum(q.url) === unum(t[2])); return k ? `href="#story-${k.id}"` : `href="${esc(t[2])}" target="_blank" rel="noopener noreferrer"`; };
const fileCard = f => { const t = TL[st.lang][f.id], top = C.fileTop[f.id]?.[st.lang]; return `<article class="file">${img(pic(f.img), '', 'loading="lazy"')}<div><h3><a href="#file-${f.id}">${esc(L(f.t))}</a></h3><p class="meta">${esc(T.fileMove)}: ${esc(date(t[0][0] + 'T12:00Z'))}. ${esc(T.fileN(t.length))}</p><ul>${top ? t.filter(x => top.includes(unum(x[2]))).map(x => `<li><a ${tlUrl(x)}>${esc(x[1])}</a></li>`).join('') : f.s[st.lang].map(byId).filter(Boolean).map(s => `<li><a href="#story-${s.id}">${esc(s.t)}</a></li>`).join('')}</ul><div class="row"><a class="btn amber" href="#file-${f.id}">${esc(T.openFile)}</a>${follow(f.id, T.follow)}</div></div></article>`; };
function filePage(id) {
  const f = fileOf(id); if (!f) return home(); const m = C.fileMore[id], t = TL[st.lang][id], own = S.filter(s => s.lang === st.lang && inFile(s, id)).sort((a, b) => b.ts - a.ts), hear = own.filter(s => AU[s.id]).map(s => s.id), V = m.v[st.lang];
  return header() + `<section class="fhero">${img(pic(f.img), '', 'fetchpriority="high"')}<div class="wrap"><div class="strap"><h1>${esc(L(f.t))}</h1><p class="deck">${esc(L(m.s))}</p><p class="when" style="margin-top:12px">${esc(T.fileMove)}: ${esc(date(t[0][0] + 'T12:00Z'))}. ${esc(T.fileN(t.length))}</p><div class="row">${follow(id, T.follow)}${hear.length ? `<button class="tx" data-hearf="${hear.join(' ')}" data-title="${esc(L(f.t))}">${esc(T.listen)}</button>` : ''}<a class="tx" href="#${m.tour ? 'tour-' + m.tour : 'map-' + m.map}">${esc(T.fileMap)}</a></div></div></div></section>
  <main class="wrap flow" id="main"><section><h2>${esc(T.fileFig)}</h2><div class="facts big2">${m.figs.map(g => `<p><b>${n(g[0])}${g[2] === '%' ? (st.lang === 'en' ? '%' : '٪') : g[2] || ''}</b> ${esc(L(g[1]))}</p>`).join('')}</div>${m.trend ? `<div id="trend" style="margin-top:44px">${trends()}</div>` : ''}</section>
  ${id === 'decrees' ? `<section><h2>${esc(T.ordT)}</h2><ol class="plist">${C.orders.map(o => { const u = o[2][st.lang], x = esc(L(o[1])); return `<li><time>${esc(L(o[0]))}</time><div><h3>${u ? `<a href="${u}"${u[0] === '#' ? '' : ' target="_blank" rel="noopener noreferrer"'}>${x}</a>` : x}</h3></div></li>`; }).join('')}</ol><p class="fine">${esc(T.ordN)}</p></section>` : ''}<section><h2>${esc(T.fileTime)}</h2><ol class="plist tl">${t.map(x => `<li><time datetime="${x[0]}">${esc(date(x[0] + 'T12:00Z'))}</time><div><h3><a ${tlUrl(x)}>${esc(x[1])}</a></h3></div></li>`).join('')}</ol><p style="margin-top:20px"><button class="tx" data-csv="${id}">${esc(T.fileCsv)}</button></p></section>
  ${V.length ? `<section><h2>${esc(T.fileVoices)}</h2><div class="voices v${V.length}">${V.map(i => voiceCard(C.voices[st.lang][i], i)).join('')}</div></section>` : ''}${C.fileClips[id] ? `<section><h2>${esc(T.clipT)}</h2><div class="clips">${C.fileClips[id][st.lang].map(c => clipCard(c, 'home')).join('')}</div></section>` : ''}${id === 'returnees' ? `<section><h2>${esc(T.againN)}</h2><div class="cuts">${ep(['dareez', C.shows.dareez.v[0]])}</div></section>` : ''}</main>` + footer();
}
const voiceCard = (v, i) => `<button class="voice" data-voice="${i}">${img(v.im ? pic(v.im) : byId(v.s).img, '', 'loading="lazy"')}<span><q>${esc(v.q)}</q><small>${esc(v.w)}${v.p ? sep() + esc(v.p) : ''}</small><span class="bar"><i></i></span></span></button>`;
const csv = (rows, name) => { down(new Blob(['\ufeff' + rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\r\n')], { type:'text/csv' }), name); toast(T.tkCsvD); };

/* ---- people ---- */
const nowPanel = () => `<div class="nowp"><div><h3>${esc(T.nowT)}</h3><p>${esc(T.nowS)}</p><p class="fine">${esc(T.nowRule)} ${esc(T.safe)}</p></div><div><p class="nline">${esc(T.nowLine)}</p><button class="btn amber" data-act="queue">${esc(T.nowB)}</button><p>${esc(T.nowWa)}</p><p class="fine">${esc(T.waWarn)}</p><a class="tx" href="https://wa.me/12026583375" target="_blank" rel="noopener noreferrer">${esc(T.wa)}</a></div></div>`;
function personPage(id) {
  const i = C.people.findIndex(p => p[0] === id); if (i < 0) return home(); const q = C.people[i][1 + LI()], fid = 'j-' + id, by = S.filter(s => bylined(s, id)).sort((a, b) => (b.lang === st.lang) - (a.lang === st.lang) || b.ts - a.ts), own = by.filter(s => s.lang === st.lang), list = (own.length ? own : by).slice(0, 8), E = st.lang === 'ps' ? ['n8', 'n6'] : ['n6', 'n8'];
  return header() + `<main class="wrap flow person" id="main"><section class="ph2">${img(`assets/people/${id}.webp`, q[0])}<div><h1>${esc(q[0])}</h1><p class="sub">${esc(q[1])}</p><div class="row"><button class="btn amber" data-book="${i}">${esc(T.book)}</button>${follow(fid, T.pLetter)}</div><div class="idea"><h3>${esc(T.postT)}</h3><p>${esc(T.postEx)}</p><h3>${esc(T.pIdea)}</h3><p>${esc(T.pIdeaS)}</p></div></div></section>
  <section><h2>${esc(T.pBy)} ${esc(q[0])}</h2>${list.length ? `<div class="grid" style="margin-top:24px">${list.map(s => card(s)).join('')}</div>` : `<p class="sub">${esc(T.pNone)}</p><div class="cuts">${[[E[0], 0], [E[1], 0], [E[0], 1]].map(([k, j]) => ep([k, C.shows[k].v[j]])).join('')}</div>`}</section><section>${nowPanel()}</section><p><a class="btn" href="#home" data-go="people">${esc(T.pAll)}</a></p></main>` + footer();
}

/* ---- Jan-e Gap: the question, the calls, and a recorder that stays on this device ---- */
function janBand() {
  const k = st.lang === 'ps' ? 'janp' : 'jan', v = C.shows[k].v[0]; return `<div class="janb"><div><h3>${esc(T.janT)}</h3><p>${esc(T.janS)}</p><p class="jq"><small>${esc(T.janQ)}${sep()}${esc(date(v[1] + 'T12:00Z'))}</small>${esc(epTitle(k, v))}</p><div class="row"><button class="btn amber" data-act="record">${esc(T.janRec)}</button><button class="tx" data-yt="${v[0]}" data-title="${esc(L(C.showNames[k]) + ': ' + epTitle(k, v))}">${esc(T.watchEp)}</button></div><p class="fine">${esc(T.voSafe)}</p></div><div class="jcl"><p>${esc(T.janV)}</p><div class="clips two2">${C.janClips.map(id => clipCard(id, 'jan')).join('')}</div></div></div>`;
}
let REC = null; const recOff = () => { if (!REC) return; clearInterval(REC.t); try { if (REC.m.state !== 'inactive') REC.m.stop(); } catch (e) {} REC.s.getTracks().forEach(t => t.stop()); REC = null; };
function record() { recOff(); hushLive(); stopListen(); box(`<div class="rec"><h2>${esc(T.recT)}</h2><p class="sub">${esc(T.recS)}</p><p class="rt time" id="rect" aria-live="off">${dur(0)}</p><div id="reco"></div><div class="row"><button class="btn amber" data-act="recgo" id="recgo">${esc(T.recGo)}</button><button class="tx" data-send="jan">${esc(T.orWrite)}</button>${closer()}</div></div>`); }
async function recGo() {
  const b = $('#recgo'); if (REC) { const r = REC; clearInterval(r.t); r.m.stop(); r.s.getTracks().forEach(t => t.stop()); REC = null; b.textContent = T.recAgain; return; } let s; b.disabled = true; try { s = await navigator.mediaDevices.getUserMedia({ audio:true }); } catch (e) { b.disabled = false; return void ($('#reco') && ($('#reco').innerHTML = `<p>${esc(T.recNo)}</p>`)); } b.disabled = false; if ($('#recgo') !== b) return s.getTracks().forEach(t => t.stop()); b.focus({ preventScroll:true });
  const m = new MediaRecorder(s), c = []; m.ondataavailable = e => c.push(e.data); m.onstop = () => { const o = $('#reco'); if (o) o.innerHTML = `<audio controls src="${URL.createObjectURL(new Blob(c, { type:m.mimeType }))}"></audio><button class="btn" data-act="recsend">${esc(T.recKeep)}</button>`; }; let k = 0; $('#reco').innerHTML = ''; b.textContent = T.recStop; m.start(); REC = { m, s, t:setInterval(() => { const o = $('#rect'); if (!o || ++k >= 60) { if (o) recGo(); else recOff(); return; } o.textContent = dur(k); }, 1000) };
}

/* ---- figures over time, sources, opinion, checks ---- */
function trends() {
  const c = ui.cmp || 12; return `<div class="trd"><div class="shx"><div><h3>${esc(T.trT)}</h3><p class="sub">${esc(T.trS)}</p></div><div class="chips">${[1, 5, 12].map(k => `<button data-cmp="${k}" aria-pressed="${k === c}">${esc(T.trC[k])}</button>`).join('')}</div></div><div class="trg">${['bread', 'work', 'diesel'].map(k => { const a = med(k, LAST), b = med(k, LAST - c), d = Math.round((a - b) * 10) / 10, bad = k === 'work' ? d < 0 : d > 0, u = k === 'work' ? T.kgBread : T.afn; return `<div class="${d ? bad ? 'worse' : 'better' : ''}"><p>${esc({ bread:T.q1, work:T.q2, diesel:T.q3 }[k])}</p><b>${dec(a)}</b> <span>${esc(u)}</span><p class="dl">${esc(d ? (d > 0 ? T.trUp : T.trDown)(dec(Math.abs(d))) : T.trSame)}</p><small>${esc(T.trThen(stepName('x', LAST - c), dec(b)))}</small></div>`; }).join('')}</div><p class="fine">${esc(T.src)}: <a href="${C.layers.bread.url}" target="_blank" rel="noopener noreferrer">WFP</a></p></div>`;
}
const moves = () => `<h3>${esc(T.mvT)}</h3><div class="mv">${C.moves.map(m => `<a href="${m[3]}" target="_blank" rel="noopener noreferrer"><small>${esc(T[m[1]])}</small><b><bdi dir="ltr">${n(m[0]).replace('%', st.lang === 'en' ? '%' : '٪')}</bdi></b><span>${esc(L(m[2]))}</span><time>${esc(date(m[4] + 'T12:00Z'))}</time></a>`).join('')}</div><p class="fine">${esc(T.mvDay)}</p>`;
function trackBox(id) {
  const r = right(id), l = S.filter(s => s.lang === st.lang && s.k !== 'op' && C.trackRe[id].test(s.t)).sort((a, b) => b.ts - a.ts).slice(0, 5);
  box(`<div><h2>${esc(tname(id))}</h2><p class="tkn">${r || st.track[id] ? n(tval(id)) + (r?.[3] || '') : esc(T.tkPend)}</p><p>${esc(r ? T.tkSrc : st.track[id] ? '' : T.tkPendS)}${st.track[id] ? ' +' + n(st.track[id]) + ' ' + esc(T.newCount) + '.' : ''} ${r ? `<a href="https://amu.tv/human-rights-violations-by-taliban/" target="_blank" rel="noopener noreferrer">${esc(T.rightsL)}</a>` : ''}</p><h3>${esc(T.tkStories)}</h3>${l.length ? `<ul>${l.map(s => `<li><a href="#story-${s.id}">${esc(s.t)}</a></li>`).join('')}</ul>` : `<p>${esc(T.tkNone)}</p>`}<p class="fine">${esc(T.tkPress)}</p><div class="row"><button class="btn" data-csv="counts">${esc(T.tkCsv)}</button>${closer()}</div></div>`);
}
const opCard = s => `<article class="op">${s.img && !st.light ? `<a href="#story-${s.id}" tabindex="-1" aria-hidden="true">${img(s.img, '', 'loading="lazy"')}</a>` : ''}<div><p class="kick">${esc(T.opinionBy)}</p><h3><a href="#story-${s.id}">${esc(s.t)}</a></h3><p class="meta">${esc(s.a)}${sep()}${esc(date(s.d))}</p>${AU[s.id] ? `<button class="tx" data-listen="${s.id}">${esc(T.listen)}</button>` : ''}</div></article>`;
const checks = () => C.checks.map(c => `<details class="chk v-${c.v}"><summary><span class="vd">${esc(T.fcV[c.v])}</span><span class="cl">${esc(L(c.c))}</span></summary><div><p>${esc(L(c.y))}</p><p><b>${esc(T.fcSaid)}:</b> ${esc(L(c.w))}</p><p><b>${esc(T.fcHow)}</b></p><ol>${L(c.h).map(x => `<li>${esc(x)}</li>`).join('')}</ol><p class="fine">${esc(T.src)}: ${c.s.map(x => `<a href="${x[1]}" target="_blank" rel="noopener noreferrer">${esc(x[0])}</a>`).join(sep())}</p></div></details>`).join('');
function opinionSection() {
  const o = S.filter(s => s.lang === st.lang && s.k === 'op').sort((a, b) => b.ts - a.ts), u = { en:'https://amu.tv/category/opinion/', fa:'https://amu.tv/fa/category/دیدگاه-شما/', ps:'https://amu.tv/ps/category/ستاسو-نظر/' }[st.lang];
  return `<section id="opinion"><h2>${esc(T.opsT)}</h2><p class="sub">${esc(T.opsS)}</p><div class="ops">${o.slice(0, 4).map(opCard).join('')}</div><div class="cta wide"><div><h3>${esc(T.opT)}</h3><p>${esc(T.opS)}</p></div><div class="row"><button class="btn" data-send="opinion">${esc(T.opB)}</button><a class="tx" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(T.opAll)}</a></div></div></section>
  <section id="checks"><h2>${esc(T.fcT)}</h2><p class="sub">${esc(T.fcS)}</p><div class="chks">${checks()}</div><p class="fine">${esc(T.fcNote)}</p><div class="cta wide"><div><h3>${esc(T.factT)}</h3><p>${esc(T.factS)}</p></div><button class="btn" data-send="claim">${esc(T.factB)}</button></div></section>`;
}
const evening = (d = bday()) => { const seen = new Set(); return airs(d).filter(e => e.at / 36e5 >= 12 && e.at / 36e5 < 18 && !seen.has(e.p) && seen.add(e.p)); };
function letterBox() {
  const v = C.voices[st.lang][0], ids = headIds(3); box(`<div class="nls"><p class="fine">${esc(date(ASOF))}</p><h2>${esc(T.nlHi)}</h2><h3>${esc(T.nlOne)}</h3><ol>${ids.map(byId).map(s => `<li><a href="#story-${s.id}">${esc(s.t)}</a></li>`).join('')}</ol><h3>${esc(T.nlNum)}</h3><p>${esc(C.say[st.lang].bread(C.say[st.lang].all, dec(med('bread', LAST))))}</p><h3>${esc(T.nlVoice)}</h3><p><q>${esc(v.q)}</q> ${esc(v.w)}</p><h3>${esc(T.nlTv)}</h3><p>${evening().map(e => `<span class="time">${esc(clock(e.a))}</span> ${esc(e.t)}`).join(sep())}</p><div class="row"><button class="btn amber" data-hearf="${ids.join(' ')}" data-title="${esc(T.nlT)}">${esc(T.nlHearIt)}</button>${closer()}</div></div>`);
}

/* ---- reminders ---- */
function remind(i, d = ui.gd ?? bday()) { const e = airs(d)[i], on = st.rem.some(r => r.a === e.a); box(`<div><h2>${esc(T.remT)}: ${esc(e.t)}</h2><p class="sub"><span class="time">${esc(clock(e.a))}</span> ${esc(date(e.a))}</p><ul class="rems"><li><button class="btn amber" data-remon="${e.d}.${e.i}">${esc(on ? T.remOff : T.remPage)}</button><p>${esc(T.remPageS)} <button class="lk" data-pops="${e.d}.${e.i}">${esc(T.remSee)}</button></p></li><li><button class="btn" data-ics="${e.d}.${e.i}">${esc(T.remCal)}</button></li><li><p><b>${esc(T.remWa)}</b><br>${esc(T.remWaS)}</p></li></ul><div class="row">${closer()}</div></div>`); }
const pop = t => { $('#pop').innerHTML = `<div class="popin"><small>${esc(T.remNow)}</small><b>${esc(t)}</b><span class="row"><button class="btn amber" data-act="popw">${esc(T.remW)}</button><button class="tx" data-act="popl">${esc(T.remL)}</button></span></div>`; };
const remCheck = () => { if ($('dialog[open]')) return; const now = Date.now(), due = st.rem.find(r => r.a <= now && now - r.a < 9e5), left = st.rem.filter(r => r.a > now); if (left.length !== st.rem.length) { st.rem = left; save(); } if (due) pop(L(G.P[due.p])); };

/* ---- map stories: the map moves while one sentence at a time is read ---- */
const tourLinks = () => `<p class="tl-h">${esc(T.tourT)}</p>${Object.entries(T.tours).map(([k, t]) => `<a class="tx" href="#tour-${k}">${esc(t)}</a>`).join('')}`;
function tourStart(k) { const e = document.createElement('div'); ui.tour = { k, i:0, b:C.tourBeats(k, st.lang) }; e.className = 'tour'; e.id = 'tour'; $('.atlas').append(e); $('.atlas').classList.add('touring'); refit(); tourStep(0); }
const refit = () => { if (R3 && R3.ready && (ui.view === '3d' || ui.view === 'flat') && $('#mapslot[data-mode=atlas]')) R3.flyTo(atlasCam(), 500); };
function tourStep(d) {
  const o = ui.tour; if (!o) return; const i = o.i + d; if (i >= o.b.length) return tourEnd(); stopListen(); o.i = Math.max(0, i); const b = o.b[o.i], had = $('#tour').contains(document.activeElement) && document.activeElement.dataset.tour; clearInterval(tT); tT = null;
  if (ui.layer !== b.y) setLayer(b.y); if ((b.p || null) !== ui.sel) { if (b.p) atlasPick(b.p); else { ui.sel && atlasPick(ui.sel); } }
  $('#tour').innerHTML = `<p class="tn">${esc(T.tours[o.k])} <span class="time">${n(o.i + 1)}/${n(o.b.length)}</span></p><p class="ts" aria-live="polite">${esc(b.x)}</p><div class="row"><button class="tx" data-tour="-1">${esc(T.prevS)}</button><button class="tx" data-tour="0">${esc(T.pause)}</button><button class="tx" data-tour="1">${esc(T.nextS)}</button><button class="btn small" data-tour="x">${esc(T.tourEnd)}</button></div>`; if (had) $(`[data-tour="${had}"]`)?.focus({ preventScroll:true });
  if (b.t !== undefined && ui.ti !== b.t) { if (still() || b.y === 'bread' || b.y === 'diesel') ui.ti = b.t; else { const s = Math.sign(b.t - ui.ti), w = 2000 / Math.abs(b.t - ui.ti); tT = setInterval(() => { if (!$('.atlas') || ui.ti === b.t) { clearInterval(tT); tT = null; return; } ui.ti += s; atlasPaint(); }, Math.max(60, w)); } } atlasPaint();
  play = { tour:1 }; const nx = () => { const me = play; if (me) me.t = setTimeout(() => { if (play === me) tourStep(1); }, 700); }; o.on = true; o.bad = 0; clip(`t-${st.lang}-${o.k}-${o.i}`, bad => { if (bad && play) { o.bad = 1; play.t = setTimeout(nx, ms(b.x, st.lang)); } else nx(); });
}
function tourHold() { const o = ui.tour, b = $('[data-tour="0"]'); if (!o) return; o.on = !o.on; if (o.on) { if (o.bad || AUD.ended || !AUD.src || AUD.error) tourStep(o.bad || AUD.error ? 0 : 1); else AUD.play().catch(() => {}); } else { AUD.pause(); if (play) clearTimeout(play.t); } b.textContent = o.on ? T.pause : T.play; }
function tourEnd() { if (!ui.tour) return; ui.tour = null; stopListen(); stopTime(); $('#tour')?.remove(); const a = $('.atlas'); if (a) { a.classList.remove('touring'); refit(); history.replaceState(history.state, '', '#map-' + ui.layer); document.title = L(C.layers[ui.layer].q) + ' | Amu'; if (ui.sel) atlasPick(ui.sel); else atlasPaint(); } }

/* ---- routing and events ---- */
const pos = {}; history.scrollRestoration = 'manual';
function render(keep) {
  ui.tour = null; stopListen(); stopTime(); br = null; $$('dialog[open]').forEach(d => d.close()); ui.timers.forEach(clearInterval); ui.timers = []; ui.rep = null; if (R3) { R3.fly = null; R3.c.remove(); } if (P.el.parentNode !== document.body) { const was = P.v && !P.v.paused; document.body.append(P.el); if (was) P.v.play().catch(() => {}); }
  T = C.ui[st.lang]; X = C.extra[st.lang]; const h = document.documentElement; h.lang = st.lang; h.dir = T.dir; document.body.className = (st.light ? 'light ' : '') + (st.night ? 'night ' : '') + (document.body.classList.contains('no3d') ? 'no3d' : '');
  const H0 = location.hash; if (!H0.startsWith('#story') && ui.back) { st.lang = ui.back; ui.back = null; T = C.ui[st.lang]; X = C.extra[st.lang]; h.lang = st.lang; h.dir = T.dir; } const H = H0.slice(1), i = H.indexOf('-'), r = i < 0 ? H : H.slice(0, i), id = i < 0 ? '' : H.slice(i + 1); if (r === 'story' && byId(id) && byId(id).lang !== st.lang) { ui.back ??= st.lang; st.lang = byId(id).lang; return render(keep); }
  document.body.classList.toggle('dark', r === 'map' || r === 'tour'); if (!keep) ui.sel = null;
  $('#app').innerHTML = r === 'story' ? story(id) : r === 'place' ? placePage(id) : r === 'map' ? atlas(id, keep) : r === 'tour' && T.tours[id] ? atlas(C.tourBeats(id, st.lang)[0].y, false) : r === 'file' ? filePage(id) : r === 'person' ? personPage(id) : r === 'entertainment' ? ent() : r === 'big' ? big() : home();
  document.title = (r === 'story' && byId(id) ? byId(id).t : r === 'place' && prov(id) ? pname(id) : r === 'map' ? L(C.layers[ui.layer].q) : r === 'tour' && T.tours[id] ? T.tours[id] : r === 'file' && fileOf(id) ? L(fileOf(id).t) : r === 'person' && person(id) ? person(id)[1 + LI()][0] : r === 'entertainment' ? T.ent : r === 'big' ? L(C.big.t) : 'Amu TV') + ' | Amu';
  ui.gd = null; ui.gi = null; ui.nd = null; ui.more = 0; homePlayer(); every(remCheck, 15000); if (ui.dub && $('#dubp')) $('#dubp').hidden = false; if ($('#feed')) { feed(); ticker(); nowLine(); leadWatch(); ui.rep = readReport($('#rep').value); deskOut(); every(nowLine, 15000); every(caption, 5200); } if (r === 'place' && prov(id)) placeList(id); if ($('.atlas')) atlasPaint();
  const c = () => $$('[data-clock]').forEach(e => e.textContent = T.kabul + ' ' + clock(Date.now())); c(); every(c, 15000); const mc = $('.atlas.card'); if (mc && !R3) { const o = new IntersectionObserver(q => { if (q.some(x => x.isIntersecting)) { o.disconnect(); mount3(); } }, { rootMargin:'900px' }); o.observe(mc); } else mount3(); if (!keep) { const k = history.state?.k; if (!k) history.replaceState({ k:Date.now() }, ''); scrollTo({ top:pos[k] || 0, behavior:'instant' }); if (ui.seen) { const e = $('#app h1'); if (e) { e.tabIndex = -1; e.focus({ preventScroll:true }); } } } ui.seen = 1; progress(); if (r === 'tour' && T.tours[id]) tourStart(id);
}
const progress = () => { const p = $('.pbar i'); if (p) { const b = $('#txt').getBoundingClientRect(); p.style.width = Math.max(0, Math.min(1, (innerHeight * .8 - b.top) / b.height)) * 100 + '%'; } };
const goTo = id => { if (id === 'guide') return guideOpen(); const f = () => { const e = document.getElementById(id); if (!e) return; e.scrollIntoView(); if (id === 'main') { e.tabIndex = -1; e.focus({ preventScroll:true }); } }; if (id !== 'main' && !document.getElementById(id)) { location.hash = '#home'; setTimeout(f, 140); } else f(); };
const press = (b, on) => b.setAttribute('aria-pressed', on);
const outG = () => { const g = $('#gd'); if (g.open) g.close(); };
const slideG = k => { const b = $('#railbox'); b.scrollBy({ left:k * (rtl() ? -1 : 1) * b.clientWidth * .75, behavior:still() ? 'instant' : 'smooth' }); };
const acts = {
  menu:b => { const o = $('#nav').classList.toggle('open'); b.setAttribute('aria-expanded', o); }, night:b => { const w = b.closest('.top') ? '.top' : '.fend'; st.night = !st.night; save(); render(1); $(`${w} [data-act=night]`)?.focus({ preventScroll:true }); }, light:b => { const w = b.closest('.top') ? '.top' : '.fend'; st.light = !st.light; save(); if (st.light) stopLive(); render(1); $(`${w} [data-act=light]`)?.focus({ preventScroll:true }); if (st.light) toast(X.lite); },
  gprev:() => slideG(-1), gnext:() => slideG(1), leadplay:() => leadPlay(1), leadsound:() => leadPlay(1), guide:() => guideOpen(), tickp:b => { ui.tkoff = !ui.tkoff; b.setAttribute('aria-label', ui.tkoff ? T.tkGo : T.tkStop); if (!ui.tkoff) $('.tkw').scrollLeft = 0; $('#tick').classList.toggle('still', ui.tkoff); }, golive:() => { outG(); if (P.on && P.v && P.frag && !P.err) acts.tolive(); else { P.want = 0; startLive(); } const e = $('#slot'); if (e) { const seen = r => r.top > 76 && r.bottom < innerHeight; if (!seen(e.getBoundingClientRect())) e.scrollIntoView({ block:'center' }); } }, lplay:() => { if (!P.v) return; if (P.v.paused) { stopListen(); P.v.play().catch(() => {}); } else P.v.pause(); }, lmute:() => { if (P.v) P.v.muted = !P.v.muted; }, tolive:() => { stopListen(); const r = seek(); if (r) { P.v.currentTime += Math.max(0, (lag() ?? r[1] - P.v.currentTime) - 30); P.v.play().catch(() => {}); } }, lsound:b => { P.sound = !P.sound; press(b, P.sound); P.el.classList.toggle('sound', P.sound); low(); }, lsave:b => { P.save = !P.save; press(b, P.save); low(); if (P.save) toast(T.saveOn); }, lclose:stopLive,
  zin:() => R3 && R3.flyTo({ d:Math.max(1.2, R3.cam.d * .75) }, 350), zout:() => R3 && R3.flyTo({ d:Math.min(7, R3.cam.d * 1.33) }, 350), unpick:() => { atlasPick(ui.sel); $('input[name=layer]:checked')?.focus({ preventScroll:true }); }, ptime:playTime, pic:sharePic,
  pocket, readrep:() => { ui.rep = readReport($('#rep').value); deskOut(); }, approve, reject:() => { ui.rep = null; $('#dout').innerHTML = ''; }, seemap:b => { location.hash = '#place-' + b.dataset.p; },
  post:b => { ui.big++; $('#posts').innerHTML = posts(); if (ui.big >= C.big.more.length) b.hidden = true; },
  real:() => box(`<div><h2>${esc(T.about)}</h2><ul>${X.real.map(r => `<li>${esc(r)}</li>`).join('')}</ul><div class="row">${closer()}</div></div>`),
  reset:() => { const l = st.lang; try { ['amu-revamp-v1', 'amu-revamp-v2', KEY].forEach(k => localStorage.removeItem(k)); } catch (e) {} st = fresh(); st.lang = l; ui.big = 0; ui.sel = null; ui.since = 0; ui.thread = []; ui.topic = null; ui.dub = null; $('#pop').innerHTML = ''; $('#ask').innerHTML = ''; render(); toast(T.wiped); },
  mic, record, recgo:recGo, recsend:() => { recOff(); doneBox(T.done, X.formD); }, nl:letterBox, popw:() => { $('#pop').innerHTML = ''; acts.golive(); }, popl:() => { $('#pop').innerHTML = ''; },
  more:() => { ui.more = !ui.more; const y = scrollY; feed(); if (ui.more) scrollTo({ top:y, behavior:'instant' }); else goTo('stories'); $('#feed [data-act=more]')?.focus({ preventScroll:true }); }, askclear:() => { ui.thread = []; ui.topic = null; askOpen(''); },
  myhear:() => car(myList().map(o => o.s.id), T.myT), myplay:() => reel(myList().map(o => o.s.id), T.myT), queue:() => doneBox(T.nowDone, T.nowDoneS + ' ' + T.safe),
  dubp:() => { if (play && play.dub) return stopListen(); stopListen(); if (!ui.dub) return; play = { dub:1 }; hushLead(); if (P.v) P.v.volume = .12; $('#dubp').textContent = T.dubStop; toast(T.dubNote); clip('d-' + ui.dub, stopListen); },
  bighear:b => { if (play && play.big) return stopListen(); stopListen(); hushLive(); play = { big:1 }; clip('b-' + st.lang, stopListen); }, mixplay:() => { const l = st.mix.filter(epBy); if (l.length) episode(l[0], C.entMore[st.lang].list, l.slice(1)); },
  tip:() => box(`<div><h2>${esc(T.tipB)}</h2><ul>${T.tipS.map(w => `<li>${esc(w)}</li>`).join('')}</ul><div class="row">${closer()}</div></div>`), plus:() => box(`<div><h2>${esc(T.plusB)}</h2><ul>${T.plusL.map(w => `<li>${esc(w)}</li>`).join('')}</ul><p class="fine">${esc(T.plusP)}</p><div class="row">${closer()}</div></div>`),
  mirrors:() => box(`<div><h2>${esc(T.mirB)}</h2><ul>${T.ways.map(w => `<li>${esc(w)}</li>`).join('')}</ul><h3>${esc(T.mirNew)}</h3><ul>${T.mirList.map(w => `<li>${esc(w)}</li>`).join('')}</ul><p class="fine">${esc(T.waWarn)}</p><div class="row">${closer()}</div></div>`)
};
document.addEventListener('click', e => {
  const b = e.target.closest('a,button'); if (!b) { if (e.target.matches('dialog.sheet,dialog.box')) e.target.close(); return; } const d = b.dataset;
  if (!d.go && b.matches('a[href^="#"]') && b.getAttribute('href') === (location.hash || '#home')) { const o = $$('dialog[open]'); o.forEach(x => x.close()); if (!o.length) { e.preventDefault(); scrollTo({ top:0, behavior:still() ? 'instant' : 'smooth' }); } }
  if (d.go) { e.preventDefault(); $('#nav')?.classList.remove('open'); $$('dialog[open]').forEach(x => x.close()); return goTo(d.go); }
  if (d.lang) { $('#pop').innerHTML = ''; ui.thread = []; ui.topic = null; st.lang = d.lang; st.theme = 'all'; ui.back = null; save(); const go = () => { if (location.hash.startsWith('#story')) location.hash = '#home'; else render(1); $(`[data-lang="${d.lang}"]`)?.focus({ preventScroll:true }); }; return document.startViewTransition && !still() ? void document.startViewTransition(go) : go(); }
  if (d.act) return acts[d.act]?.(b);
  if (d.gday) { ui.gd = +d.gday; ui.gi = null; guide(); $(`[data-gday="${d.gday}"]`)?.focus({ preventScroll:true }); return; }
  if (d.air) { ui.gi = +d.air; nowLine(); detail(); return; }
  if (d.tk) { const [q, i] = d.tk.split('|').map(Number); return guideOpen(q, i); }
  if (d.watch) { outG(); if (!$('#slot')) location.hash = '#home'; return watchAt(+d.watch); } if (d.remind) return remind(+d.remind);
  if (d.ics) { const [q, i] = d.ics.split('.'); return ics(+i, +q); } if (d.pops) { const [q, i] = d.pops.split('.'); $('#book').close(); outG(); return pop(airs(+q)[+i].t); }
  if (d.remon) { const [q, i] = d.remon.split('.'), e = airs(+q)[+i], on = st.rem.some(r => r.a === e.a); st.rem = on ? st.rem.filter(r => r.a !== e.a) : [...st.rem, { a:e.a, p:e.p }]; save(); $('#book').close(); return on ? undefined : toast(T.remSet); }
  if (d.qk) return d.qk === 'min' ? timeBrief(60) : d.qk === 'hear' ? car(headIds(8), T.carT) : d.qk === 'week' ? reel(missed(), T.qk.week, 9) : askOpen(T.qk.tv);
  if (d.car) return carMove(+d.car); if (d.cari) { Q.i = +d.cari; return carPlay(); } if (d.hearf) return car(d.hearf.split(' '), d.title); if (d.clip) return clipOpen(d.clip, d.l);
  if (d.tour) return d.tour === 'x' ? tourEnd() : d.tour === '0' ? tourHold() : tourStep(+d.tour); if (d.fig) { const [k, p, l] = d.fig.split('|'); return askOpen(b.textContent, { k, p, l }); } if (d.track) return trackBox(d.track);
  if (d.cmp) { ui.cmp = +d.cmp; $('#trend').innerHTML = trends(); $(`[data-cmp="${d.cmp}"]`).focus({ preventScroll:true }); return; }
  if (d.csv) return d.csv === 'counts' ? csv([[T.rightsT, L({ en:'Count', fa:'شمار', ps:'شمېر' }), T.src], ...C.rights.map(r => [L(r[2]), r[1] + (r[3] || ''), 'https://amu.tv/human-rights-violations-by-taliban/'])], 'amu-counts.csv') : csv([[T.pub, L(fileOf(d.csv).t), T.src], ...TL[st.lang][d.csv]], `amu-${d.csv}.csv`);
  if (d.mix) { const on = st.mix.includes(d.mix); st.mix = on ? st.mix.filter(x => x !== d.mix) : [...st.mix, d.mix]; save(); $$(`[data-mix="${d.mix}"]`).forEach(x => { press(x, !on); x.textContent = on ? T.addMix : T.inMix; }); $('#mix').innerHTML = mixHtml(); return; }
  if (d.view) { ui.view = d.view; $$('[data-view]').forEach(x => x.tagName === 'BUTTON' && press(x, x === b)); atlasPaint(); if (R3 && (d.view === '3d' || d.view === 'flat')) R3.flyTo(atlasCam(), 900); return; }
  if (d.since) { ui.since = +d.since; $$('[data-since]').forEach(x => { x.classList.toggle('on', x === b); press(x, x === b); }); return atlasPaint(); }
  if (d.pv) { atlasPick(d.pv); $(`button[data-pv="${d.pv}"]`)?.focus({ preventScroll:true }); return; }
  if (d.place) { const on = st.places.includes(d.place); if (!on && st.places.length > 3) return toast(T.maxPlaces); st.places = on ? st.places.filter(x => x !== d.place) : [...st.places, d.place]; save(); press(b, !on); b.textContent = on ? T.addPlace : T.dropPlace; if (!on) toast(T.placeKept(pname(d.place))); return; }
  if ('dub' in d) { ui.dub = d.dub || null; caption(); if (play && play.dub) stopListen(); $('#dubp').hidden = !ui.dub; $$('[data-dub]').forEach(x => press(x, !!d.dub && x === b)); return; }
  if (d.yt) return episode(d.yt, d.title);
  if (d.time) return timeBrief(+d.time); if (d.brief) return shortOf(d.brief); if (d.listen) return listen(d.listen, b); if (d.voice) return voice(+d.voice, b);
  if (d.ask) return askOpen(d.ask); if (d.book) return book(+d.book); if (d.send) return sendForm(d.send);
  if (d.theme) { st.theme = d.theme; ui.more = 0; save(); feed(); $(`[data-theme="${d.theme}"]`)?.focus({ preventScroll:true }); return; }
  if (d.follow) { const on = st.follow.includes(d.follow); st.follow = on ? st.follow.filter(x => x !== d.follow) : [...st.follow, d.follow]; save(); press(b, !on); if (b.matches('.tx')) b.classList.toggle('on', !on); if (!('keep' in d)) b.textContent = on ? d.label : T.following; myPaint(); if ('keep' in d) $(`[data-follow="${d.follow}"]`)?.focus({ preventScroll:true }); return; }
  if (d.vote) { st.votes[d.vote] = (st.votes[d.vote] || 0) + 1; save(); $('#votes').innerHTML = votesHtml(); $(`[data-vote="${d.vote}"]`).focus({ preventScroll:true }); return; }
  if (d.br) { if (d.br === 'close') $('#brief').close(); else if (d.br === 'toggle') { br.on = !br.on; b.textContent = br.on ? T.pause : T.play; } else move(d.br === 'next' ? 1 : -1); return; }
  if ('close' in d) b.closest('dialog').close();
});
document.addEventListener('submit', e => { const f = e.target, k = f.dataset.form; e.preventDefault(); if (k === 'ask' || k === 'ask2') return askOpen(f.elements.q.value.trim()); if (k === 'letter') { f.reset(); return toast(X.formD); } if (k === 'book') return doneBox(T.done, `${f.elements.d.value}, ${f.elements.t.value}. ${T.doneS}`); if (k === 'send') return doneBox(X.formB, X.formD); });
document.addEventListener('change', e => { const t = e.target; if (t.id === 'pvs' && t.value) location.hash = '#place-' + t.value; if (t.name === 'layer') { tourEnd(); setLayer(t.value); } if (t.id === 'cmp') { const id = $('#mapslot').dataset.p; $('#charts').innerHTML = ['bread', 'work', 'diesel'].map(k => chart(k, id, t.value && t.value !== id ? t.value : '')).join(''); } });
document.addEventListener('input', e => { if (e.target.matches('.cr')) readAt(e.target.closest('.ch'), +e.target.value); if (e.target.id === 'trange') { stopTime(); ui.ti = +e.target.value; atlasPaint(); } });
const readAt = (f, k) => { const x = (rtl() ? LAST - k : k) / LAST * 520; $('.cur', f).setAttribute('x1', x); $('.cur', f).setAttribute('x2', x); $('[data-rd]', f).innerHTML = rd(f.dataset.ch, f.dataset.a, f.dataset.b, k); const r = $('.cr', f); r.value = k; r.setAttribute('aria-valuetext', stepName('x', k)); };
document.addEventListener('pointermove', e => { const s = e.target.closest?.('.ch svg'); if (!s) return; const b = s.getBoundingClientRect(); let k = (e.clientX - b.left) / b.width; if (rtl()) k = 1 - k; readAt(s.closest('.ch'), Math.max(0, Math.min(LAST, Math.round(k * LAST)))); });
$('#gd').addEventListener('close', () => { if ($('#gd').open) return; $('#gd').innerHTML = ''; ui.gd = ui.gi = ui.nd = null; }); $('#brief').addEventListener('close', () => { if ($('#brief').open) return; br = null; $('#brief').innerHTML = ''; }); $('#book').addEventListener('close', () => { if ($('#book').open) return; recOff(); $('#book').innerHTML = ''; $('#book').className = 'box'; }); $('#car').addEventListener('close', () => { if ($('#car').open) return; Q = null; if ('mediaSession' in navigator) { try { navigator.mediaSession.metadata = null; ['play', 'pause', 'nexttrack', 'previoustrack'].forEach(a => navigator.mediaSession.setActionHandler(a, null)); } catch (e) {} } if (play && play.car) stopListen(); $('#car').innerHTML = ''; }); $('#ask').addEventListener('close', () => { if (play && play.id) stopListen(); });
addEventListener('keydown', e => { if (ui.clip && $('#book.tall[open]') && /^Arrow(Up|Down|Left|Right)$/.test(e.key)) { const [l, i, w] = ui.clip, k = e.key === 'ArrowDown' || e.key === (rtl() ? 'ArrowLeft' : 'ArrowRight') ? 1 : -1; e.preventDefault(); return clipOpen(l[(i + k + l.length) % l.length], w); } if (!br) return; const f = rtl() ? -1 : 1; if (e.key === 'ArrowRight') move(f); if (e.key === 'ArrowLeft') move(-f); });
let sc = 0; addEventListener('scroll', () => { if (!sc) sc = requestAnimationFrame(() => { sc = 0; const k = history.state?.k; if (k) pos[k] = scrollY; dockCheck(); progress(); }); }, { passive:true });
addEventListener('hashchange', () => render()); if (window.speechSynthesis) speechSynthesis.getVoices();
T = C.ui[st.lang]; X = C.extra[st.lang]; buildPlayer(); render();
})();
