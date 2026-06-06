'use client'

import { useCallback, useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import Nav from '@/components/Nav'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import EmptyState from '@/components/ui/EmptyState'
import AuthorAvatar from '@/components/ui/AuthorAvatar'
import StatCard from '@/components/ui/StatCard'
import type { Author, AuthorStats } from '@/types'

export default function AuthorDetailPage() {
  const params = useParams()
  const id = params.id as string

  const [author, setAuthor] = useState<Author | null>(null)
  const [stats, setStats] = useState<AuthorStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [showBookForm, setShowBookForm] = useState(false)
  const [activeTab, setActiveTab] = useState<'info' | 'books'>('info')

  const [form, setForm] = useState({ name: '', email: '', bio: '', nationality: '', birthYear: '' })
  const [bookForm, setBookForm] = useState({ title: '', description: '', isbn: '', publishedYear: '', genre: '', pages: '' })

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const [authorRes, statsRes] = await Promise.all([
        fetch(`/api/authors/${id}`),
        fetch(`/api/authors/${id}/stats`),
      ])
      if (!authorRes.ok) { setAuthor(null); return }
      const authorData = await authorRes.json()
      const statsData = await statsRes.json()
      setAuthor(authorData)
      setStats(statsData)
      setForm({
        name: authorData.name, email: authorData.email,
        bio: authorData.bio ?? '', nationality: authorData.nationality ?? '',
        birthYear: authorData.birthYear?.toString() ?? '',
      })
    } finally { setLoading(false) }
  }, [id])

  useEffect(() => { fetchData() }, [fetchData])

  const handleUpdateAuthor = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await fetch(`/api/authors/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name, email: form.email,
          bio: form.bio || undefined, nationality: form.nationality || undefined,
          birthYear: form.birthYear ? parseInt(form.birthYear) : undefined,
        }),
      })
      if (!res.ok) { alert((await res.json()).error || 'Error'); return }
      await fetchData()
    } finally { setSaving(false) }
  }

  const handleAddBook = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await fetch('/api/books', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: bookForm.title, description: bookForm.description || undefined,
          isbn: bookForm.isbn || undefined,
          publishedYear: bookForm.publishedYear ? parseInt(bookForm.publishedYear) : undefined,
          genre: bookForm.genre || undefined,
          pages: bookForm.pages ? parseInt(bookForm.pages) : undefined,
          authorId: id,
        }),
      })
      if (!res.ok) { alert((await res.json()).error || 'Error'); return }
      setBookForm({ title: '', description: '', isbn: '', publishedYear: '', genre: '', pages: '' })
      setShowBookForm(false)
      await fetchData()
    } finally { setSaving(false) }
  }

  if (loading) {
    return (
      <div className="bg-mesh min-h-screen">
        <Nav />
        <main className="mx-auto max-w-7xl px-4 py-20"><LoadingSpinner text="Cargando perfil del autor..." /></main>
      </div>
    )
  }

  if (!author) {
    return (
      <div className="bg-mesh min-h-screen">
        <Nav />
        <main className="mx-auto max-w-7xl px-4 py-20">
          <EmptyState icon="😕" title="Autor no encontrado" description="El autor que buscas no existe o fue eliminado." />
          <div className="mt-6 text-center">
            <Link href="/" className="btn-primary">← Volver al dashboard</Link>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="bg-mesh min-h-screen">
      <Nav />
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">

        <Link href="/" className="mb-8 inline-flex items-center gap-2 text-sm text-stone-500 transition-colors hover:text-amber-400">
          ← Volver a autores
        </Link>

        {/* Hero del autor */}
        <div className="glass-card animate-fade-in mb-10 overflow-hidden rounded-2xl">
          <div className="h-32 bg-gradient-to-r from-amber-600/30 via-violet-600/20 to-stone-900" />
          <div className="relative px-6 pb-8">
            <div className="absolute -top-14 left-6">
              <AuthorAvatar name={author.name} size="lg" />
            </div>
            <div className="pt-20 sm:pt-16 sm:pl-28">
              <h1 className="text-3xl font-bold text-stone-50 sm:text-4xl">{author.name}</h1>
              <p className="mt-1 text-stone-400">{author.email}</p>
              <div className="mt-4 flex flex-wrap gap-3">
                {author.nationality && (
                  <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm text-stone-300">
                    🌍 {author.nationality}
                  </span>
                )}
                {author.birthYear && (
                  <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm text-stone-300">
                    🎂 {author.birthYear}
                  </span>
                )}
                <span className="rounded-full border border-amber-500/20 bg-amber-500/10 px-3 py-1 text-sm text-amber-400">
                  📚 {author.books.length} libros
                </span>
              </div>
              {author.bio && (
                <p className="mt-4 max-w-3xl text-sm leading-relaxed text-stone-400">{author.bio}</p>
              )}
            </div>
          </div>
        </div>

        {/* Estadísticas */}
        {stats && (
          <div className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Total libros" value={stats.totalBooks} icon="📚" glow="amber" />
            <StatCard label="Promedio páginas" value={stats.averagePages} icon="📄" glow="violet" />
            <StatCard
              label="Primer libro"
              value={stats.firstBook?.year ?? '—'}
              icon="📅"
              glow="emerald"
            />
            <StatCard
              label="Último libro"
              value={stats.latestBook?.year ?? '—'}
              icon="🆕"
              glow="amber"
            />
          </div>
        )}

        {stats && (stats.longestBook || stats.shortestBook || stats.genres.length > 0) && (
          <div className="glass-card animate-fade-in-delay-1 mb-10 grid gap-4 rounded-2xl p-6 sm:grid-cols-3">
            {stats.longestBook && (
              <div className="rounded-xl bg-stone-900/50 p-4">
                <p className="text-xs font-medium text-stone-500 uppercase tracking-wide">Libro más extenso</p>
                <p className="mt-2 font-semibold text-stone-200">{stats.longestBook.title}</p>
                <p className="text-sm text-amber-400">{stats.longestBook.pages} páginas</p>
              </div>
            )}
            {stats.shortestBook && (
              <div className="rounded-xl bg-stone-900/50 p-4">
                <p className="text-xs font-medium text-stone-500 uppercase tracking-wide">Libro más breve</p>
                <p className="mt-2 font-semibold text-stone-200">{stats.shortestBook.title}</p>
                <p className="text-sm text-violet-400">{stats.shortestBook.pages} páginas</p>
              </div>
            )}
            {stats.genres.length > 0 && (
              <div className="rounded-xl bg-stone-900/50 p-4">
                <p className="text-xs font-medium text-stone-500 uppercase tracking-wide">Géneros</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {stats.genres.map((g) => (
                    <span key={g} className="rounded-full bg-violet-500/15 px-2.5 py-0.5 text-xs text-violet-300">
                      {g}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tabs */}
        <div className="mb-6 flex gap-1 rounded-xl border border-white/5 bg-white/5 p-1 w-fit">
          {(['info', 'books'] as const).map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`rounded-lg px-5 py-2 text-sm font-medium transition-all ${
                activeTab === tab
                  ? 'bg-amber-500/20 text-amber-400'
                  : 'text-stone-400 hover:text-stone-200'
              }`}>
              {tab === 'info' ? '✏️ Editar perfil' : `📚 Libros (${author.books.length})`}
            </button>
          ))}
        </div>

        {activeTab === 'info' ? (
          <section className="glass-card animate-fade-in rounded-2xl p-6 max-w-2xl">
            <h2 className="mb-5 text-lg font-semibold text-stone-100">Editar información del autor</h2>
            <form onSubmit={handleUpdateAuthor} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-stone-400">Nombre</label>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-stone-400">Email</label>
                <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input-field" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-stone-400">Nacionalidad</label>
                  <input value={form.nationality} onChange={(e) => setForm({ ...form, nationality: e.target.value })} className="input-field" />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-stone-400">Año nacimiento</label>
                  <input type="number" value={form.birthYear} onChange={(e) => setForm({ ...form, birthYear: e.target.value })} className="input-field" />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-stone-400">Biografía</label>
                <textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} className="input-field resize-none" rows={4} />
              </div>
              <button type="submit" disabled={saving} className="btn-primary">
                {saving ? '⏳ Guardando...' : '💾 Guardar cambios'}
              </button>
            </form>
          </section>
        ) : (
          <section className="animate-fade-in">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-stone-100">Obra publicada</h2>
              <button onClick={() => setShowBookForm(!showBookForm)} className="btn-primary text-sm">
                {showBookForm ? '✕ Cancelar' : '➕ Agregar libro'}
              </button>
            </div>

            {showBookForm && (
              <form onSubmit={handleAddBook} className="glass-card mb-6 grid gap-4 rounded-2xl p-5 sm:grid-cols-2">
                <input required placeholder="Título del libro" value={bookForm.title}
                  onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })} className="input-field sm:col-span-2" />
                <input placeholder="Género" value={bookForm.genre}
                  onChange={(e) => setBookForm({ ...bookForm, genre: e.target.value })} className="input-field" />
                <input type="number" placeholder="Año publicación" value={bookForm.publishedYear}
                  onChange={(e) => setBookForm({ ...bookForm, publishedYear: e.target.value })} className="input-field" />
                <input type="number" placeholder="Páginas" value={bookForm.pages}
                  onChange={(e) => setBookForm({ ...bookForm, pages: e.target.value })} className="input-field" />
                <button type="submit" disabled={saving} className="btn-primary sm:col-span-2">
                  {saving ? '⏳ Creando...' : '✨ Crear libro'}
                </button>
              </form>
            )}

            {author.books.length === 0 ? (
              <EmptyState icon="📭" title="Sin libros publicados" description="Agrega el primer libro de este autor." />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {author.books.map((book) => (
                  <div key={book.id} className="glass-card glass-card-hover rounded-2xl p-5">
                    <div className="mb-3 h-1 rounded-full bg-gradient-to-r from-amber-500 to-violet-500" />
                    <h3 className="font-bold text-stone-100">{book.title}</h3>
                    <div className="mt-3 flex flex-wrap gap-2 text-xs">
                      {book.genre && (
                        <span className="rounded-full bg-violet-500/15 px-2 py-0.5 text-violet-300">{book.genre}</span>
                      )}
                      {book.publishedYear && (
                        <span className="rounded-full bg-stone-800 px-2 py-0.5 text-stone-400">📅 {book.publishedYear}</span>
                      )}
                      {book.pages && (
                        <span className="rounded-full bg-stone-800 px-2 py-0.5 text-stone-400">📄 {book.pages} pág.</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  )
}
