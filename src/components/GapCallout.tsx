import type { GapCallout as GapCalloutData } from '../lib/gap'

export function GapCallout({ headline, detail }: GapCalloutData) {
  return (
    <section className="mb-8 rounded-2xl border border-cyan-900/50 bg-cyan-950/30 px-5 py-4">
      <p className="text-lg font-semibold text-white leading-snug">{headline}</p>
      <p className="mt-1 text-sm text-cyan-200/80">{detail}</p>
    </section>
  )
}
