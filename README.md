# Sistema de Biblioteca — Lab 12

Gestión de autores y libros con **Next.js**, **Prisma** y **Supabase**.

**Autor:** Edwin William Arévalo Sermeño

> Este es un proyecto **full-stack en un solo repositorio** (API Routes + frontend en Next.js). No requiere carpetas `frontend/` ni `backend/` separadas.

## Instalación

```bash
npm install
copy .env.example .env   # Windows — configurar DATABASE_URL de Supabase
npx prisma db push
npx prisma generate
npm run dev
```

## Estructura

```
src/app/api/authors/   → CRUD autores, stats, libros por autor
src/app/api/books/     → CRUD libros, búsqueda con paginación
src/app/page.tsx       → Dashboard
src/app/books/         → Catálogo de libros
src/app/authors/[id]/  → Detalle de autor
src/components/ui/     → Componentes reutilizables
src/lib/prisma.ts      → Cliente Prisma
src/types/index.ts     → Tipos TypeScript
prisma/schema.prisma   → Modelos de base de datos
```

## API principal

- `GET/POST /api/authors`
- `GET/PUT/DELETE /api/authors/[id]`
- `GET /api/authors/[id]/stats`
- `GET/POST /api/books`
- `GET /api/books/search?page=1&limit=10&search=&genre=&sortBy=createdAt&order=desc`

## Despliegue Vercel

Agregar variable de entorno `DATABASE_URL` con la cadena de Supabase (Session pooler).
