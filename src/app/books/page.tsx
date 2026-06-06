'use client'

import { useCallback, useEffect, useState } from 'react'
import Nav from '@/components/Nav'
import PageHeader from '@/components/ui/PageHeader'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import EmptyState from '@/components/ui/EmptyState'
import AuthorAvatar from '@/components/ui/AuthorAvatar'
import type { Author, Book, Pagination } from '@/types'

const emptyBookForm = { title: '', description: '', isbn: '', publishedYear: '', genre: '', pages: '', authorId: '' }

const genreColors: Record<string, string> = {
  Novela: 'bg-violet-500/15 text-violet-300 border-violet-500/20',
  Cuento: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/20',
  Poesía: 'bg-rose-500/15 text-rose-300 border-rose-500/20',
  Ensayo: 'bg-sky-500/15 text-sky-300 border-sky-500/20',
}

export default function BooksPage() {
  const [books, setBooks] = useState<Book[]>([])
  const [authors, setAuthors] = useState<Author[]>([])
  const [genres, setGenres] = useState<string[]>([])
  const [pagination, setPagination] = useState<Pagination | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [showForm, setShowForm] = useState(false)

  const [search, setSearch] = useState('')
  const [genre, setGenre] = useState('')
  const [authorName, setAuthorName] = useState('')
  const [sortBy, setSortBy] = useState('createdAt')
  const [order, setOrder] = useState('desc')
  const [page, setPage] = useState(1)

  const [form, setForm] = useState(emptyBookForm)
  const [editingId, setEditingId] = useState<string | null>(null)

  const fetchAuthors = useCallback(async () => {
    const res = await fetch('/api/authors')
    setAuthors(await res.json())
  }, [])

  const fetchGenres = useCallback(async () => {
    const res = await fetch('/api/books')
    const data: Book[] = await res.json()
    setGenres([...new Set(data.map((b) => b.genre).filter(Boolean))] as string[])
  }, [])

  const searchBooks = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page: page.toString(), limit: '10', sortBy, order })
      if (search) params.set('search', search)
      if (genre) params.set('genre', genre)
      if (authorName) params.set('authorName', authorName)
      const res = await fetch(`/api/books/search?${params}`)
      const data = await res.json()
      setBooks(data.data)
      setPagination(data.pagination)
    } finally { setLoading(false) }
  }, [search, genre, authorName, sortBy, order, page])

  useEffect(() => { fetchAuthors(); fetchGenres() }, [fetchAuthors, fetchGenres])
  useEffect(() => { const t = setTimeout(searchBooks, 300); return () => clearTimeout(t) }, [searchBooks])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const body = {
        title: form.title,
        description: form.description || undefined,
        isbn: form.isbn || undefined,
        publishedYear: form.publishedYear ? parseInt(form.publishedYear) : undefined,
        genre: form.genre || undefined,
        pages: form.pages ? parseInt(form.pages) : undefined,
        authorId: form.authorId,
      }
      const res = await fetch(editingId ? `/api/books/${editingId}` : '/api/books', {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      if (!res.ok) { alert((await res.json()).error || 'Error'); return }
      setForm(emptyBookForm)
      setEditingId(null)
      setShowForm(false)
      await Promise.all([searchBooks(), fetchGenres()])
    } finally { setSaving(false) }
  }

  const handleEdit = (book: Book) => {
    setEditingId(book.id)
    setShowForm(true)
    setForm({
      title: book.title, description: book.description ?? '', isbn: book.isbn ?? '',
      publishedYear: book.publishedYear?.toString() ?? '', genre: book.genre ?? '',
      pages: book.pages?.toString() ?? '', authorId: book.authorId,
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async (id: string) => {
    if (!confirm('¿Eliminar este libro?')) return
    const res = await fetch(`/api/books/${id}`, { method: 'DELETE' })
    if (!res.ok) { alert((await res.json()).error || 'Error'); return }
    if (editingId === id) { setEditingId(null); setForm(emptyBookForm); setShowForm(false) }
    await Promise.all([searchBooks(), fetchGenres()])
  }

  const clearFilters = () => {
    setSearch(''); setGenre(''); setAuthorName(''); setPage(1)
  }

  const hasFilters = search || genre || authorName

  return (
    <div className="bg-mesh min-h-screen">
      <Nav />
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <PageHeader
            badge="Catálogo"
            title="Explorar Libros"
            subtitle="Busca, filtra y ordena tu colección literaria en tiempo real."
          />
          <button
            onClick={() => { setShowForm(!showForm); if (showForm) { setEditingId(null); setForm(emptyBookForm) } }}
            className="btn-primary shrink-0"
          >
            {showForm ? '✕ Cerrar' : '➕ Nuevo libro'}
          </button>
        </div>

        {showForm && (
          <section className="glass-card animate-fade-in mb-8 rounded-2xl p-6">
            <h2 className="mb-5 text-lg font-semibold text-stone-100">
              {editingId ? '✏️ Editar libro' : '📖 Registrar nuevo libro'}
            </h2>
            <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <label className="mb-1.5 block text-xs font-medium text-stone-400">Título *</label>
                <input required placeholder="Cien años de soledad" value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })} className="input-field" />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-stone-400">Autor *</label>
                <select required value={form.authorId}
                  onChange={(e) => setForm({ ...form, authorId: e.target.value })} className="input-field">
                  <option value="">Seleccionar autor</option>
                  {authors.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-stone-400">Género</label>
                <input placeholder="Novela" value={form.genre}
                  onChange={(e) => setForm({ ...form, genre: e.target.value })} className="input-field" />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-stone-400">ISBN</label>
                <input placeholder="978-0307474728" value={form.isbn}
                  onChange={(e) => setForm({ ...form, isbn: e.target.value })} className="input-field" />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-stone-400">Año</label>
                <input type="number" placeholder="1967" value={form.publishedYear}
                  onChange={(e) => setForm({ ...form, publishedYear: e.target.value })} className="input-field" />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-stone-400">Páginas</label>
                <input type="number" placeholder="417" value={form.pages}
                  onChange={(e) => setForm({ ...form, pages: e.target.value })} className="input-field" />
              </div>
              <div className="sm:col-span-2 lg:col-span-3">
                <label className="mb-1.5 block text-xs font-medium text-stone-400">Descripción</label>
                <textarea placeholder="Sinopsis del libro..." value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field resize-none" rows={2} />
              </div>
              <div className="flex gap-3 sm:col-span-2 lg:col-span-3">
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? '⏳ Guardando...' : editingId ? '💾 Actualizar' : '✨ Crear libro'}
                </button>
                {editingId && (
                  <button type="button" onClick={() => { setEditingId(null); setForm(emptyBookForm) }} className="btn-secondary">
                    Cancelar edición
                  </button>
                )}
              </div>
            </form>
          </section>
        )}

        <section className="glass-card animate-fade-in-delay-1 mb-6 rounded-2xl p-5">
          <div className="mb-4 flex items-center gap-2">
            <span className="text-lg">🔍</span>
            <h2 className="font-semibold text-stone-200">Filtros de búsqueda</h2>
            {hasFilters && (
              <button onClick={clearFilters} className="ml-auto text-xs text-amber-400 hover:text-amber-300">
                Limpiar filtros
              </button>
            )}
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-500">🔎</span>
              <input placeholder="Buscar por título..." value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1) }}
                className="input-field pl-9" />
            </div>
            <select value={genre} onChange={(e) => { setGenre(e.target.value); setPage(1) }} className="input-field">
              <option value="">Todos los géneros</option>
              {genres.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
            <select value={authorName} onChange={(e) => { setAuthorName(e.target.value); setPage(1) }} className="input-field">
              <option value="">Todos los autores</option>
              {authors.map((a) => <option key={a.id} value={a.name}>{a.name}</option>)}
            </select>
            <select value={`${sortBy}-${order}`}
              onChange={(e) => { const [s, o] = e.target.value.split('-'); setSortBy(s); setOrder(o); setPage(1) }}
              className="input-field">
              <option value="createdAt-desc">Más recientes</option>
              <option value="createdAt-asc">Más antiguos</option>
              <option value="title-asc">Título A-Z</option>
              <option value="title-desc">Título Z-A</option>
              <option value="publishedYear-desc">Año ↓</option>
              <option value="publishedYear-asc">Año ↑</option>
            </select>
          </div>
          {pagination && (
            <p className="mt-4 text-sm text-stone-500">
              <span className="font-semibold text-amber-400">{pagination.total}</span>
              {' '}resultado{pagination.total !== 1 ? 's' : ''} encontrado{pagination.total !== 1 ? 's' : ''}
            </p>
          )}
        </section>

        <section className="animate-fade-in-delay-2">
          {loading ? (
            <div className="glass-card rounded-2xl"><LoadingSpinner text="Buscando libros..." /></div>
          ) : books.length === 0 ? (
            <EmptyState icon="📚" title="No se encontraron libros" description="Prueba con otros filtros o agrega un nuevo libro." />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {books.map((book) => (
                <article key={book.id} className="glass-card glass-card-hover group flex flex-col rounded-2xl overflow-hidden">
                  <div className="relative h-2 bg-gradient-to-r from-amber-500 via-orange-500 to-violet-500" />
                  <div className="flex flex-1 flex-col p-5">
                    <div className="mb-4 flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <h3 className="line-clamp-2 text-lg font-bold text-stone-100 group-hover:text-amber-400 transition-colors">
                          {book.title}
                        </h3>
                        <div className="mt-2 flex items-center gap-2">
                          <AuthorAvatar name={book.author.name} size="sm" />
                          <span className="truncate text-sm text-stone-400">{book.author.name}</span>
                        </div>
                      </div>
                      {book.genre && (
                        <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-medium ${genreColors[book.genre] ?? 'bg-stone-800 text-stone-400 border-stone-700'}`}>
                          {book.genre}
                        </span>
                      )}
                    </div>

                    {book.description && (
                      <p className="mb-4 line-clamp-2 flex-1 text-sm text-stone-500">{book.description}</p>
                    )}

                    <div className="mb-4 flex flex-wrap gap-3 text-xs text-stone-500">
                      {book.publishedYear && <span>📅 {book.publishedYear}</span>}
                      {book.pages && <span>📄 {book.pages} págs.</span>}
                      {book.isbn && <span>🔖 {book.isbn}</span>}
                    </div>

                    <div className="flex gap-2 border-t border-white/5 pt-4">
                      <button onClick={() => handleEdit(book)} className="btn-ghost btn-ghost-amber flex-1 justify-center">
                        ✏️ Editar
                      </button>
                      <button onClick={() => handleDelete(book.id)} className="btn-ghost btn-ghost-red flex-1 justify-center">
                        🗑️ Eliminar
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {pagination && pagination.totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-3">
              <button disabled={!pagination.hasPrev} onClick={() => setPage((p) => p - 1)}
                className="btn-secondary disabled:opacity-30">← Anterior</button>
              <div className="flex items-center gap-1">
                {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((p) => (
                  <button key={p} onClick={() => setPage(p)}
                    className={`h-9 w-9 rounded-lg text-sm font-medium transition-all ${
                      p === pagination.page
                        ? 'bg-amber-500/20 text-amber-400 ring-1 ring-amber-500/30'
                        : 'text-stone-500 hover:bg-white/5'
                    }`}>{p}</button>
                ))}
              </div>
              <button disabled={!pagination.hasNext} onClick={() => setPage((p) => p + 1)}
                className="btn-secondary disabled:opacity-30">Siguiente →</button>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}
