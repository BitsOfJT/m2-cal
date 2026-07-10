import { useEffect, useState } from 'react'

function readTheme(): 'light' | 'dark' {
  if (typeof document === 'undefined') return 'light'
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<'light' | 'dark'>(readTheme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.cookie = `theme=${theme};path=/;max-age=31536000;SameSite=Lax`
  }, [theme])

  const next = theme === 'dark' ? 'light' : 'dark'

  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      className="font-mono text-xs tracking-[0.15em] text-muted hover:text-accent transition-colors"
      aria-label={`Switch to ${next} mode`}
    >
      [{next}]
    </button>
  )
}
