type EmptyStateProps = {
  icon: string
  title: string
  description?: string
}

export default function EmptyState({ icon, title, description }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-stone-700 bg-stone-900/30 py-16 text-center">
      <span className="mb-4 text-5xl">{icon}</span>
      <h3 className="text-lg font-semibold text-stone-200">{title}</h3>
      {description && (
        <p className="mt-2 max-w-sm text-sm text-stone-500">{description}</p>
      )}
    </div>
  )
}
