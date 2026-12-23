import { useEffect, useMemo, useState } from 'react'
import { NavLink, Route, Routes } from 'react-router-dom'
import {
  BookOpen, Plus, Search, Pin, Star, Trash2, X, FileText,
  LayoutGrid, Info, Command, ArrowUpRight, Check, Pencil
} from 'lucide-react'

const starterNotes = [
  {
    id: 'welcome',
    title: 'Welcome to Notely',
    content: 'A calm space for all your thoughts. Create a note, pin something important, or mark a note as a favourite.\n\nYour notes are saved automatically in this browser.',
    color: 'lavender',
    favorite: true,
    pinned: true,
    updatedAt: Date.now(),
  },
  {
    id: 'ideas',
    title: 'Project ideas',
    content: '• Build a personal portfolio\n• Learn more about React\n• Experiment with a small game prototype',
    color: 'mint',
    favorite: false,
    pinned: false,
    updatedAt: Date.now() - 86400000,
  },
  {
    id: 'reminder',
    title: 'Things to remember',
    content: 'Keep learning consistently. Break large tasks into smaller steps and finish one thing at a time.',
    color: 'peach',
    favorite: false,
    pinned: false,
    updatedAt: Date.now() - 172800000,
  },
]

function readNotes() {
  try {
    const saved = localStorage.getItem('notely-notes')
    return saved ? JSON.parse(saved) : starterNotes
  } catch {
    return starterNotes
  }
}

function formatDate(timestamp) {
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' }).format(timestamp)
}

function Sidebar({ activeFilter, setActiveFilter, noteCount }) {
  return (
    <aside className="sidebar">
      <NavLink to="/" className="brand">
        <span className="brand-mark"><BookOpen size={19} /></span>
        <span>notely<span className="brand-period">.</span></span>
      </NavLink>
      <div className="side-label">WORKSPACE</div>
      <NavLink to="/" end className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} onClick={() => setActiveFilter('all')}>
        <LayoutGrid size={17} /><span>All notes</span><span className="nav-count">{noteCount}</span>
      </NavLink>
      <button className={`nav-item ${activeFilter === 'favorites' ? 'active' : ''}`} onClick={() => setActiveFilter('favorites')}>
        <Star size={17} /><span>Favorites</span>
      </button>
      <div className="sidebar-bottom">
        <div className="storage-card">
          <div className="storage-icon"><Command size={16} /></div>
          <strong>Your thoughts, safe.</strong>
          <p>Notes are stored locally on this device.</p>
        </div>
        <NavLink to="/about" className={({ isActive }) => `nav-item about-link ${isActive ? 'active' : ''}`}>
          <Info size={17} /><span>About Notely</span>
        </NavLink>
        <div className="sidebar-foot">MADE TO KEEP YOU FOCUSED</div>
      </div>
    </aside>
  )
}

function NoteCard({ note, onEdit, onDelete, onToggleFavorite, onTogglePin }) {
  return (
    <article className={`note-card ${note.color}`}>
      <div className="note-card-top">
        <span className="note-date">{formatDate(note.updatedAt)}</span>
        <div className="note-actions">
          <button aria-label={note.pinned ? 'Unpin note' : 'Pin note'} title={note.pinned ? 'Unpin' : 'Pin'} onClick={() => onTogglePin(note.id)} className={note.pinned ? 'selected' : ''}><Pin size={15} /></button>
          <button aria-label={note.favorite ? 'Remove favorite' : 'Add favorite'} title="Favorite" onClick={() => onToggleFavorite(note.id)} className={note.favorite ? 'selected' : ''}><Star size={15} /></button>
          <button aria-label="Delete note" title="Delete" onClick={() => onDelete(note.id)}><Trash2 size={15} /></button>
        </div>
      </div>
      <button className="note-content" onClick={() => onEdit(note)} aria-label={`Edit ${note.title}`}>
        <h3>{note.title || 'Untitled note'}</h3>
        <p>{note.content || 'No additional text'}</p>
      </button>
      <div className="note-card-footer">
        <span className="note-tag">{note.pinned ? 'PINNED' : 'NOTE'}</span>
        <button className="edit-link" onClick={() => onEdit(note)}><Pencil size={13} /> Edit</button>
      </div>
    </article>
  )
}

function NoteEditor({ note, onSave, onClose }) {
  const [title, setTitle] = useState(note?.title || '')
  const [content, setContent] = useState(note?.content || '')
  const [color, setColor] = useState(note?.color || 'lavender')

  function submit(event) {
    event.preventDefault()
    if (!title.trim() && !content.trim()) return
    onSave({ ...note, id: note?.id || crypto.randomUUID(), title: title.trim() || 'Untitled note', content, color, updatedAt: Date.now() })
  }

  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="editor-modal" onSubmit={submit}>
        <div className="modal-head">
          <div><span className="eyebrow">{note ? 'EDIT NOTE' : 'NEW NOTE'}</span><h2>{note ? 'Make an update' : 'Capture a thought'}</h2></div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close"><X size={19} /></button>
        </div>
        <label className="field-label" htmlFor="note-title">TITLE</label>
        <input id="note-title" autoFocus maxLength={80} placeholder="Give your note a title..." value={title} onChange={(e) => setTitle(e.target.value)} />
        <label className="field-label" htmlFor="note-content">YOUR NOTE</label>
        <textarea id="note-content" rows="9" placeholder="Start writing here..." value={content} onChange={(e) => setContent(e.target.value)} />
        <div className="color-row"><span className="field-label">NOTE COLOR</span><div className="color-options">
          {['lavender', 'mint', 'peach', 'blue', 'cream'].map(c => <button key={c} type="button" aria-label={`${c} color`} title={c} className={`color-dot ${c} ${color === c ? 'chosen' : ''}`} onClick={() => setColor(c)} />)}
        </div></div>
        <div className="modal-footer"><span>Saved on this device</span><button className="primary-button" type="submit"><Check size={16} /> Save note</button></div>
      </form>
    </div>
  )
}

