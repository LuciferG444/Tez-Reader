'use strict'
/* File, Settings and Help, the same on every screen. */
const KEYS = [
  ['Anywhere', [['Ctrl+O', 'Open a book'], ['F1', 'This list'], ['F11', 'Full screen'], ['F10', 'Show the options while in full screen']]],
  ['Reading', [['← → Space', 'Turn the page'], ['Ctrl+← Ctrl+→', 'Previous or next chapter'], ['O', 'Switch between the original and your translated or edited text'], ['Ctrl+F', 'Search'], ['Ctrl++ Ctrl+-', 'Larger or smaller text'], ['C', 'Chapters'], ['H', "The novel's page, with its cover and summary"], ['B', 'Bookmark this place'], ['M', 'Bookmarks and notes'], ['N', 'Names and words'], ['A', 'AI'], ['I', 'Pictures'], ['Esc', 'Close a panel, or go back to the library']]],
  ['Narrator', [['L', 'Listen or pause'], ['S', 'Skip one paragraph'], ['W', 'Back one paragraph']]],
  ['Be a Writer', [['Ctrl+B Ctrl+I Ctrl+U', 'Bold, italics, underline'], ['Ctrl+Shift+N', 'Footnote'], ['Ctrl+F', 'Find and replace'], ['Ctrl+Z Ctrl+Y', 'Undo or redo'], ['F9', 'Focus on the page']]]
]
const keysBox = () => {
  const keys = k => k.split(' ').flatMap(x => [h('kbd', {}, keyName(x)), ' '])
  dialog(true, h('h2', {}, 'Keyboard shortcuts'), h('div', { className: 'keys' }, KEYS.map(([t, l]) => h('section', {}, h('h3', {}, t), h('dl', {}, l.flatMap(([k, d]) => [h('dt', {}, keys(k)), h('dd', {}, d)]))))), h('div', { className: 'acts' }, h('button', { className: 'main', onclick: () => $('#dlg').close() }, 'Close')))
}
const GUIDE = [
  ['Open a novel', 'Choose File, then Open book, or drop a file on the window. EPUB, PDF and ZIP files work. The library keeps its own copy.'],
  ['Get a novel from a website', "Choose File, then Novel from a link, and paste the address of the novel's page. New chapters are added later without touching your place, notes or changes."],
  ['Fix a wrong name', 'Select the word in the text and choose Fix word. You can change it in this novel or in all of them.'],
  ['Tidy up a novel', 'On its page, or with the three dots on its cover, choose Refine to find missing chapters and to change the title, cover and summary. Remove watermarks takes out lines that websites add.'],
  ['Translate', 'Open AI, choose your tool and language, then this chapter or the whole novel. To see the text from before, use the Original button at the top. To take a translation out again, use Remove translation in the AI panel.'],
  ['Listen', 'Press Listen. The narrator reads the text on the page, original or translated, with a voice for its language. Voices has more to choose from.'],
  ['Notes and bookmarks', 'Select words and choose Note, or use the bookmark sign at the top.'],
  ['Write your own', 'Choose File, then Be a Writer.'],
  ['Give a novel a cover', 'Choose Cover with the three dots on the novel. Use your own picture, or let AI make one.'],
  ['Read in full screen', 'Press F11. The options hide while you read or write. Move the mouse to the top or scroll up, then click the small bar in the middle to get them back.'],
  ['Change the colors', 'Click the small round icon at the top, or choose Settings, then Theme. Pick blue, green or red, and light or dark. It changes the whole app.'],
  ['Take a novel elsewhere', 'Choose File, then Export. You get a new EPUB with your changes, translations and pictures.']
]
const guideBox = () => dialog(true, h('h2', {}, 'How to use Tez Reader'), h('div', { className: 'guide' }, GUIDE.flatMap(([t, d]) => [h('h3', {}, t), h('p', {}, d)])), h('div', { className: 'acts' }, h('button', { className: 'main', onclick: () => $('#dlg').close() }, 'Close'), h('button', { onclick: keysBox }, 'Keyboard shortcuts')))
const aboutBox = () => dialog(false, h('h2', {}, 'Tez Reader'), h('p', {}, 'A fast novel reader with word fixes, AI translation, an offline narrator and a place to write.'), h('p', { className: 'note' }, `Your novels stay on this ${PC}. Text is sent out only when you use an online AI tool. Novels from a link are fetched straight from their site.`), h('div', { className: 'acts' }, h('button', { className: 'main', onclick: () => $('#dlg').close() }, 'Close')))

