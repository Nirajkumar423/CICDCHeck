import { useCallback, useEffect, useMemo, useState } from 'react'
import './App.css'

const apiBase = import.meta.env.VITE_API_URL ?? ''

async function fetchBooks() {
  const res = await fetch(`${apiBase}/api/books`)
  if (!res.ok) throw new Error('Failed to load books')
  return res.json()
}   

export default function App() {
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await fetchBooks()
      setBooks(Array.isArray(data) ? data : [])
    } catch (e) {
      setError(e.message ?? 'Something went wrong')
      setBooks([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      void load()
    })
    return () => cancelAnimationFrame(id)
  }, [load])

  useEffect(() => {
    if (!selected) return
    const onKey = (e) => {
      if (e.key === 'Escape') setSelected(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [selected])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return books
    return books.filter((b) => {
      const hay = `${b.title} ${b.author} ${b.genre}`.toLowerCase()
      return hay.includes(q)
    })
  }, [books, query])

  return (
    <div className="shelf">
      <header className="shelf__header">
        <div className="shelf__brand">
          <span className="shelf__mark" aria-hidden="true" />
          <div>
            <p className="shelf__eyebrow">From the API</p>
            <h1 className="shelf__title">Curated Shelf</h1>
          </div>
        </div>
        <p className="shelf__lede">
          Titles fetched live from the JSON store—search the stack, open a
          spine, read the full jacket copy.
        </p>
      </header>

      <div className="shelf__toolbar">
        <label className="shelf__search" htmlFor="book-search">
          <span className="shelf__search-icon" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path
                d="M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Z"
                stroke="currentColor"
                strokeWidth="1.75"
              />
              <path
                d="m16.5 16.5 4 4"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <input
            id="book-search"
            type="search"
            placeholder="Search title, author, genre…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoComplete="off"
          />
        </label>
        <button type="button" className="shelf__refresh" onClick={load}>
          Refresh
        </button>
      </div>

      {loading && (
        <div className="shelf__state" role="status">
          <div className="shelf__spinner" aria-hidden="true" />
          <p>Opening the catalog…</p>
        </div>
      )}

      {!loading && error && (
        <div className="shelf__state shelf__state--error" role="alert">
          <p>{error}</p>
          <p className="shelf__hint">
            Start the API on port 4000, then run the Vite dev server so{' '}
            <code>/api</code> proxies correctly.
          </p>
          <button type="button" className="shelf__retry" onClick={load}>
            Try again
          </button>
        </div>
      )}

      {!loading && !error && (
        <ul className="shelf__grid">
          {filtered.map((book) => (
            <li key={book.id}>
              <button
                type="button"
                className="book-card"
                onClick={() => setSelected(book)}
              >
                <div
                  className="book-card__cover"
                  style={{
                    background: book.coverGradient,
                    ['--accent']: book.accent,
                  }}
                >
                  <span className="book-card__spine" />
                  <div className="book-card__meta">
                    <span className="book-card__genre">{book.genre}</span>
                    <h2 className="book-card__title">{book.title}</h2>
                    <p className="book-card__author">{book.author}</p>
                  </div>
                </div>
                <footer className="book-card__footer">
                  <span>{book.year}</span>
                  <span className="book-card__rating">
                    ★ {book.rating?.toFixed(1)}
                  </span>
                </footer>
              </button>
            </li>
          ))}
        </ul>
      )}

      {!loading && !error && filtered.length === 0 && (
        <p className="shelf__empty">No matches for that search.</p>
      )}

      {selected && (
        <div
          className="drawer-backdrop"
          role="presentation"
          onClick={() => setSelected(null)}
        >
          <aside
            className="drawer"
            role="dialog"
            aria-modal="true"
            aria-labelledby="drawer-title"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="drawer__close"
              onClick={() => setSelected(null)}
              aria-label="Close details"
            >
              ×
            </button>
            <div
              className="drawer__hero"
              style={{
                background: selected.coverGradient,
                ['--accent']: selected.accent,
              }}
            >
              <span className="drawer__badge">{selected.genre}</span>
              <h2 id="drawer-title" className="drawer__title">
                {selected.title}
              </h2>
              <p className="drawer__author">{selected.author}</p>
            </div>
            <div className="drawer__body">
              <dl className="drawer__facts">
                <div>
                  <dt>Published</dt>
                  <dd>{selected.year}</dd>
                </div>
                <div>
                  <dt>Pages</dt>
                  <dd>{selected.pages}</dd>
                </div>
                <div>
                  <dt>Rating</dt>
                  <dd>★ {selected.rating?.toFixed(1)}</dd>
                </div>
                <div>
                  <dt>ISBN</dt>
                  <dd>
                    <code>{selected.isbn}</code>
                  </dd>
                </div>
              </dl>
              <p className="drawer__desc">{selected.description}</p>
            </div>
          </aside>
        </div>
      )}
    </div>
  )
}
