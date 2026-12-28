'use strict'
/* Reads the novel aloud, live, with offline voices on this PC or the voices of
   Windows. Loaded before app.js, whose helpers it uses once the app is running. */

// A voice is "pc:<number>" or "win:<name>". Empty means the app picks one.
const nar = { on: false, paused: false, t: 0, ch: 0, idx: 0, items: [], roles: {}, aud: null, hold: 0, stale: false, round: 1 }
const clips = new Map() // the next pieces and the last few, in memory only
const SAMPLE = { hi: 'दरवाज़े धीरे से खुले, और शहर जागने लगा।', es: 'Las puertas se abrieron despacio y la ciudad empezó a despertar.', fr: "Les portes s'ouvrirent lentement et la ville commença à s'éveiller.", it: 'Le porte si aprirono lentamente e la città cominciò a svegliarsi.', 'pt-br': 'Os portões se abriram devagar e a cidade começou a acordar.', en: 'The gates opened slowly, and the city beyond them began to wake.' }
let voiceInfo = null

const WOMEN = /female|zira|hazel|susan|heera|catherine|linda|aria|jenny|michelle|sonia|libby|neerja|swara|kalpana|natasha|clara|emma|\bava\b|\bana\b|haruka|hedda|katja|hortense|denise|helena|sabina|elvira|elsa|maria|huihui|yaoyao|xiaoxiao|heami/i
const MEN = /\bmale|david|mark|george|james|richard|ravi|\bguy\b|ryan|brian|andrew|christopher|\beric\b|roger|steffan|thomas|prabhat|madhur|hemant|stefan|conrad|paul|claude|pablo|cosimo|ichiro|kangkang|yunxi|pavel/i
const winSex = v => WOMEN.test(v.name) ? 'f' : MEN.test(v.name) ? 'm' : ''
const winShort = v => v.name.replace(/^Microsoft /, '').replace(/ (Desktop|Online \(Natural\)).*| - .*/g, '')
const winVoices = () => window.speechSynthesis ? speechSynthesis.getVoices() : []
// Windows fills its voice list a moment after the first request.
let winWait = null
function winReady () {
  if (winWait) return winWait
  if (winVoices().length || !window.speechSynthesis) return Promise.resolve()
  return winWait = new Promise(resolve => { speechSynthesis.addEventListener('voiceschanged', resolve, { once: true }); setTimeout(resolve, 1500) })
}
function langOf (text) {
  const own = /[\u0900-\u097f]/.test(text) ? 'hi' : /[\u3040-\u30ff]/.test(text) ? 'ja' : /[\uac00-\ud7af]/.test(text) ? 'ko' : /[\u4e00-\u9fff]/.test(text) ? 'zh' : /[\u0400-\u04ff]/.test(text) ? 'ru' : ''
  if (own) return own
  // Translated novels often still carry the language of the original.
  const l = (book?.lang || 'en').slice(0, 2).toLowerCase(); return /^(hi|ja|ko|zh|ru|un|mu)$/.test(l) || !/^[a-z]{2}$/.test(l) ? 'en' : l
}
const pcReady = () => !!voiceInfo?.status.ready
const pcVoice = v => voiceInfo?.voices.find(x => 'pc:' + x.id === v)
function pcPick (role, lang) {
  const l = pcReady() ? voiceInfo.voices.filter(v => v.lang.slice(0, 2) === lang) : []
  const f = l.filter(v => v.gender === 'f')
  return role === 'n' ? l[0] : role === 'm' ? l.find(v => v.gender === 'm') || l[0] : f[1] || f[0] || l[0]
}
function winPick (role, lang) {
  const all = winVoices(); const l = all.filter(v => v.lang.toLowerCase().startsWith(lang)); const from = l.length ? l : all
  const best = [...from].sort((a, b) => /natural/i.test(b.name) - /natural/i.test(a.name))
  return (role === 'n' ? best[0] : best.find(v => winSex(v) === role) || best[0])
}
function resolve (v, role, text) {
  const lang = langOf(text)
  if (v.startsWith('win:')) return v
  const p = pcReady() && pcVoice(v)
  if (p && (p.lang === 'hi') === (lang === 'hi') && !/^(ja|ko|zh|ru)$/.test(lang)) return v
  const a = pcPick(role, lang); return a ? 'pc:' + a.id : 'win?' + role
}
function voiceFor (seg) {
  if (ui.cast && seg.s) {
    const own = nar.roles[seg.w]?.voice; const g = seg.g === 'm' || seg.g === 'f' ? seg.g : ''
    if (own) return resolve(own, g || 'n', seg.t)
    if (g) return resolve(g === 'm' ? ui.voiceM : ui.voiceF, g, seg.t)
  }
  return resolve(ui.voice, 'n', seg.t)
}
function voiceName (v) {
  if (v.startsWith('pc:')) return pcVoice(v)?.name || 'Offline voice'
  if (v.startsWith('win?')) { const x = winPick(v[4], langOf('a')); return x ? winShort(x) : 'Windows voice' }
  const x = winVoices().find(w => w.name === v.slice(4)); return x ? winShort(x) : 'Windows voice'
}

