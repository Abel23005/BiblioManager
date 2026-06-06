import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const author = await prisma.author.findUnique({
      where: { id },
      include: {
        books: {
          orderBy: { publishedYear: 'asc' },
        },
      },
    })

    if (!author) {
      return NextResponse.json(
        { error: 'Autor no encontrado' },
        { status: 404 }
      )
    }

    const { books } = author
    const totalBooks = books.length

    const booksWithYear = books.filter((b) => b.publishedYear !== null)
    const booksWithPages = books.filter((b) => b.pages !== null)

    const firstBook = booksWithYear.length
      ? {
          title: booksWithYear[0].title,
          year: booksWithYear[0].publishedYear!,
        }
      : null

    const latestBook = booksWithYear.length
      ? {
          title: booksWithYear[booksWithYear.length - 1].title,
          year: booksWithYear[booksWithYear.length - 1].publishedYear!,
        }
      : null

    const averagePages =
      booksWithPages.length > 0
        ? Math.round(
            booksWithPages.reduce((sum, b) => sum + (b.pages ?? 0), 0) /
              booksWithPages.length
          )
        : 0

    const genres = [...new Set(books.map((b) => b.genre).filter(Boolean))] as string[]

    const longestBook = booksWithPages.length
      ? booksWithPages.reduce((max, b) =>
          (b.pages ?? 0) > (max.pages ?? 0) ? b : max
        )
      : null

    const shortestBook = booksWithPages.length
      ? booksWithPages.reduce((min, b) =>
          (b.pages ?? 0) < (min.pages ?? 0) ? b : min
        )
      : null

    return NextResponse.json({
      authorId: author.id,
      authorName: author.name,
      totalBooks,
      firstBook,
      latestBook,
      averagePages,
      genres,
      longestBook: longestBook
        ? { title: longestBook.title, pages: longestBook.pages }
        : null,
      shortestBook: shortestBook
        ? { title: shortestBook.title, pages: shortestBook.pages }
        : null,
    })
  } catch (error) {
    console.error(error)
    return NextResponse.json(
      { error: 'Error al obtener estadísticas del autor' },
      { status: 500 }
    )
  }
}
