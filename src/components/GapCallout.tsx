import type { GapCallout as GapCalloutData } from '../lib/gap'

export function GapCallout({ headline, detail }: GapCalloutData) {
  return (
    <section className="panel mb-8 p-5 sm:p-6 border-l-2 border-l-[var(--accent)]">
      <p className="bracket-label mb-3">[GAP]</p>
      <p className="font-serif text-xl tracking-tight text-theme leading-snug">
        {headline}
      </p>
      <p className="mt-2 text-sm text-muted leading-relaxed">{detail}</p>
    </section>
  )
}
