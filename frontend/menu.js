'use strict'
/* File, Settings and Help, the same on every screen. */
const VERSION = '1.0.0' // also in wails.json
const KEYS = [
  ['Anywhere', [['Ctrl+O', 'Open a book'], ['F1', 'This list'], ['F11', 'Full screen']]],
  ['Reading', [['← → Space', 'Turn the page'], ['Ctrl+← Ctrl+→', 'Previous or next chapter'], ['O', 'Switch between the original and your translated or edited text'], ['Ctrl+F', 'Search'], ['Ctrl++ Ctrl+-', 'Larger or smaller text'], ['C', 'Chapters'], ['B', 'Bookmark this place'], ['M', 'Bookmarks and notes'], ['N', 'Names and words'], ['A', 'AI'], ['I', 'Pictures'], ['Esc', 'Close a panel, or go back to the library']]],
  ['Narrator', [['L', 'Listen or pause'], ['S', 'Skip one paragraph'], ['W', 'Back one paragraph']]],
  ['Be a Writer', [['Ctrl+B Ctrl+I Ctrl+U', 'Bold, italics, underline'], ['Ctrl+Shift+N', 'Footnote'], ['Ctrl+F', 'Find and replace'], ['Ctrl+Z Ctrl+Y', 'Undo or redo'], ['F9', 'Focus on the page']]]
]
const keysBox = () => {
  const keys = k => k.split(' ').flatMap(x => [h('kbd', {}, x), ' '])
  dialog(true, h('h2', {}, 'Keyboard shortcuts'), h('div', { className: 'keys' }, KEYS.map(([t, l]) => h('section', {}, h('h3', {}, t), h('dl', {}, l.flatMap(([k, d]) => [h('dt', {}, keys(k)), h('dd', {}, d)]))))), h('div', { className: 'acts' }, h('button', { className: 'main', onclick: () => $('#dlg').close() }, 'Close')))
}
const GUIDE = [
  ['Open a novel', 'Choose File, then Open book, or drop a file on the window. EPUB, PDF and ZIP files work. The library keeps its own copy.'],
  ['Fix a wrong name', 'Select the word in the text and choose Fix word. You can change it in this novel or in all of them.'],
  ['Translate', 'Open AI, choose your tool and language, then this chapter or the whole novel. To see the text from before, use the Original button at the top.'],
  ['Listen', 'Press Listen. The narrator reads the text on the page, original or translated, with a voice for its language. Voices has more to choose from.'],
  ['Notes and bookmarks', 'Select words and choose Note, or use the bookmark sign at the top.'],
  ['Write your own', 'Choose File, then Be a Writer.'],
  ['Take a novel elsewhere', 'Choose File, then Export. You get a new EPUB with your changes, translations and pictures.']
]
const guideBox = () => dialog(true, h('h2', {}, 'How to use Tez Reader'), h('div', { className: 'guide' }, GUIDE.flatMap(([t, d]) => [h('h3', {}, t), h('p', {}, d)])), h('div', { className: 'acts' }, h('button', { className: 'main', onclick: () => $('#dlg').close() }, 'Close'), h('button', { onclick: keysBox }, 'Keyboard shortcuts')))
const aboutBox = () => dialog(false, h('h2', {}, 'Tez Reader ' + VERSION), h('p', {}, 'A fast novel reader with word fixes, AI translation, an offline narrator and a place to write.'), h('p', { className: 'note' }, 'Your novels stay on this PC. Text is sent out only when you use an online AI tool.'), h('div', { className: 'acts' }, h('button', { className: 'main', onclick: () => $('#dlg').close() }, 'Close')))

