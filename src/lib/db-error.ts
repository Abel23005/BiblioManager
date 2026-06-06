export function getDbErrorMessage(error: unknown): string | null {
  if (
    typeof error === 'object' &&
    error !== null &&
    'name' in error &&
    error.name === 'PrismaClientInitializationError'
  ) {
    return 'No se puede conectar a la base de datos. Verifica tu internet y que Supabase esté activo.'
  }

  if (error instanceof Error && error.message.includes("Can't reach database")) {
    return 'No se puede conectar a la base de datos. Verifica tu internet y que Supabase esté activo.'
  }

  return null
}
