'use strict'
/* Full screen while reading or writing: the options hide, and a small handle at
   the top middle brings them back. The page moves down to make room for them. */
let tabT; let peeking = false; let told = false
const peekBtn = h('button', { id: 'peek', hidden: true, onmousedown: e => e.preventDefault(), onclick: () => setPeek(!peeking) })
document.body.append(peekBtn)

const deepNow = () => !full ? '' : book && !$('#reader').hidden ? 'read' : inWriter && !$('#w-desk').hidden && !wIsFocus() ? 'write' : ''
function fullLook () {
  const was = document.body.dataset.deep || ''; const now = deepNow(); if (was === now) return
  const at = book && !$('#reader').hidden ? place().block : -1
  if (now) document.body.dataset.deep = now; else delete document.body.dataset.deep
  setPeek(false); clearTimeout(tabT); peekBtn.hidden = true
  if (at >= 0) { layout(); goBlock(at) }
  if (!now) return
  showTab(4000)
  if (!told && !ui.peekTold) { told = ui.peekTold = true; saveUI(); toast(`The options are hidden. To get them back, move the mouse to the top and click the small bar there. ${FULLKEY} leaves full screen.`) }
}
function showTab (ms) { peekBtn.hidden = false; clearTimeout(tabT); if (ms) tabT = setTimeout(() => { if (!peeking && !peekBtn.matches(':hover,:focus-visible')) peekBtn.hidden = true }, ms) }
function setPeek (on) {
  // Pages keep their height, or their text would be divided anew.
  view.style.height = on && document.body.dataset.deep === 'read' && paged() ? view.clientHeight + 'px' : ''
  peeking = on; document.body.classList.toggle('peek', on)
  peekBtn.title = on ? 'Hide the options' : 'Show the options (F10)'; peekBtn.setAttribute('aria-label', on ? 'Hide the options' : 'Show the options'); peekBtn.setAttribute('aria-expanded', on)
  if (on) showTab(); else { closeMenu(); showTab(1200) }
  if (!document.body.dataset.deep) peekBtn.hidden = true
}
new MutationObserver(fullLook).observe($('#reader'), { attributes: true, attributeFilter: ['hidden'] })
for (const e of [$('#writer'), $('#w-desk')]) new MutationObserver(fullLook).observe(e, { attributes: true, attributeFilter: ['hidden', 'class'] })
const isDeep = () => !!document.body.dataset.deep
let nearTop = false
document.addEventListener('mousemove', e => { if (!isDeep() || peeking) return; const n = e.clientY < 36; if (n) showTab(); else if (nearTop) showTab(1200); nearTop = n })
document.addEventListener('wheel', e => { if (!isDeep() || e.ctrlKey || !e.target.closest('#view,#w-scroll')) return; if (e.deltaY < 0) { if (!peeking) showTab(2500) } else if (peeking) setPeek(false) }, { passive: true })
// A click on the page closes the options, and so does a choice in them. The
// page moves only after the click, so that links and selected words still work.
document.addEventListener('click', e => { if (peeking && (!e.target.closest('#menu,#drop,#peek,#reader>.bar') || e.target.closest('#drop button,#reader>.bar button'))) setPeek(false) })
document.addEventListener('keydown', e => {
  if (!isDeep() || $('#dlg').open) return
  if (e.key === 'F10') { e.preventDefault(); e.stopImmediatePropagation(); setPeek(!peeking); if (peeking) $('#menu button').focus() } else if (e.key === 'Escape' && peeking && menuOpen < 0) { e.preventDefault(); e.stopImmediatePropagation(); setPeek(false) }
}, true)
// The system can also change full screen by itself, as a Mac's green button does.
addEventListener('resize', wait(run(async () => { const r = window.runtime; if (!r) return; const f = await r.WindowIsFullscreen(); if (f !== full) { full = f; drawWin() } }), 250))