/* Long text is cut at sentence ends: Windows voices can stop partway through a
   long paragraph, and pausing goes back to the start of a piece. */
function pieces (text, max) {
  if (text.length <= max) return [text]
  const out = []; let cur = ''
  for (const s of text.match(/[^.!?…。！？]+[.!?…。！？]*["”’)\]]*\s*|[.!?…。！？]+\s*/g) || [text]) {
    if (cur && cur.length + s.length > max) { out.push(cur.trim()); cur = '' }
    cur += s
    while (cur.length > max * 2) { const at = cur.lastIndexOf(' ', max); const n = at > 0 ? at : max; out.push(cur.slice(0, n).trim()); cur = cur.slice(n) }
  }
  if (cur.trim()) out.push(cur.trim())
  return out
}
async function narBuild (c) {
  const id = book.id
  const [sp, people] = await Promise.all([api(`speech?b=${id}&ch=${c}`), api('cast?b=' + id), loadVoices()])
  if (book?.id !== id) return null
  nar.roles = Object.fromEntries(people.map(p => [p.name, p]))
  const items = []
  sp.forEach((segs, b) => {
    let last = null
    for (const s of segs || []) {
      if (!/[\p{L}\p{N}]/u.test(s.t)) continue
      const v = voiceFor(s); const who = ui.cast && s.s ? s.w || '' : ''
      if (last && last.v === v && last.who === who) last.text += ' ' + s.t
      else { last = { b, v, who, text: s.t }; items.push(last) }
    }
  })
  return items.flatMap(x => pieces(x.text, x.v.startsWith('pc:') ? 160 : 220).map(text => ({ ...x, text })))
}
const narAt = b => { const i = nar.items.findIndex(x => x.b >= b); return i < 0 ? nar.items.length : i }

const narStart = run(async (c, block) => {
  narHush(); const t = ++nar.t
  nar.on = true; nar.paused = false; nar.stale = false; nar.ch = c; nar.items = []; nar.hold = 0; narBar('Getting ready…')
  try {
    const items = await narBuild(c)
    if (t !== nar.t || !items) return
    nar.items = items; nar.idx = narAt(block); narPlay()
  } catch (e) { if (t === nar.t) { narStop(); throw e } }
})
// narHush silences the current piece without forgetting the place.
function narHush () {
  nar.t++; nar.round = Math.max(Date.now(), nar.round + 1) // pieces still waiting for the engine are dropped
  if (nar.aud) { nar.aud.onended = nar.aud.onerror = null; nar.aud.pause(); URL.revokeObjectURL(nar.aud.src); nar.aud = null }
  window.speechSynthesis?.cancel()
}
function narStop () { if (!nar.on) return; narHush(); nar.on = false; nar.items = []; narMark(); $('#player').hidden = true; $('#b-listen').setAttribute('aria-pressed', false) }
function narFail (e) { narHush(); nar.paused = true; narBar(); toast(e.message) }

function clip (x) {
  const k = x.v + x.text
  if (!clips.has(k)) {
    const p = sound(x.v, x.text)
    p.catch(() => { if (clips.get(k) === p) clips.delete(k) }); clips.set(k, p)
    if (clips.size > 12) clips.delete(clips.keys().next().value)
  }
  return clips.get(k)
}
async function sound (v, text) {
  const r = await fetch('/api/say', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ voice: +v.slice(3), lang: pcVoice(v).lang, text, round: nar.round }) })
  if (!r.ok) throw new Error((await r.json()).error)
  return new Blob([await r.arrayBuffer()], { type: 'audio/wav' })
}
async function narPlay () {
  const x = nar.items[nar.idx]; const t = ++nar.t
  if (!x) return narChapterEnd()
  narMark(); narFollow(); narBar()
  if (!x.v.startsWith('pc:')) {
    if (!winVoices().length) return narFail(new Error('No Windows voices were found on this PC. Add one in Windows Settings, under Time and language, then Speech.'))
    const u = nar.u = new SpeechSynthesisUtterance(x.text) // kept, or it can be dropped before it ends
    const lang = langOf(x.text)
    const v = x.v.startsWith('win?') ? winPick(x.v[4], lang) : winVoices().find(w => w.name === x.v.slice(4)) || winPick('n', lang)
    u.voice = v; u.lang = v.lang; u.rate = ui.rate
    u.onend = () => { if (t === nar.t) narNext() }
    u.onerror = e => { if (t === nar.t && e.error !== 'canceled' && e.error !== 'interrupted') narFail(new Error('This Windows voice could not read the text. Try another voice.')) }
    speechSynthesis.speak(u)
    return
  }
  try {
    const waiting = setTimeout(() => { if (t === nar.t) narBar('Preparing the voice…') }, 400)
    let b
    // It may have been waiting when the listener skipped, and was dropped then.
    try { b = await clip(x).catch(e => { if (t !== nar.t || e.message !== 'no longer needed') throw e; return clip(x) }) } finally { clearTimeout(waiting) }
    if (t !== nar.t) return
    const a = nar.aud = new Audio(URL.createObjectURL(b))
    a.playbackRate = ui.rate
    a.onended = () => { if (t === nar.t) { URL.revokeObjectURL(a.src); nar.aud = null; narNext() } }
    a.onerror = () => { if (t === nar.t) narFail(new Error('This audio could not be played.')) }
    narBar(); await a.play()
    // The next pieces are made early, so there is no gap.
    let n = 0; for (let i = nar.idx + 1; i < nar.items.length && n < 3; i++) if (nar.items[i].v.startsWith('pc:')) { n++; clip(nar.items[i]).catch(() => {}) }
  } catch (e) { if (t === nar.t) narFail(e) }
}
const narNext = run(async () => {
  if (nar.stale) { // the text or a voice changed during this piece
    const t = nar.t; const b = nar.items[nar.idx].b; nar.stale = false
    const items = await narBuild(nar.ch); if (t !== nar.t || !items) return
    nar.items = items; nar.idx = narAt(b + 1)
  } else nar.idx++
  narPlay()
})
async function narChapterEnd () {
  if (nar.ch + 1 >= book.chapters) { narStop(); toast('That was the end of the novel.'); return }
  if (!ui.autoNext) { narStop(); toast('End of the chapter.'); return }
  const c = nar.ch + 1; const t = nar.t
  await load(c, { nar: true }); if (t === nar.t && nar.on) narStart(c, 0)
}
// The first time, the reader chooses between the better voices and starting now.
const narBegin = run(async () => {
  const b = place().block; await loadVoices(true)
  if (pcReady() || ui.asked || voiceInfo.status.phase) return narStart(ch, b)
  const go = f => () => { ui.asked = true; saveUI(); $('#dlg').close(); f() }
  dialog(false, h('h2', {}, 'Choose how to listen'), h('p', {}, 'Natural voices run on this PC, work offline on any novel, and cost nothing. They need one download of about 360 MB.'),
    h('p', { className: 'note' }, 'Windows voices work right away but sound more mechanical. You can change this later under Voices.'),
    h('div', { className: 'acts' }, h('button', { className: 'main', onclick: go(() => { if (panel !== 'voice') openPanel('voice'); getVoices() }) }, 'Download natural voices'), h('button', { onclick: go(() => narStart(ch, b)) }, 'Use Windows voices')))
})
function narToggle () {
  if (!nar.on) return narBegin()
  if (nar.paused) {
    nar.paused = false; nar.hold = 0
    if (nar.aud) { nar.aud.play(); narBar(); return }
    return nar.items.length ? narPlay() : narStart(nar.ch, 0)
  }
  nar.paused = true
  if (nar.aud) nar.aud.pause(); else narHush()
  narBar()
}
function narSkip (d) {
  if (!nar.items.length) return
  const b = nar.items[nar.idx]?.b ?? 0
  let i = nar.idx
  if (d > 0) { while (i < nar.items.length && nar.items[i].b === b) i++ } else { i = narAt(b); if (i === nar.idx && i > 0) i = narAt(nar.items[i - 1].b) }
  narHush(); nar.idx = i; nar.paused = false; nar.hold = 0; narPlay()
}
// Called after a chapter is shown. Moving to another chapter takes the narrator along.
function narLoaded (i, to) {
  if (!nar.on || to.nar) return
  if (i === nar.ch) narMark(); else if (!nar.paused) narStart(i, place().block); else narStop()
}
const narRevoice = run(async () => { // new voices take effect at the current paragraph
  if (!nar.on || !nar.items.length) return
  const b = (nar.items[nar.idx] || { b: 0 }).b; const was = nar.paused
  if (!was) return narStart(nar.ch, b)
  narHush(); const items = await narBuild(nar.ch); if (items) { nar.items = items; nar.idx = narAt(b) }; narBar()
})
function narRate (r) {
  ui.rate = r; saveUI()
  if (nar.aud) nar.aud.playbackRate = r; else if (nar.on && !nar.paused && nar.items.length) { narHush(); narPlay() }
}