function Home({ notes, setNotes, activeFilter, setActiveFilter }) {
  const [query, setQuery] = useState('')
  const [editor, setEditor] = useState(null)
  const filteredNotes = useMemo(() => notes
    .filter(n => activeFilter === 'all' || n.favorite)
    .filter(n => `${n.title} ${n.content}`.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt - a.updatedAt), [notes, activeFilter, query])

  function saveNote(note) {
    setNotes(current => current.some(n => n.id === note.id) ? current.map(n => n.id === note.id ? note : n) : [note, ...current])
    setEditor(null)
  }
  function updateNote(id, patch) { setNotes(current => current.map(n => n.id === id ? { ...n, ...patch } : n)) }

  return (
    <main className="main-content">
      <header className="topbar"><div className="breadcrumb">WORKSPACE <span>/</span> {activeFilter === 'all' ? 'ALL NOTES' : 'FAVORITES'}</div><div className="topbar-right"><span className="status-dot" /> All changes saved</div></header>
      <section className="page-heading">
        <div><span className="eyebrow">YOUR PERSONAL SPACE</span><h1>{activeFilter === 'all' ? 'All notes' : 'Favorites'}<span className="heading-dot">.</span></h1><p>Every thought deserves a place. Keep yours organized.</p></div>
        <button className="primary-button create-button" onClick={() => setEditor({})}><Plus size={17} /> Create note</button>
      </section>
      <section className="toolbar">
        <div className="search-box"><Search size={17} /><input aria-label="Search notes" placeholder="Search your notes..." value={query} onChange={e => setQuery(e.target.value)} />{query && <button onClick={() => setQuery('')} aria-label="Clear search"><X size={15} /></button>}<kbd>⌘ K</kbd></div>
        <span className="results-count">{filteredNotes.length} {filteredNotes.length === 1 ? 'NOTE' : 'NOTES'}</span>
      </section>
      {filteredNotes.length ? (
        <div className="notes-grid">{filteredNotes.map(note => <NoteCard key={note.id} note={note} onEdit={setEditor} onDelete={id => setNotes(current => current.filter(n => n.id !== id))} onToggleFavorite={id => updateNote(id, { favorite: !notes.find(n => n.id === id).favorite })} onTogglePin={id => updateNote(id, { pinned: !notes.find(n => n.id === id).pinned })} />)}</div>
      ) : (
        <div className="empty-state"><div className="empty-icon"><FileText size={25} /></div><h3>{query ? 'No matching notes' : activeFilter === 'favorites' ? 'No favorites yet' : 'A blank page, full of possibility.'}</h3><p>{query ? 'Try another search term.' : 'Create your first note and get the ideas flowing.'}</p>{!query && <button className="primary-button" onClick={() => setEditor({})}><Plus size={16} /> Create a note</button>}</div>
      )}
      <footer className="main-footer"><span>NOTELY © {new Date().getFullYear()}</span><span>Less clutter. More clarity. <ArrowUpRight size={13} /></span></footer>
      {editor && <NoteEditor key={editor.id || 'new'} note={editor.id ? editor : null} onSave={saveNote} onClose={() => setEditor(null)} />}
    </main>
  )
}

function About() {
  return <main className="main-content"><header className="topbar"><div className="breadcrumb">WORKSPACE <span>/</span> ABOUT</div></header><section className="about-page"><span className="eyebrow">A LITTLE ABOUT US</span><h1>Make room for<br />your thoughts<span className="heading-dot">.</span></h1><p>Notely is a simple, thoughtful place to collect ideas, reminders and everything in between. No noise, just your notes.</p><div className="about-feature"><BookOpen size={20} /><div><strong>Private by default</strong><span>Your notes stay in your browser using Local Storage. They are not uploaded to a server.</span></div></div><div className="about-feature"><Search size={20} /><div><strong>Find things quickly</strong><span>Search titles and note content, or keep important notes in Favorites.</span></div></div><div className="about-feature"><Pin size={20} /><div><strong>Keep priorities close</strong><span>Pin important notes to keep them at the top of your workspace.</span></div></div><NavLink to="/" className="back-link">← Back to your notes</NavLink></section></main>
}

export default function App() {
  const [notes, setNotes] = useState(readNotes)
  const [activeFilter, setActiveFilter] = useState('all')
  useEffect(() => { localStorage.setItem('notely-notes', JSON.stringify(notes)) }, [notes])
  return <div className="app-shell"><Sidebar activeFilter={activeFilter} setActiveFilter={setActiveFilter} noteCount={notes.length} /><Routes><Route path="/" element={<Home notes={notes} setNotes={setNotes} activeFilter={activeFilter} setActiveFilter={setActiveFilter} />} /><Route path="/about" element={<About />} /><Route path="*" element={<Home notes={notes} setNotes={setNotes} activeFilter={activeFilter} setActiveFilter={setActiveFilter} />} /></Routes></div>
}