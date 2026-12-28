'use strict'
/* What differs between Windows, Mac and Linux in the interface: names, keys,
   fonts and the voices of the system. Loaded first. */
const MAC = /Macintosh/.test(navigator.userAgent); const WIN = /Windows/.test(navigator.userAgent)
const PC = MAC ? 'Mac' : 'PC'; const SYS = MAC ? 'Mac' : WIN ? 'Windows' : 'Linux'; const SHELL = WIN ? 'PowerShell' : 'Terminal'
// Shortcuts use Command on a Mac and Ctrl elsewhere.
const ctrl = e => MAC ? e.metaKey : e.ctrlKey
const FULLKEY = MAC ? '⌃⌘F' : 'F11'
const isFullKey = e => e.key === 'F11' || MAC && e.metaKey && e.ctrlKey && e.key.toLowerCase() === 'f'
const keyName = t => !MAC ? t : t.replace(/F11/g, FULLKEY).replace(/Ctrl\+Y/g, '⇧⌘Z').replace(/Ctrl\+Shift\+/g, '⇧⌘').replace(/Ctrl\+/g, '⌘')
if (MAC) for (const e of document.querySelectorAll('[title]')) e.title = keyName(e.title)

const FONTS = WIN ? { Georgia: 'Georgia,"Nirmala UI",serif', 'Sitka Text': '"Sitka Text",Georgia,"Nirmala UI",serif', Cambria: 'Cambria,"Nirmala UI",serif', 'Segoe UI': '"Segoe UI","Nirmala UI",sans-serif', Verdana: 'Verdana,"Nirmala UI",sans-serif', 'Nirmala UI': '"Nirmala UI",sans-serif' }
  : MAC ? { Georgia: 'Georgia,serif', Charter: 'Charter,Georgia,serif', Palatino: 'Palatino,Georgia,serif', Literata: 'Literata,Georgia,serif', 'Helvetica Neue': '"Helvetica Neue",sans-serif', Verdana: 'Verdana,sans-serif' }
    : { Literata: 'Literata,serif', 'Noto Serif': '"Noto Serif",serif', 'DejaVu Serif': '"DejaVu Serif",serif', 'Noto Sans': '"Noto Sans",sans-serif', 'DejaVu Sans': '"DejaVu Sans",sans-serif', Ubuntu: 'Ubuntu,sans-serif' }
const fontOf = n => FONTS[n] || Object.values(FONTS)[0]

// Macs list joke voices and very old ones among the real ones.
const ODD = /^(albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|ralph|kathy|deranged|hysterical|pipe organ|princess|bruce|agnes|vicki|victoria|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley)\b/i
const systemVoices = () => { const l = window.speechSynthesis ? speechSynthesis.getVoices() : []; return MAC ? l.filter(v => !ODD.test(v.name)) : l }
const goodVoice = v => /natural|premium|enhanced|siri/i.test(v.name) ? 2 : MAC && v.lang === 'en-US' ? 1 : 0
const ADDVOICE = MAC ? 'You can add one in System Settings, under Accessibility, then Read & Speak or Spoken Content, in the list of system voices. After that, start Tez Reader again.'
  : WIN ? 'You can add one in Windows Settings, under Time and language, then Speech. After that, start Tez Reader again.' : 'Tez Reader needs its natural voices to read aloud on Linux. They cover English, Hindi, Spanish, French, Italian and Portuguese.'
