type StatCardProps = {
  label: string
  value: string | number
  icon: React.ReactNode
  glow?: 'amber' | 'violet' | 'emerald'
}

const glowClass = {
  amber: 'stat-glow-amber',
  violet: 'stat-glow-violet',
  emerald: 'stat-glow-emerald',
}

export default function StatCard({ label, value, icon, glow = 'amber' }: StatCardProps) {
  return (
    <div className={`glass-card glass-card-hover animate-fade-in rounded-2xl p-6 ${glowClass[glow]}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-stone-400">{label}</p>
          <p className="mt-2 text-4xl font-bold text-stone-50">{value}</p>
        </div>
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/5 text-2xl">
          {icon}
        </div>
      </div>
    </div>
  )
}
