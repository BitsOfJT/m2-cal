const tracks = [
  {
    title: 'Official COLA Track',
    color: 'text-amber-400',
    body: 'Tracks the incremental consumer price updates. While it patches purchasing power against baseline retail indexes, it structurally fails to capture the true expansion of liquid capital.',
  },
  {
    title: 'M2 Money Supply Track',
    color: 'text-cyan-400',
    body: 'Represents systemic monetary inflation. If your earning capacity doesn\'t scale alongside this threshold, your relative percentage slice of the macro economy is shrinking.',
  },
  {
    title: 'Bitcoin Track',
    color: 'text-orange-400',
    body: 'Same starting stake, parked as cash through 2009, then compounded on year-end BTC returns from 2010 onward. Shows what a fixed monetary unit did versus wage COLA and broad money growth.',
  },
]

export function TrackCards() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {tracks.map((track) => (
        <div
          key={track.title}
          className="bg-slate-800/30 p-5 rounded-xl border border-slate-800"
        >
          <h3 className={`${track.color} font-bold text-lg mb-2`}>
            {track.title}
          </h3>
          <p className="text-slate-300 text-sm leading-relaxed">{track.body}</p>
        </div>
      ))}
    </div>
  )
}
