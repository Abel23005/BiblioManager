import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { Prisma } from '@prisma/client'

const VALID_SORT_FIELDS = ['title', 'publishedYear', 'createdAt'] as const
type SortField = (typeof VALID_SORT_FIELDS)[number]

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)

    const search = searchParams.get('search') ?? ''
    const genre = searchParams.get('genre') ?? ''
    const authorName = searchParams.get('authorName') ?? ''
    const page = Math.max(1, parseInt(searchParams.get('page') ?? '1') || 1)
    const limit = Math.min(
      50,
      Math.max(1, parseInt(searchParams.get('limit') ?? '10') || 10)
    )
    const sortByParam = searchParams.get('sortBy') ?? 'createdAt'
    const orderParam = searchParams.get('order') ?? 'desc'

    const sortBy: SortField = VALID_SORT_FIELDS.includes(
      sortByParam as SortField
    )
      ? (sortByParam as SortField)
      : 'createdAt'
    const order = orderParam === 'asc' ? 'asc' : 'desc'

    const where: Prisma.BookWhereInput = {
      ...(search && {
        title: { contains: search, mode: 'insensitive' },
      }),
      ...(genre && { genre }),
      ...(authorName && {
        author: {
          name: { contains: authorName, mode: 'insensitive' },
        },
      }),
    }

    const [books, total] = await Promise.all([
      prisma.book.findMany({
        where,
        include: {
          author: {
            select: { id: true, name: true, email: true },
          },
        },
        orderBy: { [sortBy]: order },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.book.count({ where }),
    ])

    const totalPages = Math.ceil(total / limit)

    return NextResponse.json({
      data: books,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    })
  } catch (error) {
    console.error(error)
    return NextResponse.json(
      { error: 'Error al buscar libros' },
      { status: 500 }
    )
  }
}
