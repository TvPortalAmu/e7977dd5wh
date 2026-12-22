/* Amu TV revamp mock. Plain script, no build step, no network: opens by double-clicking index.html. */
(() => {
'use strict';
const S = window.AMU_STORIES, MAP = window.AMU_MAP, C = window.AMU;
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
const byId = id => S.find(s => s.id === id), prov = id => MAP.provinces.find(p => p.id === id);

/* ---- state, kept in this browser only ---- */
const KEY = 'amu-revamp-v1';
const fresh = () => ({ lang:'en', light:false, night:false, theme:'all', follow:[], remind:[], track:{}, desk:[], votes:{} });
let st = fresh(); try { st = Object.assign(st, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };
let T, X, ui = { prov:null, dub:null, at:null, big:0, timers:[] };
const n = v => C.num(v, st.lang), L = o => o[st.lang] ?? o.en;
const LI = () => ({ en:0, fa:1, ps:2 }[st.lang]);
const pname = p => st.lang === 'fa' ? p.fa : st.lang === 'ps' ? C.psNames[p.id] : p.en;
const mins = s => Math.max(1, Math.round(s.b.join(' ').split(/\s+/).length / 210));
const img = (src, alt = '', extra = '') => st.light ? '' : `<img src="${esc(src || 'assets/relief-night.webp')}" alt="${esc(alt)}" ${extra}>`;
const pic = id => `assets/img/${id}.webp`;
const every = (f, ms) => { ui.timers.push(setInterval(f, ms)); };
let toastT; const toast = m => { const e = $('#toast'); e.textContent = m; e.className = 'toast'; clearTimeout(toastT); toastT = setTimeout(() => { e.textContent = ''; e.className = ''; }, 4200); };

/* ---- Kabul clock and schedule: the broadcast day runs 06:00 to 06:00 ---- */
const kabul = () => { const d = new Date(Date.now() + 4.5 * 36e5); return d.getUTCHours() + d.getUTCMinutes() / 60; };
const dayH = h => h < 6 ? h + 24 : h;
const hhmm = h => { const m = Math.round(h * 60) % 1440; return n(String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0')); };
const END = 30, progs = () => C.schedule.map((p, i, a) => ({ i, from:p[0], to:(a[i + 1] || [END])[0], t:p[1 + LI()] }));
const progAt = h => progs().find(p => h >= p.from && h < p.to) || progs()[0];

/* the rail gives short programmes enough width to read, so time maps to position piecewise */
const wt = q => Math.max(2, Math.min(3, q.to - q.from)), wsum = () => progs().reduce((a, q) => a + wt(q), 0);
const railPos = h => { let a = 0; for (const q of progs()) { if (h < q.to) return (a + (h - q.from) / (q.to - q.from) * wt(q)) / wsum(); a += wt(q); } return 1; };
const railTime = f => { let a = 0, w = f * wsum(); for (const q of progs()) { if (w <= a + wt(q)) return q.from + (w - a) / wt(q) * (q.to - q.from); a += wt(q); } return END; };

/* ---- shared pieces ---- */
function header() {
  const go = [['stories',T.news],['live',T.live],['files',T.files],['map',T.provinces],['data',T.data],['people',T.people],['opinion',T.opinion]];
  return `<a class="skip" href="#main" data-go="main">${esc(T.news)}</a><header class="top"><div class="wrap">
  <a class="logo" href="#home" aria-label="Amu TV"><img src="assets/logo.webp" alt="Amu TV"></a>
  <nav class="nav" id="nav">${go.map(g => `<a href="#home" data-go="${g[0]}">${esc(g[1])}</a>`).join('')}<a class="ent" href="#entertainment">${esc(T.ent)}</a></nav>
  <div class="tools"><span class="time clock" data-clock></span>
  <button lang="en" data-lang="en" aria-pressed="${st.lang === 'en'}">English</button><button class="fa" lang="fa" data-lang="fa" aria-pressed="${st.lang === 'fa'}">دری</button><button class="ps" lang="ps" data-lang="ps" aria-pressed="${st.lang === 'ps'}">پښتو</button>
  <button class="opt" data-act="night" aria-pressed="${st.night}">${esc(T.night)}</button><button class="opt" data-act="light" aria-pressed="${st.light}">${esc(T.light)}</button>
  <button class="menu-b" data-act="menu" aria-expanded="false" aria-controls="nav">${esc(T.menu)}</button></div></div></header>`;
}
function footer() {
  return `<footer><div class="wrap"><div class="fgrid"><section><h2>${esc(T.blockT)}</h2><p>${esc(T.blockS)}</p><button class="btn amber" data-act="mirrors">${esc(T.blockB)}</button></section>
  <section><h2>${esc(T.plus)}</h2><p>${esc(T.plusS)}</p></section></div>
  <div class="fend"><span>${esc(T.poc)}</span><span class="row"><a href="#big">${esc(T.big)}</a><button data-act="light">${esc(st.light ? T.full : T.light)}</button><button data-act="night">${esc(st.night ? T.day : T.night)}</button><button data-act="real">${esc(T.about)}</button><button data-act="reset">${esc(X.reset)}</button></span></div></div></footer>`;
}
const card = (s, big) => `<article class="st${big ? ' big' : ''}"><a class="ph" href="#story-${s.id}" tabindex="-1" aria-hidden="true">${img(s.img, '', 'loading="lazy"')}</a><h3><a href="#story-${s.id}">${esc(s.t)}</a></h3><p class="meta">${esc(T.th[s.th] || '')}, ${n(mins(s))} ${esc(T.min)} &nbsp; <button data-brief="${s.id}">${esc(T.short)}</button></p></article>`;

/* ---- home ---- */
function home() {
  const lead = byId(C.lead[st.lang]);
  return header() + `<section class="stage">${img(lead.img, '', 'fetchpriority="high"')}<div class="wrap">
  <div class="askrow"><form class="askform" data-form="ask"><label for="q">${esc(T.ask)}</label><div class="askline"><input id="q" name="q" autocomplete="off" placeholder="${esc(T.askPh)}"><button class="btn amber">${esc(T.askBtn)}</button></div><p>${esc(T.askNote)}</p></form>
  <div class="have"><span class="lbl">${esc(T.have)}</span><div class="seg">${[[30,T.t30],[120,T.t2],[600,T.t10]].map(b => `<button data-time="${b[0]}">${esc(b[1])}</button>`).join('')}</div></div></div>
  <div class="lower"><div class="strap"><h1><a href="#story-${lead.id}">${esc(lead.t)}</a></h1><p>${esc(L(C.leadDeck))}</p><div class="acts"><a class="tx on" href="#story-${lead.id}">${esc(T.read)}</a><button class="tx" data-listen="${lead.id}">${esc(T.listen)}</button><button class="tx" data-brief="${lead.id}">${esc(T.short)}</button><button class="tx" data-ask="${esc(C.asks[st.lang][3])}">${esc(T.askThis)}</button></div></div>
  <section class="tv" id="live" aria-label="${esc(T.live)}"><div class="screen">${C.shots.map((x, i) => img(pic(x), '', i ? '' : 'class="on"')).join('')}<span class="onair" id="onair">${esc(T.onair)}</span></div><div class="cap" id="cap"></div>
  <div class="tvin"><h2 id="nowt"></h2><p id="nextt"></p><p style="margin-top:8px;color:#fff;font-weight:600">${esc(T.hear)}</p><div class="dubs">${C.langs.map(l => `<button lang="${l[0]}" data-dub="${l[0]}" aria-pressed="${l[0] === ui.dub}">${l[1]}</button>`).join('')}</div><p class="note">${esc(T.dub)}</p></div></section></div></div></section>
  <section class="dayline"><div class="wrap"><div class="dl-h"><h2>${esc(T.today)}</h2><p>${esc(T.drag)}</p></div><div class="rail" id="rail" role="slider" tabindex="0" aria-label="${esc(T.today)}" aria-valuemin="6" aria-valuemax="30"></div><div class="dl-f" id="dlf"></div></div></section>
  <main class="wrap" id="main">
  <section id="stories"><h2>${esc(T.stories)}</h2><p class="sub">${esc(T.storiesSub)}</p><div id="feed"></div></section>
  <section id="files"><h2>${esc(T.filesT)}</h2><p class="sub">${esc(T.filesS)}</p><div class="files">${C.files.map(f => `<article class="file">${img(pic(f.img), '', 'loading="lazy"')}<div><h3>${esc(L(f.t))}</h3><ul>${f.s[st.lang].map(byId).filter(Boolean).map(s => `<li><a href="#story-${s.id}">${esc(s.t)}</a></li>`).join('')}</ul>${follow(f.id, T.follow)}</div></article>`).join('')}</div></section>
  <section id="voices"><h2>${esc(T.voicesT)}</h2><p class="sub">${esc(T.voicesS)}</p><div class="voices">${C.voices[st.lang].map((v, i) => `<button class="voice" data-voice="${i}">${img(v.im ? pic(v.im) : byId(v.s).img, '', 'loading="lazy"')}<span><q>${esc(v.q)}</q><small>${esc(v.w)}${v.p ? (st.lang === 'en' ? ', ' : '، ') + esc(v.p) : ''}</small><span class="bar"><i></i></span></span></button>`).join('')}</div><p style="margin-top:20px"><button class="btn" data-send="voice">${esc(T.voiceSend)}</button></p></section>
  ${mapSection()}
  <section id="people"><h2>${esc(T.peopleT)}</h2><p class="sub">${esc(T.peopleS)}</p><div class="faces">${C.people.map((p, i) => { const q = p[1 + LI()]; return `<article class="face">${img(`assets/people/${p[0]}.webp`, q[0], 'loading="lazy"')}<h3>${esc(q[0])}</h3><p>${esc(q[1])}</p><div class="acts" style="margin-top:0"><button class="tx" data-book="${i}">${esc(T.book)}</button><button class="tx${st.follow.includes('j-' + p[0]) ? ' on' : ''}" data-follow="j-${p[0]}" data-label="${esc(X.followJ)}" aria-pressed="${st.follow.includes('j-' + p[0])}">${esc(st.follow.includes('j-' + p[0]) ? T.following : X.followJ)}</button></div></article>`; }).join('')}</div></section>
  ${dataSection()}
  <section id="opinion" class="two"><div class="panel cta"><h3>${esc(T.opT)}</h3><p>${esc(T.opS)}</p><button class="btn" data-send="opinion">${esc(T.opB)}</button></div><div class="panel cta"><h3>${esc(T.factT)}</h3><p>${esc(T.factS)}</p><button class="btn" data-send="claim">${esc(T.factB)}</button></div></section>
  <section class="letter"><div><h2>${esc(T.nlT)}</h2><p class="sub">${esc(T.nlS)}</p></div><form data-form="letter"><input type="email" required name="email" aria-label="${esc(T.email)}" placeholder="${esc(T.email)}"><button class="btn">${esc(T.nlB)}</button></form></section>
  <p><a class="btn line" href="#big">${esc(T.big)}</a></p>
  </main>` + footer();
}
const follow = (id, label) => { const on = st.follow.includes(id); return `<button class="btn" data-follow="${id}" data-label="${esc(label)}" aria-pressed="${on}">${esc(on ? T.following : label)}</button>`; };
function feed() {
  const all = S.filter(s => s.lang === st.lang), base = C.grid[st.lang].map(byId).filter(Boolean);
  const themes = [...new Set(all.map(s => s.th))].filter(t => all.filter(s => s.th === t).length > 1);
  if (st.theme !== 'all' && !themes.includes(st.theme)) st.theme = 'all';
  const list = st.theme === 'all' ? base : all.filter(s => s.th === st.theme);
  $('#feed').innerHTML = `<div class="chips"><button data-theme="all" aria-pressed="${st.theme === 'all'}">${esc(T.all)}</button>${themes.map(t => `<button data-theme="${t}" aria-pressed="${st.theme === t}">${esc(T.th[t])}</button>`).join('')}</div><div class="grid">${list.slice(0, 9).map((s, i) => card(s, i === 0 && list.length > 4)).join('')}</div>`;
}

/* ---- live player and day line ---- */
function liveUI() {
  const now = dayH(kabul()), at = ui.at ?? now, past = ui.at !== null && ui.at < now - .05, p = progAt(at), P = progs(), nx = P[p.i + 1], pct = h => railPos(h) * 100;
  $$('[data-clock]').forEach(e => e.textContent = T.kabul + ' ' + hhmm(kabul()));
  if (!$('#rail')) return;
  $('#nowt').textContent = p.t; $('#nextt').textContent = nx ? `${T.next}: ${nx.t}, ${hhmm(nx.from)}` : '';
  const oa = $('#onair'); oa.textContent = past ? T.catchup : T.onair; oa.classList.toggle('past', past);
  const rail = $('#rail');
  if (!rail.children.length) rail.innerHTML = P.map(q => `<div class="prog" data-p="${q.i}" style="flex:${wt(q)} 1 0"><span class="time">${hhmm(q.from)}</span><b>${esc(q.t)}</b></div>`).join('') + '<div class="nowm"></div><div class="needle"><span class="time"></span></div>';
  $$('.prog', rail).forEach((e, i) => { e.classList.toggle('on', i === p.i); e.classList.toggle('fut', P[i].from > now); });
  $('.needle', rail).style.insetInlineStart = pct(at) + '%'; $('.needle span', rail).textContent = hhmm(at); $('.needle span', rail).style.transform = `translateX(-${T.dir === 'rtl' ? 100 - pct(at) : pct(at)}%)`; $('.nowm', rail).style.insetInlineStart = pct(now) + '%';
  rail.setAttribute('aria-valuenow', at.toFixed(2)); rail.setAttribute('aria-valuetext', hhmm(at) + ' ' + p.t);
  const up = P.filter(q => q.from > now).slice(0, 3), key = [past, p.i, st.remind.join(), up.map(u => u.i).join()].join('|');
  if (ui.dlkey !== key) { ui.dlkey = key; $('#dlf').innerHTML = (past ? `<button class="btn amber" data-act="tolive">${esc(T.now)}</button><span><b>${esc(T.catchup)}: ${esc(p.t)}</b></span>` : '') + up.map(q => `<button class="tx${st.remind.includes(q.i) ? ' on' : ''}" data-remind="${q.i}">${hhmm(q.from)} ${esc(q.t)}: ${esc(st.remind.includes(q.i) ? T.reminded : T.remind)}</button>`).join(''); }
}
function caption() {
  const c = $('#cap'); if (!c) return; const a = C.captions[ui.dub]; ui.capi = (ui.capi ?? -1) + 1;
  c.lang = ui.dub; c.dir = ['fa','ps','ur','ar'].includes(ui.dub) ? 'rtl' : 'ltr'; c.textContent = a[ui.capi % a.length];
  const im = $$('.screen img'); im.forEach((e, i) => e.classList.toggle('on', i === ui.capi % im.length));
}
function railEvents() {
  const r = $('#rail'); let drag = false;
  const set = e => { const b = r.getBoundingClientRect(); let f = (e.clientX - b.left) / b.width; if (T.dir === 'rtl') f = 1 - f; const now = dayH(kabul()), h = railTime(Math.max(0, Math.min(1, f))); ui.at = h >= now - .1 ? null : h; liveUI(); };
  r.addEventListener('pointerdown', e => { drag = true; try { r.setPointerCapture(e.pointerId); } catch (x) {} set(e); });
  r.addEventListener('pointermove', e => drag && set(e));
  ['pointerup','pointercancel'].forEach(v => r.addEventListener(v, () => { drag = false; }));
  r.addEventListener('keydown', e => { const d = { ArrowLeft:-.5, ArrowRight:.5 }[e.key]; if (!d) return; e.preventDefault(); const now = dayH(kabul()), h = Math.max(6, (ui.at ?? now) + (T.dir === 'rtl' ? -d : d)); ui.at = h >= now - .1 ? null : h; liveUI(); });
}

/* ---- map ---- */
// a story belongs to a province when it leads with it or keeps returning to it, not on one passing mention
S.forEach(s => { s.pm = s.p; s.p = s.p.filter(id => { const names = [prov(id).en, prov(id).fa, C.psNames[id]], top = [s.t, ...s.b.slice(0, 4)].join(' '), all = s.b.join(' '); return names.some(a => top.includes(a) || all.split(a).length > 2); }); });
const inProv = (id, any) => S.filter(s => s.p.includes(id) && (any || s.lang === st.lang));
function mapSection() {
  return `<section class="mapsec" id="map"><div class="mapbox"><div class="mapin" id="mapin">${img('assets/relief-night.webp')}<svg viewBox="0 0 ${MAP.w} ${MAP.h}" role="group" aria-label="${esc(T.provinces)}">${MAP.provinces.map(p => { const c = inProv(p.id, 1).length; return `<path class="pv${c > 3 ? ' many' : c ? ' has' : ''}" data-pv="${p.id}" d="${p.d}"><title>${esc(pname(p))}</title></path>`; }).join('')}<text class="pl" id="plh"></text><text class="pl" id="pls"></text></svg></div></div>
  <div class="mapside"><h2>${esc(T.mapT)}</h2><p>${esc(T.mapS)}</p><label for="pvs">${esc(T.choose)}</label><select id="pvs"><option value=""></option>${MAP.provinces.slice().sort((a, b) => pname(a).localeCompare(pname(b), st.lang)).map(p => `<option value="${p.id}">${esc(pname(p))}</option>`).join('')}</select><div id="pvd" style="width:100%"></div></div></section>`;
}
function label(el, p, k) { el.textContent = p ? pname(p) : ''; if (p) { el.setAttribute('x', p.x); el.setAttribute('y', p.y); el.style.fontSize = (st.lang === 'en' ? 19 : 22) / k + 'px'; el.style.strokeWidth = 4 / k + 'px'; } }
function pickProv(id) {
  ui.prov = id || null; const p = id && prov(id); $$('.pv').forEach(e => e.classList.toggle('sel', e.dataset.pv === id)); $('#pvs').value = id || '';
  const k = p ? Math.max(1.5, Math.min(2.6, 190 / Math.sqrt(p.area || 6000))) : 1; ui.k = k;
  const cl = v => Math.min(0, Math.max(100 - 100 * k, v)); $('#mapin').style.transform = p ? `translate(${cl(50 - p.x / MAP.w * 100 * k)}%,${cl(50 - p.y / MAP.h * 100 * k)}%) scale(${k})` : 'none';
  label($('#pls'), p, k); label($('#plh'), null, k);
  if (!p) { const top = MAP.provinces.map(q => [q, inProv(q.id).length]).filter(q => q[1]).sort((a, b) => b[1] - a[1]).slice(0, 6); $('#pvd').innerHTML = `<ul class="pvl">${top.map(q => `<li><button data-pv="${q[0].id}"><span>${esc(pname(q[0]))}</span><span>${esc(T.nStories(q[1]))}</span></button></li>`).join('')}</ul>`; return; }
  const own = st.desk.filter(d => d.p === id), list = inProv(id).slice(0, 4 - Math.min(2, own.length)), c = inProv(id).length + own.length;
  $('#pvd').innerHTML = `<p class="pvname">${esc(pname(p))}</p><p style="margin-bottom:12px;color:var(--sky)">${c ? esc(T.nStories(c)) : esc(T.none)}</p><ul class="pvl">${own.slice(-2).reverse().map(d => `<li style="padding:12px 0"><b style="color:#ffbf4a">${esc(X.yours)}</b><br>${esc(d.t)}</li>`).join('')}${list.map(s => `<li><a href="#story-${s.id}">${esc(s.t)}</a></li>`).join('')}</ul><div class="row" style="margin-top:18px">${follow('p-' + id, T.followP).replace('class="btn"', 'class="btn amber"')}<button class="tx" data-act="unzoom">${esc(T.seeAll)}</button></div>`;
}

/* ---- data and the newsroom desk ---- */
const tval = t => t.n + (st.track[t.id] || 0);
const trackers = () => C.trackers.map(t => `<li data-t="${t.id}"><span>${t.s ? `<a href="#story-${t.s}">${esc(L(t.t))}</a>` : esc(L(t.t))}</span><b>${n(tval(t))}</b></li>`).join('');
function dataSection() {
  return `<section id="data"><h2>${esc(T.dataT)}</h2><p class="sub">${esc(T.dataS)}</p><div class="figs">${C.figures.map(f => { const m = Math.max(...f.bars.map(b => b[1])); return `<div class="fig"><div class="n">${n(f.n)}${f.suf ? (st.lang === 'en' ? '%' : '٪') : ''}</div><p>${esc(L(f.t))}</p><div class="bars" aria-hidden="true">${f.bars.map(b => `<div><b>${n(b[1])}</b><i style="height:${Math.round(b[1] / m * 72)}px"></i><span>${esc(st.lang === 'en' ? b[0] : String(b[0]).split('–').map(m => C.months[m] ? C.months[m][LI() - 1] : n(m)).join('–'))}</span></div>`).join('')}</div><p class="src"><a href="#story-${f.s}">${esc(T.source)}</a> (${esc(f.src)})</p></div>`; }).join('')}</div>
  <div class="two"><div class="panel"><h3>${esc(T.trackT)}</h3><p class="sub">${esc(T.trackS)}</p><ul class="trk" id="trk">${trackers()}</ul></div><div class="panel"><h3>${esc(T.surveyT)}</h3><p class="sub">${esc(T.surveyS)}</p><ul class="sv">${C.survey.map(v => `<li><b>${n(v[0])}${st.lang === 'en' ? '%' : '٪'}</b><span>${esc(v[1 + LI()])}</span><i style="--v:${v[0]}%"></i></li>`).join('')}</ul></div></div>
  <div class="desk" id="desk"><div><h2>${esc(T.deskT)}</h2><p class="sub">${esc(T.deskS)}</p><textarea id="rep" aria-label="${esc(T.deskT)}">${esc(C.deskSample[st.lang])}</textarea><button class="btn amber" data-act="readrep">${esc(T.deskBtn)}</button></div><div class="dout" id="dout" aria-live="polite"></div></div></section>`;
}
const WORDS = { one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,twenty:20, یک:1,دو:2,سه:3,چهار:4,پنج:5,شش:6,هفت:7,هشت:8,نه:9,ده:10, یو:1,یوه:1,دوه:2,درې:3,څلور:4,پنځه:5,شپږ:6,اووه:7,اته:8,نهه:9,لس:10 };
const NOUN = { killed:/^(killed|dead|died|کشته|ووژل|وژل|وژل‌شوي)/, injured:/^(injured|wounded|hurt|زخمی|زخمي|ټپ[يی])/, detained:/^(detained|arrested|بازداشت|نیول|ونیول)/, flogged:/^(flogged|lashed|شلاق|دورو)/, executed:/^(executed|اعدام)/, evicted:/^(evicted|eviction|اخراج|شړل)/ };
function readReport(txt) {
  const t = txt.toLowerCase().replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
  const p = MAP.provinces.map(q => ({ q, i:Math.min(...[q.en.toLowerCase(), q.fa, C.psNames[q.id]].map(a => { const i = t.indexOf(a); return i < 0 ? 1e9 : i; })) })).sort((a, b) => a.i - b.i)[0];
  const w = t.split(/[\s.,;:،؛!?؟"“”«»()]+/).filter(Boolean), num = x => /^\d+$/.test(x) ? +x : WORDS[x], c = {};
  for (const k in NOUN) w.forEach((x, i) => { if (!NOUN[k].test(x) || c[k] !== undefined) return; const back = w.slice(Math.max(0, i - 5), i).reverse(); if (back.slice(0, 4).some(b => ['no','nobody','none','هیچ','هېڅ'].includes(b))) return; let v = back.map(num).find(y => y !== undefined); if (v === undefined) v = w.slice(i + 1, i + 3).map(num).find(y => y !== undefined); c[k] = k === 'evicted' ? 1 : v ?? 1; });
  if (/explosion|blast|bomb|انفجار|چاودن/.test(t)) c.explosion = 1;
  if (/\bdecree|\bban(s|ned)?\b|فرمان|ممنوع|بندیز/.test(t)) c.decree = 1;
  if (c.detained && !/journalist|reporter|خبرنگار|خبریال/.test(t)) delete c.detained;
  return { p: p.i < 1e9 ? p.q.id : null, c, t: txt.trim() };
}
function deskOut() {
  const r = ui.rep, o = $('#dout'), ks = Object.keys(r.c);
  o.innerHTML = ks.length ? `<h3>${esc(T.found)}</h3><dl>${r.p ? `<dt>${esc(X.prov)}</dt><dd>${esc(pname(prov(r.p)))}</dd>` : ''}${ks.map(k => { const t = C.trackers.find(x => x.id === k); return `<dt>${esc(L(t.t))}</dt><dd>${n(tval(t))} → ${n(tval(t) + r.c[k])}</dd>`; }).join('')}</dl><div class="row"><button class="btn amber" data-act="approve">${esc(T.approve)}</button><button class="tx" data-act="reject">${esc(T.reject)}</button></div>` : `<p>${esc(T.deskNone)}</p>`;
}
function approve() {
  const r = ui.rep; if (!r) return; for (const k in r.c) st.track[k] = (st.track[k] || 0) + r.c[k];
  if (r.p) st.desk.push({ p:r.p, t:r.t.slice(0, 260) }); save(); ui.rep = null;
  $('#trk').innerHTML = trackers(); Object.keys(r.c).forEach(k => $(`[data-t="${k}"]`)?.classList.add('up'));
  $('#dout').innerHTML = `<h3>${esc(T.published)}</h3>${r.p ? `<button class="btn amber" data-act="seemap" data-p="${r.p}">${esc(X.seeMap)}</button>` : ''}`; if (r.p) pickProv(r.p);
}

/* ---- story ---- */
function story(id) {
  const s = byId(id); if (!s) return home();
  const words = new Set([s.th]), rel = S.filter(x => x.lang === s.lang && x.id !== id).map(x => ({ x, k:(words.has(x.th) ? 2 : 0) + x.p.filter(p => s.p.includes(p)).length })).sort((a, b) => b.k - a.k).slice(0, 5).map(o => o.x);
  const date = new Date(s.d).toLocaleDateString(st.lang === 'en' ? 'en-GB' : 'fa-AF', { day:'numeric', month:'long', year:'numeric' });
  return header() + `<main class="article" id="main"><a class="tx" href="#home">${esc(T.back)}</a>${st.light ? '' : `<div class="hero">${img(s.img)}</div>`}<div class="strap${st.light ? ' solo' : ''}"><h1>${esc(s.t)}</h1><div class="acts"><button class="tx" data-listen="${id}">${esc(T.listen)}</button><button class="tx" data-brief="${id}">${esc(T.short)}</button><button class="tx" data-ask="${esc(s.t)}">${esc(T.askThis)}</button></div></div>
  <div class="body"><div class="txt" id="txt"><p style="color:var(--mute);font-size:1em">${s.a ? esc(T.by) + ' ' + esc(s.a) + (st.lang === 'en' ? ', ' : '، ') : ''}${esc(date)}</p>${s.b.map((p, i) => `<p data-i="${i}">${esc(p)}</p>`).join('')}<p><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(T.orig)}</a></p></div><aside><h3>${esc(T.related)}</h3>${rel.map(r => `<a class="r" href="#story-${r.id}">${esc(r.t)}</a>`).join('')}</aside></div></main>` + footer();
}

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
  if (play && play.id === id) return stopListen(); stopListen();
  const s = byId(id), parts = [s.t, ...s.b]; play = { id }; if (!voiceFor(s.lang)) toast(T.noVoice);
  $$(`[data-listen="${id}"]`).forEach(b => { b.classList.add('on'); b.textContent = T.stop; });
  let i = 0; const step = () => { $$('.say').forEach(e => e.classList.remove('say')); if (i >= parts.length) return stopListen(); const el = $(`#txt [data-i="${i - 1}"]`); if (el) { el.classList.add('say'); el.scrollIntoView({ block:'center', behavior:'smooth' }); } speak(parts[i++], s.lang, step); }; step();
}
function voice(i, el) {
  const id = 'v' + i; if (play && play.id === id) return stopListen(); stopListen(); const v = C.voices[st.lang][i]; play = { id }; if (!voiceFor(st.lang)) toast(T.noVoice);
  const b = $('.bar i', el); b.style.transition = 'none'; b.style.width = 0; void b.offsetWidth; b.style.transition = `width ${ms(v.q, st.lang)}ms linear`; b.style.width = '100%'; speak(v.q, st.lang, stopListen);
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
function timeBrief(sec) { const c = { 30:[4,1], 120:[8,1], 600:[12,5] }[sec], ids = [C.lead[st.lang], ...C.grid[st.lang]].slice(0, c[0]); brief(ids.map(byId).filter(Boolean).map(s => ({ id:s.id, t:s.t, img:s.img, ms:sec * 1000 / c[0], parts:s.b.slice(0, c[1]).map(p => cut(p, sec === 30 ? 240 : 260)) })), T.brief + ': ' + { 30:T.t30, 120:T.t2, 600:T.t10 }[sec]); }
function shortOf(id) { const s = byId(id); brief(s.b.slice(0, 3).map(p => ({ id, t:s.t, img:s.img, ms:10000, parts:[cut(p, 230)] })), T.short); }

/* ---- Ask Amu: finds and quotes passages from the 70 stories. It never writes text of its own. ---- */
const STOP = new Set('the a an of in on at to for is are was were be been do does did what who whom whose why how when where which and or not it its this that these those with from by about as has have had will would can could should i me my you your we our they their he she his her happening happened happen going latest news story week today month now tell say says said afghanistan afghan afghans taliban amu در به از که این آن را با برای است هست بود شد شده می و یا چه چی چرا چگونه کی کجا خبر خبرها هفته امروز افغانستان طالبان آمو ها های وضعیت می‌گویند می‌شود په د له چې دا هغه او یا څه څنګه ولې چېرته دی ده دي شو شوي سره ته یې کې خبرونه اوونۍ نن وايي وایي افغانستان'.split(' '));
const SYN = { economy:['economic','growth','gdp'], slowing:['growth','slow'], university:['universities','education'], school:['education','universities'], women:['girls','female'], returnees:['return','refugees','deported'], journalist:['media','rsf'], snow:['roads','snowfall'], اقتصاد:['اقتصادی','اقتصادي','رشد'], دانشگاه:['دانشگاه‌ها','دانشجو'], پوهنتون:['پوهنتونونه','پوهنتونونو'], ښځو:['ښځې','نجونو'], کارگران:['کارگر','کارگران'], برېښنا:['برق'] };
const norm = t => t.toLowerCase().replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/[ًٌٍَُِّْ]/g, '');
const stem = w => /^[a-z]/.test(w) && w.length > 4 ? w.replace(/(ational|ations|ation|ions|ion|ings|ing|ies|ied|ed|es|s|y)$/, '') : w.replace(/‌?(ها|های|هایی)$/, '');
const toks = t => norm(t).split(/[^\p{L}\p{N}‌]+/u).filter(w => w.length > 1 && !STOP.has(w)).map(stem);
let IDX = null; const index = () => IDX || (IDX = S.map(s => ({ s, t:new Set(toks(s.t)), b:s.b.map(p => new Set(toks(p))) })));
function askAmu(q) {
  const raw = norm(q), I = index().filter(x => x.s.lang === st.lang), ps = MAP.provinces.filter(p => [p.en, p.fa, C.psNames[p.id]].some(a => raw.includes(norm(a)))).map(p => p.id);
  const pv = new Set(ps.flatMap(id => [prov(id).en, prov(id).fa, C.psNames[id]].flatMap(toks))), base = [...new Set(toks(q))].filter(w => !pv.has(w));
  const groups = base.map(w => [w, ...Object.entries(SYN).filter(e => stem(norm(e[0])) === w).flatMap(e => e[1].map(a => stem(norm(a))))]);
  if (!groups.length && !ps.length) { if (!raw.trim()) return null; if (/week|today|happening|latest|news|خبر|امروز|هفته|نن|اوونۍ/.test(raw)) return pack(C.grid[st.lang].slice(0, 3).map(id => ({ s:byId(id), i:0 }))); return null; }
  const df = g => I.filter(x => g.some(w => x.t.has(w) || x.b.some(b => b.has(w)))).length, W = groups.map(g => Math.log(1 + I.length / (1 + df(g))));
  const R = I.map(x => {
    let k = 0, hit = 0; groups.forEach((g, j) => { const inT = g.some(w => x.t.has(w)), nB = x.b.filter(b => g.some(w => b.has(w))).length; if (inT || nB) { hit++; k += W[j] * ((inT ? 3 : 0) + Math.min(3, nB) * .6); } });
    const inP = ps.some(p => x.s.p.includes(p)); if (ps.length) { if (!ps.some(p => x.s.pm.includes(p))) return null; k += groups.length ? 1 + inP : inP * 2 + 2 + [...pv].filter(w => x.t.has(w)).length * 3; }
    if (groups.length && hit / groups.length < .5) return null;
    const best = x.b.map((b, i) => ({ i, k:groups.reduce((a, g, j) => a + (g.some(w => b.has(w)) ? W[j] : 0), 0) + (ps.length && [...pv].some(w => b.has(w)) ? 1.5 : 0) - i * .04 })).sort((a, b) => b.k - a.k)[0]; return { s:x.s, k, i:best.i };
  }).filter(r => r && r.k > .9).sort((a, b) => b.k - a.k);
  if (!R.length) return null; return pack(R.filter(r => r.k > R[0].k * .5).slice(0, 4));
}
const pack = r => r.filter(x => x.s).map(x => ({ s:x.s, q:cut(x.s.b[x.i], 340) }));
function askOpen(q) {
  stopListen(); const d = $('#ask'), a = q ? askAmu(q) : null;
  d.innerHTML = `<div class="sh"><div class="row"><h2 id="askh">${esc(T.askTitle)}</h2><button class="tx" data-close>${esc(T.close)}</button></div><form class="askline" data-form="ask2"><input name="q" aria-label="${esc(T.askTitle)}" value="${esc(q)}" placeholder="${esc(T.askPh)}" autocomplete="off"><button class="btn amber">${esc(T.askBtn)}</button></form></div><div class="sb">${!q ? '' : a ? `<p style="font-weight:700;margin-bottom:12px">${esc(T.askFrom(a.length))}</p><div class="ans">${a.map((x, i) => `<p>${esc(x.q)} <sup><a href="#story-${x.s.id}">${n(i + 1)}</a></sup></p>`).join('')}</div><h3>${esc(T.sources)}</h3><ol class="srcs">${a.map(x => `<li><a href="#story-${x.s.id}">${esc(x.s.t)}<small>${esc(x.s.a || 'Amu')}, ${esc(new Date(x.s.d).toLocaleDateString(st.lang === 'en' ? 'en-GB' : 'fa-AF', { day:'numeric', month:'long' }))}</small></a></li>`).join('')}</ol>` : `<p style="font-size:1.15em;margin-bottom:26px">${esc(T.askEmpty)}</p>`}<h3>${esc(T.tryAsk)}</h3><div class="sug">${C.asks[st.lang].map(x => `<button data-ask="${esc(x)}">${esc(x)}</button>`).join('')}</div><p class="sub">${esc(T.askNote)}</p></div>`;
  if (!d.open) d.showModal(); d.scrollTop = 0; if (!q) $('input', d).focus();
}

/* ---- small forms ---- */
function box(html) { const d = $('#book'); d.innerHTML = html; if (!d.open) d.showModal(); }
const closer = () => `<button type="button" class="tx" data-close>${esc(T.close)}</button>`;
function book(i) {
  const q = C.people[i][1 + LI()], days = [1, 2, 3, 4].map(k => new Date(Date.now() + k * 864e5).toLocaleDateString(st.lang === 'en' ? 'en-GB' : 'fa-AF', { weekday:'long', day:'numeric', month:'short' }));
  box(`<form data-form="book"><h2>${esc(T.bookT)} ${esc(q[0])}</h2><fieldset><legend>${esc(T.pickDay)}</legend><div class="opts">${days.map((d, k) => `<label><input type="radio" name="d" value="${esc(d)}" ${k ? '' : 'checked'}><span>${esc(d)}</span></label>`).join('')}</div></fieldset><fieldset><legend>${esc(T.pickTime)}</legend><div class="opts">${[17, 17.0834, 17.1667, 19.5, 19.5834].map((h, k) => `<label><input type="radio" name="t" value="${hhmm(h)}" ${k ? '' : 'checked'}><span class="time">${hhmm(h)}</span></label>`).join('')}</div></fieldset><fieldset><label for="bt">${esc(T.topic)}</label><input id="bt" type="text" name="topic" required></fieldset><fieldset><label for="bn">${esc(T.name)}</label><input id="bn" type="text" name="name" required></fieldset><p class="sub">${esc(T.bookNote)}</p><div class="row"><button class="btn amber">${esc(T.confirm)}</button>${closer()}</div></form>`);
}
function sendForm(kind) { const h = { voice:T.voiceSend, opinion:T.opB, claim:T.factB, seeing:T.send, jan:C.ent[st.lang].janB }[kind]; box(`<form data-form="send"><h2>${esc(h)}</h2><fieldset><label for="sm">${esc(X.formT)}</label><textarea id="sm" required style="height:150px;padding:12px 14px"></textarea></fieldset><div class="row"><button class="btn amber">${esc(X.formB)}</button>${closer()}</div></form>`); }
const doneBox = (h, p) => box(`<div><h2>${esc(h)}</h2><p class="sub">${esc(p)}</p><div class="row">${closer()}</div></div>`);

/* ---- big story mode ---- */
const LIVEPOST = () => { const f = C.big.more.slice(0, ui.big).map((m, i) => [hhmm(dayH(kabul())), ...m, i === ui.big - 1]).reverse(); return [...f, ...C.big.feed.map(p => [hhmm((kabul() - p[0] / 60 + 24) % 24), ...p.slice(1), false])]; };
const posts = () => LIVEPOST().map(p => `<article class="post ${p[2]}${p[4] ? ' new' : ''}"><header><span class="time">${p[0]}</span> ${esc(pname(prov(p[1])))}. <b>${esc(T[p[2]])}</b></header><p>${esc(L(p[3]))}</p></article>`).join('');
function big() {
  const b = C.big, s = L(b.s); return `<div class="bigm">${header()}<div class="bigbar"><div class="wrap"><span>${esc(T.bigBar)}</span><a class="tx" href="#home">${esc(T.bigBack)}</a></div></div><main class="wrap bigg" id="main"><section><div class="bigp">${img(pic(s))}<div><h1>${esc(L(b.t))}</h1><p>${esc(L(b.d))}</p><div class="acts"><a class="tx on" href="#story-${s}">${esc(T.read)}</a><button class="tx" data-brief="${s}">${esc(T.short)}</button></div></div></div><div class="caught"><h2>${esc(T.caught)}</h2><ol>${L(b.pts).map(p => `<li>${esc(p)}</li>`).join('')}</ol></div></section>
  <section><h2 style="font-size:26px;margin-bottom:12px">${esc(T.incoming)}</h2><div class="row" style="margin-bottom:18px"><button class="btn amber" data-act="post" ${ui.big >= b.more.length ? 'hidden' : ''}>${esc(T.newPost)}</button><button class="tx" data-send="seeing">${esc(T.send)}</button></div><div id="posts" aria-live="polite">${posts()}</div></section></main>${footer()}</div>`;
}

/* ---- entertainment ---- */
function ent() {
  const e = C.ent[st.lang], cuts = ['en26', 'en29', 'fa33']; return `<div class="entp">${header()}<section class="enth"><div><h1>${esc(e.h)}</h1><p>${esc(e.s)}</p><button class="btn amber" data-act="mix">${esc(e.mix)}</button></div>${img(pic('fa35'))}</section><main class="wrap" id="main"><section class="two" style="gap:48px"><div><h2>${esc(e.vote)}</h2><p class="sub">${esc(e.voteS)}</p><ol class="votes">${[0, 1, 2, 3].map(i => `<li><button data-vote="${i}"><span class="k">${n(i + 1)}</span><span>${esc(e.song)}</span><span class="k" data-vn="${i}">${st.votes[i] ? '+' + n(st.votes[i]) : ''}</span></button></li>`).join('')}</ol></div><div class="jan"><h2>${esc(e.jan)}</h2><p>${esc(e.janS)}</p><button class="btn amber" data-send="jan">${esc(e.janB)}</button></div></section><section><h2>${esc(e.cuts)}</h2><div class="cuts">${cuts.map((c, i) => `<button class="cut" data-cut="${i}">${img(pic(c), '', 'loading="lazy"')}<b>${esc(e.cutsL[i])}</b></button>`).join('')}</div></section><p><a class="btn" href="#home">${esc(e.back)}</a></p></main>${footer()}</div>`;
}
const mix = i => { const e = C.ent[st.lang], c = ['en26', 'en29', 'fa33'], a = c.map((x, k) => ({ t:e.cutsL[k], img:pic(x), ms:8000, parts:[e.nav[[2, 2, 2][k]]] })); brief(i === undefined ? a : [a[i]], T.ent); };

/* ---- routing and events ---- */
function render(keep) {
  stopListen(); br = null; $$('dialog[open]').forEach(d => d.close()); ui.timers.forEach(clearInterval); ui.timers = []; ui.at = null; ui.dlkey = ''; ui.rep = null;
  T = C.ui[st.lang]; X = C.extra[st.lang]; if (!ui.dub) ui.dub = st.lang; const h = document.documentElement; h.lang = st.lang; h.dir = T.dir; document.body.className = (st.light ? 'light ' : '') + (st.night ? 'night' : '');
  const [r, id] = location.hash.slice(1).split('-'); if (r === 'story' && byId(id) && byId(id).lang !== st.lang) { st.lang = byId(id).lang; ui.dub = st.lang; save(); return render(keep); }
  $('#app').innerHTML = r === 'story' ? story(id) : r === 'entertainment' ? ent() : r === 'big' ? big() : home();
  document.title = (r === 'story' && byId(id) ? byId(id).t : r === 'entertainment' ? T.ent : r === 'big' ? L(C.big.t) : 'Amu TV') + ' | Amu';
  if ($('#rail')) { feed(); railEvents(); caption(); every(caption, 5200); pickProv(ui.prov); if (C.ui) $('#dout').innerHTML = ''; }
  liveUI(); every(liveUI, 15000); if (!keep) scrollTo({ top:0, behavior:'instant' });
}
const goTo = id => { const f = () => document.getElementById(id)?.scrollIntoView(); if (location.hash && location.hash !== '#home') { location.hash = '#home'; setTimeout(f, 120); } else f(); };
const acts = {
  menu: (b) => { const o = $('#nav').classList.toggle('open'); b.setAttribute('aria-expanded', o); }, night: () => { st.night = !st.night; save(); render(1); }, light: () => { st.light = !st.light; save(); render(1); if (st.light) toast(X.lite); },
  tolive: () => { ui.at = null; liveUI(); }, unzoom: () => pickProv(null), readrep: () => { ui.rep = readReport($('#rep').value); deskOut(); }, approve, reject: () => { ui.rep = null; $('#dout').innerHTML = ''; },
  seemap: b => { goTo('map'); const e = $(`.pv[data-pv="${b.dataset.p}"]`); e.classList.remove('flash'); void e.getBoundingClientRect(); e.classList.add('flash'); }, post: b => { ui.big++; $('#posts').innerHTML = posts(); if (ui.big >= C.big.more.length) b.hidden = true; },
  real: () => box(`<div><h2>${esc(T.about)}</h2><ul style="padding-inline-start:20px">${X.real.map(r => `<li style="margin-bottom:10px">${esc(r)}</li>`).join('')}</ul><div class="row">${closer()}</div></div>`), reset: () => { const l = st.lang; st = fresh(); st.lang = l; ui.prov = null; ui.big = 0; save(); render(); }, mix: () => mix(),
  mirrors: () => box(`<div><h2>${esc(T.blockB)}</h2><ul style="padding-inline-start:20px"><li>[Mirror address 1]</li><li>[Mirror address 2]</li><li>[Telegram, WhatsApp, satellite details]</li></ul><div class="row">${closer()}</div></div>`)
};
document.addEventListener('click', e => {
  const b = e.target.closest('a,button,[data-pv]'); if (!b) { if (e.target.matches('dialog.sheet,dialog.box')) e.target.close(); return; } const d = b.dataset;
  if (b.matches('a[href^="#story"]') && b.getAttribute('href') === location.hash) $$('dialog[open]').forEach(x => x.close());
  if (d.go) { e.preventDefault(); $('#nav')?.classList.remove('open'); return goTo(d.go); }
  if (d.lang) { st.lang = d.lang; ui.dub = d.lang; st.theme = 'all'; save(); if (location.hash.startsWith('#story')) location.hash = '#home'; else render(1); return; }
  if (d.act) return acts[d.act]?.(b);
  if (d.pv) return pickProv(ui.prov === d.pv ? null : d.pv);
  if (d.dub) { ui.dub = d.dub; ui.capi = (ui.capi || 0) - 1; caption(); $$('[data-dub]').forEach(x => x.setAttribute('aria-pressed', x === b)); return; }
  if (d.time) return timeBrief(+d.time); if (d.brief) return shortOf(d.brief); if (d.listen) return listen(d.listen, b); if (d.voice) return voice(+d.voice, b);
  if (d.ask) return askOpen(d.ask); if (d.book) return book(+d.book); if (d.send) return sendForm(d.send); if (d.cut) return mix(+d.cut);
  if (d.theme) { st.theme = d.theme; save(); feed(); $(`[data-theme="${d.theme}"]`)?.focus({ preventScroll:true }); return; }
  if (d.follow) { const on = st.follow.includes(d.follow); st.follow = on ? st.follow.filter(x => x !== d.follow) : [...st.follow, d.follow]; save(); b.setAttribute('aria-pressed', !on); if (b.matches('.tx')) b.classList.toggle('on', !on); b.textContent = on ? d.label : T.following; return; }
  if (d.remind) { const i = +d.remind; st.remind = st.remind.includes(i) ? st.remind.filter(x => x !== i) : [...st.remind, i]; save(); return liveUI(); }
  if (d.vote) { st.votes[d.vote] = (st.votes[d.vote] || 0) + 1; save(); $(`[data-vn="${d.vote}"]`).textContent = '+' + n(st.votes[d.vote]); return; }
  if (d.br) { if (d.br === 'close') $('#brief').close(); else if (d.br === 'toggle') { br.on = !br.on; b.textContent = br.on ? T.pause : T.play; } else move(d.br === 'next' ? 1 : -1); return; }
  if ('close' in d) b.closest('dialog').close();
});
document.addEventListener('submit', e => { const f = e.target, k = f.dataset.form; e.preventDefault(); if (k === 'ask' || k === 'ask2') { const q = f.elements.q.value.trim(); return askOpen(q); } if (k === 'letter') { f.reset(); return toast(X.formD); } if (k === 'book') return doneBox(T.done, `${f.elements.d.value}, ${f.elements.t.value}. ${T.doneS}`); if (k === 'send') return doneBox(X.formB, X.formD); });
document.addEventListener('change', e => { if (e.target.id === 'pvs') pickProv(e.target.value); });
document.addEventListener('pointerover', e => { const p = e.target.closest?.('[data-pv]'), h = $('#plh'); if (h) label(h, p && p.dataset.pv !== ui.prov ? prov(p.dataset.pv) : null, ui.k || 1); });
$('#brief').addEventListener('close', () => { br = null; $('#brief').innerHTML = ''; });
addEventListener('keydown', e => { if (!br) return; const f = T.dir === 'rtl' ? -1 : 1; if (e.key === 'ArrowRight') move(f); if (e.key === 'ArrowLeft') move(-f); });
addEventListener('hashchange', () => render()); if (window.speechSynthesis) speechSynthesis.getVoices();
render();
})();
