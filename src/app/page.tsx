'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import Nav from '@/components/Nav'
import PageHeader from '@/components/ui/PageHeader'
import StatCard from '@/components/ui/StatCard'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import EmptyState from '@/components/ui/EmptyState'
import AuthorAvatar from '@/components/ui/AuthorAvatar'
import type { Author } from '@/types'

const emptyForm = { name: '', email: '', bio: '', nationality: '', birthYear: '' }

export default function Home() {
  const [authors, setAuthors] = useState<Author[]>([])
  const [totalBooks, setTotalBooks] = useState(0)
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [dbError, setDbError] = useState<string | null>(null)

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const [authorsRes, booksRes] = await Promise.all([
        fetch('/api/authors'),
        fetch('/api/books'),
      ])
      const authorsData = await authorsRes.json()
      const booksData = await booksRes.json()

      if (!authorsRes.ok || !booksRes.ok) {
        setDbError(authorsData.error || booksData.error || 'Error de conexión con la base de datos')
        setAuthors([])
        setTotalBooks(0)
        return
      }

      setDbError(null)
      setAuthors(Array.isArray(authorsData) ? authorsData : [])
      setTotalBooks(Array.isArray(booksData) ? booksData.length : 0)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const body = {
        name: form.name,
        email: form.email,
        bio: form.bio || undefined,
        nationality: form.nationality || undefined,
        birthYear: form.birthYear ? parseInt(form.birthYear) : undefined,
      }
      const res = await fetch(editingId ? `/api/authors/${editingId}` : '/api/authors', {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      if (!res.ok) { alert((await res.json()).error || 'Error al guardar'); return }
      setForm(emptyForm)
      setEditingId(null)
      await fetchData()
    } finally { setSaving(false) }
  }

  const handleEdit = (author: Author) => {
    setEditingId(author.id)
    setForm({
      name: author.name,
      email: author.email,
      bio: author.bio ?? '',
      nationality: author.nationality ?? '',
      birthYear: author.birthYear?.toString() ?? '',
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async (id: string) => {
    if (!confirm('¿Eliminar este autor y todos sus libros?')) return
    const res = await fetch(`/api/authors/${id}`, { method: 'DELETE' })
    if (!res.ok) { alert((await res.json()).error || 'Error'); return }
    if (editingId === id) { setEditingId(null); setForm(emptyForm) }
    await fetchData()
  }

  return (
    <div className="bg-mesh min-h-screen">
      <Nav />
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
        <PageHeader
          badge="Dashboard"
          title="Biblioteca Digital"
          subtitle="Administra autores, consulta estadísticas y gestiona tu colección literaria desde un solo lugar."
        />

        {dbError && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            <span className="text-lg">⚠️</span>
            <div>
              <p className="font-medium">{dbError}</p>
              <p className="mt-1 text-xs text-red-400/80">
                Prueba con otra red (datos móviles) o verifica que tu proyecto en Supabase no esté pausado.
              </p>
            </div>
          </div>
        )}

        <div className="mb-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard label="Total autores" value={authors.length} icon="✍️" glow="amber" />
          <StatCard label="Total libros" value={totalBooks} icon="📚" glow="violet" />
          <StatCard
            label="Promedio libros/autor"
            value={authors.length ? (totalBooks / authors.length).toFixed(1) : '0'}
            icon="📊"
            glow="emerald"
          />
        </div>

        <div className="grid gap-8 lg:grid-cols-5">
          <section className="glass-card animate-fade-in-delay-1 rounded-2xl p-6 lg:col-span-2">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-lg">
                {editingId ? '✏️' : '➕'}
              </div>
              <div>
                <h2 className="text-lg font-semibold text-stone-100">
                  {editingId ? 'Editar autor' : 'Nuevo autor'}
                </h2>
                <p className="text-xs text-stone-500">Completa los campos requeridos</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-stone-400">Nombre *</label>
                <input required placeholder="Gabriel García Márquez" value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-stone-400">Email *</label>
                <input required type="email" placeholder="autor@ejemplo.com" value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })} className="input-field" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-stone-400">Nacionalidad</label>
                  <input placeholder="Colombia" value={form.nationality}
                    onChange={(e) => setForm({ ...form, nationality: e.target.value })} className="input-field" />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-stone-400">Nacimiento</label>
                  <input type="number" placeholder="1927" value={form.birthYear}
                    onChange={(e) => setForm({ ...form, birthYear: e.target.value })} className="input-field" />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-stone-400">Biografía</label>
                <textarea placeholder="Breve descripción del autor..." value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })} className="input-field resize-none" rows={3} />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={saving} className="btn-primary flex-1">
                  {saving ? '⏳ Guardando...' : editingId ? '💾 Actualizar' : '✨ Crear autor'}
                </button>
                {editingId && (
                  <button type="button" onClick={() => { setEditingId(null); setForm(emptyForm) }} className="btn-secondary">
                    Cancelar
                  </button>
                )}
              </div>
            </form>
          </section>

          <section className="glass-card animate-fade-in-delay-2 rounded-2xl p-6 lg:col-span-3">
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/15 text-lg">👥</div>
                <div>
                  <h2 className="text-lg font-semibold text-stone-100">Autores registrados</h2>
                  <p className="text-xs text-stone-500">{authors.length} en la colección</p>
                </div>
              </div>
              <Link href="/books" className="btn-secondary text-xs">Ver libros →</Link>
            </div>

            {loading ? (
              <LoadingSpinner text="Cargando autores..." />
            ) : authors.length === 0 ? (
              <EmptyState icon="✍️" title="Sin autores aún" description="Crea tu primer autor usando el formulario." />
            ) : (
              <div className="space-y-3">
                {authors.map((author, i) => (
                  <div
                    key={author.id}
                    className="glass-card-hover flex flex-col gap-4 rounded-xl border border-white/5 bg-stone-900/40 p-4 sm:flex-row sm:items-center sm:justify-between"
                    style={{ animationDelay: `${i * 0.05}s` }}
                  >
                    <div className="flex items-center gap-4">
                      <AuthorAvatar name={author.name} />
                      <div className="min-w-0">
                        <h3 className="truncate font-semibold text-stone-100">{author.name}</h3>
                        <p className="truncate text-sm text-stone-500">{author.email}</p>
                        <div className="mt-1.5 flex flex-wrap gap-2">
                          {author.nationality && (
                            <span className="rounded-full bg-stone-800 px-2 py-0.5 text-xs text-stone-400">
                              🌍 {author.nationality}
                            </span>
                          )}
                          <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-xs text-amber-400">
                            📚 {author._count?.books ?? 0} libros
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-wrap gap-2">
                      <Link href={`/authors/${author.id}`} className="btn-ghost btn-ghost-violet">
                        👁️ Detalle
                      </Link>
                      <button onClick={() => handleEdit(author)} className="btn-ghost btn-ghost-amber">
                        ✏️ Editar
                      </button>
                      <button onClick={() => handleDelete(author.id)} className="btn-ghost btn-ghost-red">
                        🗑️ Eliminar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  )
}
