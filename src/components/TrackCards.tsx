import { SERIES } from '../data/rates'

export function TrackCards() {
  return (
    <section className="space-y-4">
      <p className="bracket-label">[NOTES] What each track means for lifestyle</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {SERIES.map((track, index) => (
          <div
            key={track.key}
            className="panel bg-surface-journal p-5 hover:border-accent transition-colors"
          >
            <p className="font-mono text-[10px] tracking-[0.2em] text-muted mb-2">
              [{String(index).padStart(2, '0')}]
            </p>
            <h3 className={`font-serif text-xl tracking-tight mb-2 ${track.colorClass}`}>
              {track.label}
            </h3>
            <p className="text-sm text-muted leading-relaxed">{track.blurb}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