function narMark () {
  for (const e of document.querySelectorAll('#page .say')) e.classList.remove('say')
  const x = nar.items[nar.idx]; if (nar.on && x && nar.ch === ch) $(`#page [data-b="${x.b}"]`)?.classList.add('say')
}
function narFollow () {
  if (Date.now() < nar.hold || nar.ch !== ch) return // the reader is looking elsewhere
  const e = $('#page .say'); if (!e) return
  const r = e.getBoundingClientRect(); const v = view.getBoundingClientRect()
  if (paged()) { if (r.left < v.left - 2 || r.left > v.right - 4) { goEl(e); moved() } } else if (r.top < v.top || r.bottom > v.bottom - 20) view.scrollTop += r.top - v.top - v.height * 0.2
}
function narBar (note) {
  const p = $('#player'); p.hidden = false; $('#b-listen').setAttribute('aria-pressed', true)
  const x = nar.items[nar.idx]
  p.replaceChildren(
    h('button', { className: 'quiet', title: 'Previous paragraph', onclick: () => narSkip(-1) }, 'Back'),
    h('button', { className: 'main', title: 'Play or pause (L)', onclick: narToggle }, nar.paused ? 'Play' : 'Pause'),
    h('button', { className: 'quiet', title: 'Next paragraph', onclick: () => narSkip(1) }, 'Skip'),
    h('span', { className: 'now' }, note || (x ? (x.who ? x.who + ', ' : '') + 'read by ' + voiceName(x.v) : '')),
    h('select', { 'aria-label': 'Speed', onchange: e => narRate(+e.target.value) }, [0.7, 0.8, 0.9, 1, 1.1, 1.2, 1.35, 1.5, 1.75, 2].map(r => h('option', { value: r, selected: r === ui.rate }, r + '×'))),
    h('button', { className: 'quiet', onclick: () => openPanel('voice') }, 'Voices'),
    h('button', { className: 'quiet', onclick: narStop }, 'Stop'))
}

