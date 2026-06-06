type PageHeaderProps = {
  title: string
  subtitle?: string
  badge?: string
}

export default function PageHeader({ title, subtitle, badge }: PageHeaderProps) {
  return (
    <div className="mb-10 animate-fade-in">
      {badge && (
        <span className="mb-3 inline-block rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-medium tracking-wide text-amber-400 uppercase">
          {badge}
        </span>
      )}
      <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
        <span className="gradient-text">{title}</span>
      </h1>
      {subtitle && (
        <p className="mt-3 max-w-2xl text-base text-stone-400">{subtitle}</p>
      )}
    </div>
  )
}
