'use strict'
/* File, Settings and Help, the same on every screen. */
const KEYS = [
  ['Anywhere', [['Ctrl+O', 'Open a book'], ['F1', 'This list'], ['F11', 'Full screen'], ['F10', 'Show the options while in full screen']]],
  ['Reading', [['← → Space', 'Turn the page'], ['Ctrl+← Ctrl+→', 'Previous or next chapter'], ['O', 'Switch between the original and your translated or edited text'], ['Ctrl+F', 'Search'], ['Ctrl++ Ctrl+-', 'Larger or smaller text'], ['C', 'Chapters'], ['H', "The novel's page, with its cover and summary"], ['B', 'Bookmark this place'], ['M', 'Bookmarks and notes'], ['N', 'Names and words'], ['A', 'AI'], ['I', 'Pictures'], ['F', 'Font and colors'], ['Ctrl+B Ctrl+I', 'Selected words bold or italic, or not'], ['Esc', 'Close a panel, or go back to the library']]],
  ['Narrator', [['L', 'Listen or pause'], ['S', 'Skip one paragraph'], ['W', 'Back one paragraph']], { pics: [['listen', 'The buttons of the narrator, below the text']] }],
  ['Be a Writer', [['Ctrl+B Ctrl+I Ctrl+U', 'Bold, italics, underline'], ['Ctrl+Shift+N', 'Footnote'], ['Ctrl+F', 'Find and replace'], ['Ctrl+Z Ctrl+Y', 'Undo or redo'], ['F9', 'Focus on the page']], { pics: [['write', 'Writing a chapter']] }]
]
const keysBox = () => {
  const keys = k => k.split(' ').flatMap(x => [h('kbd', {}, keyName(x)), ' '])
  dialog(true, h('h2', {}, 'Keyboard shortcuts'), h('div', { className: 'keys' }, KEYS.map(([t, l]) => h('section', {}, h('h3', {}, t), h('dl', {}, l.flatMap(([k, d]) => [h('dt', {}, keys(k)), h('dd', {}, d)]))))), h('div', { className: 'acts' }, h('button', { className: 'main', onclick: () => $('#dlg').close() }, 'Close')))
}
// GUIDE explains every feature. The other Tez apps show the same list.
const GUIDE = [
  ['Open a novel', 'Choose File, then Open book, or drop a file on the window. EPUB, PDF and ZIP files work. The library keeps its own copy, so the file you opened is never changed.', { pics: [['library', 'The library, with collections on the left']] }],
  ['Get a novel from a website', "Choose File, then Novel from a link, and paste the address of the novel's page. The chapters are fetched one by one and made into a book. When new ones come out, they are added without touching your place, notes or changes. Only chapters that anyone can open are fetched.", { pics: [['link', 'The chapters found behind a link']] }],
  ['Update novel', 'For a novel that is not complete, also one that you downloaded as an EPUB. It adds the chapters that are missing, at the start, in the middle or at the end. Your reading place, notes, name fixes and translations stay.', {
    steps: ['Open the page of the novel. If chapters are missing, it says which ones, such as “Chapters 1 to 10 are missing”.', 'Press Add them or Update novel. You also find Update novel with the three dots on a cover, and in the File menu.', 'Choose a newer file that has the chapters, or paste a link to a website that has them. The best link is the page that lists the chapters. On a site without such a list, paste the link of the first chapter you need.', 'You see which chapters are new. Take out the ones you do not want, then press Add. Each one goes to its place by its number, so chapter 1 comes before chapter 11.', 'Chapters that you have already are not added twice. If an update from a file was wrong, Put the old version back undoes it.'],
    pics: [['gap', 'The page of a novel whose first chapters are missing'], ['update', 'Choose a newer file, or paste a link'], ['found', 'The chapters that would be added']]
  }],
  ['Add or replace a chapter by pasting', 'For chapters that you copy yourself from a website or a document. Each one goes to its place by its number.', {
    steps: ['Open the page of the novel and press Paste chapters. It is also in the File menu and behind the three dots on a cover.', 'The number of the first missing chapter is there already. Copy the text of that chapter and paste it into the box.', 'Press Add chapter. The next missing number comes by itself. With chapters 1, 2, 3, 8 and 10, you are asked for 4, 5, 6, 7, then 9, then 11.', 'If the text starts with a line such as “Chapter 5: The Bell”, its number and title are taken from there. You can also change the number, or click one beside Missing.', 'To give a chapter other text, choose Replace a chapter, pick it and paste the new text. While you read, use File and then Replace this chapter.', 'Undo takes back the last chapter you added or replaced.'],
    pics: [['paste', 'The first missing chapter, pasted in'], ['replace', 'Giving one chapter other text']]
  }],
  ['Refine', 'For book files that were made badly, for example with the whole novel in one piece and no table of contents. The original file is never changed.', {
    steps: ['Open the page of the novel and press Refine. It reads the text and looks for lines that are headings, such as “Chapter 12” or “Chapter 12: The Lamp”.', 'You get a list of what it found. Beside each name you see how that chapter starts, so you can check it.', 'Change a name, take out a line that is not a chapter with ×, or add a chapter that was not found by typing its first words.', 'Press Save. Each chapter now starts on a page of its own while you read, and Chapters lists them all.', 'On the other two tabs you can change the title, author, cover and summary. Export writes all of it into a new EPUB.'],
    pics: [['refine', 'The chapters that Refine found'], ['page', 'Each chapter starts on a new page']]
  }],
  ['Edit details', 'Your own things about a novel: status, stars, collections and a note. The status follows your reading until you choose one.', { pics: [['details', 'Status, stars, collections and your own note']] }],
  ['Collections', 'Groups of novels in the library, such as Favorites. Choose New collection on the left. A novel can be in more than one.'],
  ['Remove watermarks', 'Takes out lines that websites put between the text, such as “Read this on …”. It looks for lines that repeat, and shows what it will remove first. You can also select such a line while you read and choose Remove. You can undo it.', { pics: [['cut', 'Lines that repeat, and where they stand']] }],
  ['Names and word fixes', 'Select a wrong word or name in the text and choose Fix word. It then changes everywhere in this novel, or in all of them. Names, at the top, lists every fix, and AI translations use the names you chose.', { pics: [['fix', 'Fixing a name everywhere']] }],
  ['Translate and edit with AI', 'Open AI, choose your tool and what you want: translate, improve or fix the text. It can work on a selected part, a chapter or the whole novel. The text from before is kept, so you can always go back to it.', { pics: [['ai', 'The AI panel beside the text']] }],
  ['Original and Translated', 'These buttons at the top switch between the text of the file and your translated or edited text. The chapter names and the narrator change with it.', { pics: [['orig', 'The two buttons at the top']] }],
  ['Remove translation', 'Takes a translation out of one chapter, some chapters or the whole novel. The changes you typed yourself stay, and you can put the translation back.'],
  ['Narrator', 'Press Listen to have the novel read aloud. It reads the text on the page, original or translated, in a voice for its language. In Voices you choose the narrator, and a voice for each character. The natural voices are one download and then work without internet.', { pics: [['listen', 'The player at the bottom of the page']] }],
  ['Notes and bookmarks', 'The bookmark sign at the top keeps a place. For a note, select words and choose Note. They stay marked, and a click shows your note. A note can also belong to a whole chapter. Notes, at the top, lists them all.', { pics: [['note', 'Words with a note']] }],
  ['Pictures', 'Lets AI draw a scene or a character. Select a part of the text and choose Picture, or open Pictures at the top. Keep the ones you like, and they show in the chapter. You can add your own pictures too.', { pics: [['art', 'Asking for a picture of a scene']] }],
  ['Cover', 'Gives a novel a new cover. Use your own picture, or let AI make one. Choose Cover with the three dots on the novel.', { pics: [['cover', 'Choosing or making a cover']] }],
  ['Export', 'Makes a new EPUB with your changes, translation, name fixes and pictures in it, to read on another device or app.', { pics: [['menu', 'Options on a novel’s page. The three dots on a cover open the same list']] }],
  ['Be a Writer', 'A place to write your own novels, under File. It has a library of its own with a status for each novel, a contents page, footnotes, notes about characters, a name generator, pictures, and an AI editor whose changes you accept or refuse one by one. Everything is saved while you type.', { pics: [['write', 'Writing a chapter']] }],
  ['Font', 'Press Font at the top while you read. Choose a font from the list, where each one is written in its own letters, and set the size, thickness, line spacing, letter spacing, space between paragraphs, first line indent and alignment. The page changes while you move them. Add a font file puts a font of your own in the list, as a TTF, OTF, WOFF or WOFF2 file. If it has separate files for bold and italic, choose them together. Back to normal undoes everything.', { pics: [['font', 'The font options beside the text']] }],
  ['Bold and italic', 'Some websites make a whole chapter bold by mistake. Tez Reader shows such a chapter normally.', {
    steps: ['To take all bold out of a novel, press Font while you read and choose Remove all under Bold text in this novel. Headings stay bold. Keep all shows the bold as it is in the file.', 'To make words bold or italic, select them and press B or I in the small bar. Press it again to take it off. The keys are Ctrl+B and Ctrl+I.', 'Undo changes, in the same bar, brings the paragraph back as it was.'],
    pics: [['bold', 'B and I appear when you select words']]
  }],
  ['Look of the page', 'Below the font options are the colors of the page and text, and whether you scroll or turn pages. Theme, the small round icon at the top, changes the color of the whole app, light or dark.', { pics: [['look', 'Colors, and scrolling or pages']] }],
  ['Full screen', 'Press F11. The options hide while you read or write. Move the mouse to the top or scroll up, then click the small bar in the middle to get them back.', { pics: [['full', 'The small bar in the top middle']] }],
  ['Library folder', 'All novels, notes and changes are ordinary files in one folder. Choose File, then Library folder, to open it or to move it. Copy it to keep a backup.']
]
const guideBox = at => {
  const list = h('div', { className: 'guide' }); const draw = q => { const l = GUIDE.filter(x => !q || (x[0] + ' ' + x[1] + ' ' + (x[2]?.steps || []).join(' ')).toLowerCase().includes(q)); list.replaceChildren(...l.length ? l.flatMap(([t, d, m]) => [h('h3', {}, t), h('p', {}, d), m?.steps && h('ol', {}, m.steps.map(s => h('li', {}, keyName(s)))), ...(m?.pics || []).map(([f, c]) => h('figure', {}, h('img', { src: `help/${f}.webp`, alt: c, loading: 'lazy' }), h('figcaption', {}, c)))].filter(Boolean)) : [h('p', { className: 'note' }, 'Nothing about this was found.')]) }
  draw(''); dialog(true, h('h2', {}, 'What everything does'), h('input', { type: 'search', className: 'g-find', placeholder: 'Find a feature', 'aria-label': 'Find a feature', oninput: e => draw(e.target.value.trim().toLowerCase()) }), list, h('div', { className: 'acts' }, h('button', { className: 'main', onclick: () => $('#dlg').close() }, 'Close'), h('button', { onclick: keysBox }, 'Keyboard shortcuts')))
  if (typeof at === 'string') { const e = [...list.querySelectorAll('h3')].find(x => x.textContent === at); if (e) list.scrollTop = e.offsetTop - list.offsetTop - 8 }
}
const aboutBox = () => dialog(false, h('h2', {}, 'Tez Reader'), h('p', {}, 'A fast novel reader with word fixes, AI translation, an offline narrator and a place to write.'), h('p', { className: 'note' }, `Your novels stay on this ${PC}. Text is sent out only when you use an online AI tool. Novels from a link are fetched straight from their site.`), h('div', { className: 'acts' }, h('button', { className: 'main', onclick: () => $('#dlg').close() }, 'Close')))

async function fileMenu () {
  const all = await api('library'); const recent = all.filter(b => b.id !== (book || nv?.book)?.id).sort((a, b) => b.opened - a.opened).slice(0, 5)
  return [
    ['Open book…', pick, 'Ctrl+O'],
    ['Novel from a link…', () => linkBox()],
    !inWriter && (book || nv) && ['Update this novel…', () => updateBox((book || nv.book).id)],
    !inWriter && (book || nv) && ['Paste chapters…', () => pasteBox((book || nv.book).id)],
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
  ['Font and colors…', appearance, 'F'],
  ['Voices…', () => book && !inWriter ? panel === 'voice' || openPanel('voice') : libVoice()],
  ['AI tools…', () => aiSetup()],
  ['Word and name fixes…', () => book && !inWriter ? panel === 'names' || openPanel('names') : libNames()],
  ['New chapters…', webMode],
  ['Library folder…', folderBox], '',
  ['Full screen', fullscreen, 'F11']
]
const helpMenu = () => [['Keyboard shortcuts', keysBox, 'F1'], ['What everything does', guideBox], '', ['About Tez Reader', aboutBox]]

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