async function fileMenu () {
  const recent = (await api('library')).filter(b => b.id !== book?.id).sort((a, b) => b.opened - a.opened).slice(0, 5)
  return [
    ['Open book…', pick, 'Ctrl+O'],
    ...recent.length ? ['Open recent', ...recent.map(b => [b.title, run(async () => { await flush(); await openBook({ id: b.id }) })])] : [], '',
    (book || inWriter) && ['Library', run(library)],
    (!inWriter || W) && [W ? 'My novels' : 'Be a Writer', W ? run(wHome) : run(async () => { await library(); await enterWriter() })], '',
    (inWriter ? W : book) && ['Export as EPUB…', () => W ? $('#w-export').click() : exportBook()],
    ['Library folder…', folderBox], '',
    window.runtime && ['Exit', run(async () => { await flush(); await wFlush(); window.runtime.Quit() })]
  ]
}
const settingsMenu = () => [
  ['Appearance…', () => W || inWriter ? pageLook() : book ? panel === 'look' || openPanel('look') : libLook()],
  ['Voices…', () => book && !inWriter ? panel === 'voice' || openPanel('voice') : libVoice()],
  ['AI tools…', () => aiSetup()],
  ['Word and name fixes…', () => book && !inWriter ? panel === 'names' || openPanel('names') : libNames()],
  ['Library folder…', folderBox], '',
  ['Full screen', fullscreen, 'F11']
]
const helpMenu = () => [['Keyboard shortcuts', keysBox, 'F1'], ['How to use Tez Reader', guideBox], '', ['About Tez Reader', aboutBox]]

const MENUS = [['File', fileMenu], ['Settings', settingsMenu], ['Help', helpMenu]]
let menuOpen = -1
function closeMenu (back) { if (menuOpen < 0) return; const b = $('#menu').children[menuOpen]; menuOpen = -1; $('#drop')?.remove(); b.setAttribute('aria-expanded', false); if (back) b.focus() }
const openMenu = run(async (i, first) => {
  closeMenu(); menuOpen = i; const b = $('#menu').children[i]
  const l = (await MENUS[i][1]()).filter(x => x === '' || x).filter((x, k, a) => x !== '' || k > 0 && a[k - 1] !== '' && k < a.length - 1)
  if (menuOpen !== i || $('#drop')) return
  const d = h('div', { id: 'drop', role: 'menu', 'aria-label': MENUS[i][0] }, l.map(x => x === '' ? h('hr') : typeof x === 'string' ? h('small', {}, x) : h('button', { role: 'menuitem', onclick: () => { closeMenu(); x[1]() } }, h('span', {}, x[0]), x[2] && h('kbd', {}, x[2]))))
  document.body.append(d); d.style.left = b.getBoundingClientRect().left + 'px'; d.style.top = b.getBoundingClientRect().bottom + 'px'
  b.setAttribute('aria-expanded', true); if (first) d.querySelector('button').focus()
})
$('#menu').append(...MENUS.map(([t], i) => h('button', { 'aria-haspopup': 'menu', 'aria-expanded': 'false', onmousedown: e => e.preventDefault(), onclick: e => menuOpen === i ? closeMenu() : openMenu(i, !e.detail), onmouseenter: () => { if (menuOpen >= 0 && menuOpen !== i) openMenu(i) } }, t)))
document.addEventListener('mousedown', e => { if (!e.target.closest('#drop,#menu')) closeMenu() })
addEventListener('blur', () => closeMenu())
// Ahead of the reading keys, which must not act while a menu is open.
document.addEventListener('keydown', e => {
  if (e.key === 'F1') { e.preventDefault(); closeMenu(); keysBox(); return }
  if (menuOpen < 0) return
  const l = [...$('#drop')?.querySelectorAll('button') || []]; const at = l.indexOf(document.activeElement); const n = MENUS.length
  const f = { Escape: () => closeMenu(true), ArrowDown: () => l[(at + 1) % l.length]?.focus(), ArrowUp: () => l[(at < 1 ? l.length : at) - 1]?.focus(), ArrowRight: () => openMenu((menuOpen + 1) % n, true), ArrowLeft: () => openMenu((menuOpen + n - 1) % n, true), Tab: () => closeMenu() }[e.key]
  if (f) { e.preventDefault(); f() }
  if (e.key !== 'Enter' && e.key !== ' ') e.stopImmediatePropagation()
}, true)