/* ---------- choosing voices ---------- */
async function loadVoices (fresh) {
  await winReady()
  if (!voiceInfo || fresh) voiceInfo = await api('voices')
  return voiceInfo
}
function voiceSelect (label, val, auto, on) {
  const pc = pcReady() ? voiceInfo.voices : []
  const opt = (v, t) => h('option', { value: v, selected: v === val }, t)
  const group = (name, l) => l.length > 0 && h('optgroup', { label: name }, l)
  const e = v => opt('pc:' + v.id, `${v.name}, ${v.about}` + (v.lang === 'en' ? '' : v.gender === 'f' ? ', woman' : ', man'))
  const known = !val || pc.some(v => 'pc:' + v.id === val) || winVoices().some(v => 'win:' + v.name === val)
  return h('select', { 'aria-label': label, onchange: x => on(x.target.value) }, opt('', auto), !known && opt(val, 'A voice that is not available now'),
    group('Women', pc.filter(v => v.lang === 'en' && v.gender === 'f').map(e)), group('Men', pc.filter(v => v.lang === 'en' && v.gender === 'm').map(e)), group('Other languages', pc.filter(v => v.lang !== 'en').map(e)),
    group('Windows voices', winVoices().map(v => opt('win:' + v.name, `${winShort(v)}, ${v.lang}` + ({ f: ', woman', m: ', man' }[winSex(v)] || '')))))
}
const hear = run(async (role, val) => {
  const v = resolve(val, role, SAMPLE.en)
  if (nar.on && !nar.paused) narToggle()
  nar.try?.pause(); window.speechSynthesis?.cancel()
  const pc = pcVoice(val) || pcVoice(v)
  if (pc && !v.startsWith('win')) { const a = nar.try = new Audio(URL.createObjectURL(await sound('pc:' + pc.id, SAMPLE[pc.lang]))); a.playbackRate = ui.rate; a.onended = () => URL.revokeObjectURL(a.src); await a.play(); return }
  const w = v.startsWith('win?') ? winPick(role, 'en') : winVoices().find(x => x.name === v.slice(4))
  if (!w) throw new Error('No Windows voices were found on this PC.')
  const u = nar.u = new SpeechSynthesisUtterance(SAMPLE.en); u.voice = w; u.lang = w.lang; u.rate = ui.rate
  speechSynthesis.speak(u)
})
/* The one-time download of the offline voices. */
let polling = false
async function pollVoices () {
  if (polling) return
  polling = true
  try {
    do { await new Promise(resolve => setTimeout(resolve, 600)); voiceInfo = await api('voices'); drawGet() } while (voiceInfo.status.phase)
  } finally { polling = false }
  redraw()
  if (pcReady()) { toast('The natural voices are ready.'); narRevoice() }
}
const getVoices = run(async () => { await api('voices', { do: 'download' }); await loadVoices(true); redraw(); drawGet(); run(pollVoices)() })
function drawGet () {
  const s = voiceInfo.status; const pct = s.total ? Math.floor(s.done / s.total * 100) : 0
  for (const e of document.querySelectorAll('.getv')) {
    e.replaceChildren(...(s.phase ? [h('p', {}, s.phase === 'unpack' ? 'Installing the voices. This takes a minute or two.' : `Downloading: ${Math.round(s.done / 1e6)} of ${Math.round(s.total / 1e6)} MB`), h('div', { className: 'm' }, h('i', { style: `width:${s.phase === 'unpack' ? 100 : pct}%` })), h('div', { className: 'acts' }, h('button', { onclick: run(() => api('voices', { do: 'cancel' })) }, 'Stop'))]
      : [h('p', {}, 'Natural voices run on this PC, work offline and cost nothing. They need one download of about 360 MB.'), s.error && h('p', { className: 'err' }, s.error[0].toUpperCase() + s.error.slice(1) + '.'), h('button', { className: 'main', onclick: getVoices }, s.done ? 'Continue the download' : 'Download natural voices')]).filter(Boolean))
  }
}
async function pVoice () {
  await loadVoices(true); const people = book ? await api('cast?b=' + book.id) : []
  const pick = (label, k, role, auto) => h('div', { className: 'f' }, h('span', {}, label), h('div', { className: 'pair' }, voiceSelect(label, ui[k], auto, x => { ui[k] = x; saveUI(); narRevoice() }), h('button', { onclick: () => hear(role, ui[k]) }, 'Hear')))
  const autoName = role => { const v = resolve('', role, SAMPLE.en); return 'Automatic (' + voiceName(v) + ')' }
  if (!pcReady()) setTimeout(() => { drawGet(); if (voiceInfo.status.phase) run(pollVoices)() })
  return ['Voices', !pcReady() && h('div', { className: 'getv' }), pick('Narrator', 'voice', 'n', autoName('n')),
    check('Use different voices for characters', ui.cast, x => { ui.cast = x; saveUI(); redraw(); narRevoice() }),
    ui.cast && pick('Men without their own voice', 'voiceM', 'm', autoName('m')), ui.cast && pick('Women without their own voice', 'voiceF', 'f', autoName('f')),
    check('Continue to the next chapter', ui.autoNext, x => { ui.autoNext = x; saveUI() }),
    ui.cast && book && h('h3', {}, 'Characters'), ui.cast && book && castList(people),
    pcReady() && h('div', { className: 'acts', style: 'margin-top:18px' }, h('button', { className: 'link', onclick: () => dialog(false, h('h2', {}, 'Remove the natural voices?'), h('p', {}, 'This frees about 400 MB. Reading aloud will use Windows voices until you download them again.'), h('div', { className: 'acts' }, h('button', { className: 'main', onclick: run(async () => { narStop(); await api('voices', { do: 'remove' }); clips.clear(); $('#dlg').close(); await loadVoices(true); redraw() }) }, 'Remove'), h('button', { onclick: () => $('#dlg').close() }, 'Cancel'))) }, 'Remove the natural voices from this PC'))]
}
function castList (people) {
  if (!people.length) return h('p', { className: 'note' }, 'No speaking characters were found. This needs English text with quotation marks, so the narrator reads everything.')
  const list = h('div')
  const save = (p, o) => run(async () => { Object.assign(p, o); await api('cast', { b: book.id, name: p.name, voice: p.voice, gender: p.gender }); narRevoice() })()
  const row = p => h('div', { className: 'item who' }, h('div', { className: 'top' }, h('span', { className: 't' }, p.name), h('small', {}, plural(p.lines, 'line'))),
    h('div', { className: 'pair' }, h('select', { 'aria-label': p.name + ' is', onchange: e => save(p, { gender: e.target.value }) }, [['', { m: 'Man (guess)', f: 'Woman (guess)' }[p.guess] || 'Not known'], ['m', 'Man'], ['f', 'Woman']].map(([k, t]) => h('option', { value: k, selected: k === p.gender }, t))),
      voiceSelect('Voice for ' + p.name, p.voice, 'Default voice', x => save(p, { voice: x })), h('button', { onclick: () => { const g = p.gender || p.guess; hear(g || 'n', p.voice || (g === 'm' ? ui.voiceM : g === 'f' ? ui.voiceF : ui.voice)) } }, 'Hear')))
  let all = false
  const draw = q => { const l = people.filter(p => !q || p.name.toLowerCase().includes(q)); const n = all || q ? 300 : 8; list.replaceChildren(...l.slice(0, n).map(row), ...(l.length > n && !q && !all ? [h('button', { className: 'link', onclick: () => { all = true; draw('') } }, `Show all ${l.length}`)] : [])) }
  draw('')
  return h('div', {}, h('p', { className: 'note' }, 'The app guesses who is speaking. If a line is wrong, select it in the novel and choose Speaker.'), people.length > 8 && h('div', { className: 'f' }, h('input', { type: 'search', placeholder: 'Find a character', oninput: e => draw(e.target.value.trim().toLowerCase()) })), list)
}
const speakerOf = run(async (bs) => {
  const [people, sp] = await Promise.all([api('cast?b=' + book.id), api(`speech?b=${book.id}&ch=${ch}`)])
  const lines = bs.filter(b => sp[b]?.some(s => s.s)); if (!lines.length) return toast('There is no speech in quotation marks here.')
  const now = sp[lines[0]].find(s => s.s); const other = h('input', { type: 'text', placeholder: 'Another name', maxLength: 60 })
  const set = who => run(async () => { for (const b of lines) await api('cast/line', { b: book.id, ch, block: b, who }); if (who && who[0] !== '@' && !people.some(p => p.name === who)) await api('cast', { b: book.id, name: who, voice: '', gender: '' }); nar.stale = nar.on; $('#dlg').close(); toast('Speaker saved.') })()
  const b = (who, t) => h('button', { type: 'button', onclick: () => set(who) }, t)
  dialog(false, h('h2', {}, 'Who says this?'), h('p', { className: 'prev' }, now.t.slice(0, 160)), h('p', { className: 'note' }, 'Now: ' + (now.w || { m: 'a man', f: 'a woman' }[now.g] || 'not known, read by the narrator')),
    h('div', { className: 'seg pick' }, people.slice(0, 40).map(p => b(p.name, p.name))), h('div', { className: 'seg pick' }, b('@m', 'Another man'), b('@f', 'Another woman'), b('@n', 'Narrator'), b('', 'Let the app guess')),
    h('form', { className: 'f', onsubmit: e => { e.preventDefault(); if (other.value.trim()) set(other.value.trim()) } }, h('div', { className: 'pair' }, other, h('button', {}, 'Save'))), h('div', { className: 'acts' }, h('button', { onclick: () => $('#dlg').close() }, 'Cancel')))
})
const libVoice = run(async () => { libAgain = libVoice; const [t, ...k] = await pVoice(); dialog(false, h('h2', {}, t), ...k, h('div', { className: 'acts', style: 'margin-top:14px' }, h('button', { className: 'main', onclick: () => $('#dlg').close() }, 'Done'))) })