async function fileMenu () {
  const all = await api('library'); const recent = all.filter(b => b.id !== (book || nv?.book)?.id).sort((a, b) => b.opened - a.opened).slice(0, 5)
  return [
    ['Open book…', pick, 'Ctrl+O'],
    ['Novel from a link…', () => linkBox()],
    webHas(all) && ['Check for new chapters', webAll],
    ...recent.length ? ['Open recent', ...recent.map(b => [b.title, run(async () => { await flush(); await openBook({ id: b.id }) })])] : [], '',
    (book || nv || inWriter) && ['Library', run(library)],
    book && !inWriter && ['Page of this novel', toNovel, 'H'],
    (!inWriter || W) && [W ? 'My novels' : 'Be a Writer', W ? run(wHome) : run(async () => { await library(); await enterWriter() })], '',
    W && !wOnToc() && ['Contents page of this novel', run(() => wContents())],
    W && ['Cover…', () => writerCover(W)],
    W && ['Export as EPUB…', () => $('#w-export').click()],
    ...!inWriter && (book || nv) ? ['This novel', ...novelItems((book || nv.book).id), ''] : [],
    ['Library folder…', folderBox], '',
    window.runtime && [MAC ? 'Quit' : 'Exit', run(async () => { await flush(); await wFlush(); window.runtime.Quit() })]
  ]
}
const appearance = () => W || inWriter ? pageLook() : book && !$('#reader').hidden ? panel === 'look' || openPanel('look') : libLook()
const settingsMenu = () => [
  ['Theme…', () => popMenu($('#menu').children[1], tintItems(appearance))],
  ['Appearance…', appearance],
  ['Voices…', () => book && !inWriter ? panel === 'voice' || openPanel('voice') : libVoice()],
  ['AI tools…', () => aiSetup()],
  ['Word and name fixes…', () => book && !inWriter ? panel === 'names' || openPanel('names') : libNames()],
  ['New chapters…', webMode],
  ['Library folder…', folderBox], '',
  ['Full screen', fullscreen, 'F11']
]
const helpMenu = () => [['Keyboard shortcuts', keysBox, 'F1'], ['How to use Tez Reader', guideBox], '', ['About Tez Reader', aboutBox]]

const MENUS = [['File', fileMenu], ['Settings', settingsMenu], ['Help', helpMenu]]
let menuOpen = -1 // a menu of the bar, or 99 for one that belongs to a button
let menuBtn = null
const tidy = l => l.filter(x => x === '' || x).filter((x, k, a) => x !== '' || k > 0 && a[k - 1] !== '' && k < a.length - 1)
const dropDown = (name, l) => h('div', { id: 'drop', role: 'menu', 'aria-label': name }, l.map(x => x === '' ? h('hr') : typeof x === 'string' ? h('small', {}, x) : h('button', { role: x[3] ? 'menuitemradio' : 'menuitem', 'aria-checked': x[3] ? String(!!x[4]) : null, onclick: () => { closeMenu(); x[1]() } }, h('span', {}, x[3], x[0]), x[4] && h('span', { className: 'tick', 'aria-hidden': 'true' }, '✓'), x[2] && h('kbd', {}, keyName(x[2])))))
function popMenu (b, items) {
  const again = menuBtn === b && menuOpen === 99; closeMenu(); if (again) return
  menuOpen = 99; menuBtn = b; const d = dropDown('Options', tidy(items)); d.className = 'pop'; document.body.append(d)
  const r = b.getBoundingClientRect(); d.style.left = Math.max(6, Math.min(innerWidth - d.offsetWidth - 6, r.right - d.offsetWidth)) + 'px'
  d.style.top = (r.bottom + d.offsetHeight + 8 > innerHeight ? Math.max(6, r.top - d.offsetHeight - 4) : r.bottom + 4) + 'px'
  b.setAttribute('aria-expanded', true); d.querySelector('button').focus()
}
function closeMenu (back) { if (menuOpen < 0) return; const b = menuOpen === 99 ? menuBtn : $('#menu').children[menuOpen]; menuOpen = -1; $('#drop')?.remove(); b.setAttribute('aria-expanded', false); if (back) b.focus() }
const openMenu = run(async (i, first) => {
  closeMenu(); menuOpen = i; const b = $('#menu').children[i]
  const l = tidy(await MENUS[i][1]())
  if (menuOpen !== i || $('#drop')) return
  const d = dropDown(MENUS[i][0], l)
  document.body.append(d); d.style.left = b.getBoundingClientRect().left + 'px'; d.style.top = b.getBoundingClientRect().bottom + 'px'
  b.setAttribute('aria-expanded', true); if (first) d.querySelector('button').focus()
})
$('#menu').append(...MENUS.map(([t], i) => h('button', { 'aria-haspopup': 'menu', 'aria-expanded': 'false', onmousedown: e => e.preventDefault(), onclick: e => menuOpen === i ? closeMenu() : openMenu(i, !e.detail), onmouseenter: () => { if (menuOpen >= 0 && menuOpen < 99 && menuOpen !== i) openMenu(i) } }, t)))
document.addEventListener('mousedown', e => { if (!e.target.closest('#drop,#menu') && !(menuOpen === 99 && menuBtn.contains(e.target))) closeMenu() })
addEventListener('blur', () => closeMenu())
// Ahead of the reading keys, which must not act while a menu is open.
document.addEventListener('keydown', e => {
  if (e.key === 'F1') { e.preventDefault(); closeMenu(); keysBox(); return }
  if (menuOpen < 0) return
  const l = [...$('#drop')?.querySelectorAll('button') || []]; const at = l.indexOf(document.activeElement); const n = MENUS.length
  const f = { Escape: () => closeMenu(true), ArrowDown: () => l[(at + 1) % l.length]?.focus(), ArrowUp: () => l[(at < 1 ? l.length : at) - 1]?.focus(), ArrowRight: () => menuOpen < 99 && openMenu((menuOpen + 1) % n, true), ArrowLeft: () => menuOpen < 99 && openMenu((menuOpen + n - 1) % n, true), Tab: () => closeMenu() }[e.key]
  if (f) { e.preventDefault(); f() }
  if (e.key !== 'Enter' && e.key !== ' ') e.stopImmediatePropagation()
}, true)
