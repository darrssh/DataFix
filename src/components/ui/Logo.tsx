import { Link } from 'react-router-dom'
import { DatabaseZap } from 'lucide-react'
import { cn } from '../../lib/utils'

interface LogoProps {
  className?: string
  dark?: boolean
}

export function Logo({ className, dark = false }: LogoProps) {
  return (
    <Link
      to="/"
      className={cn(
        'inline-flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-600/15',
        className,
      )}
      aria-label="DataFix home"
    >
      <span className="flex size-9 items-center justify-center rounded-[10px] bg-blue-600 text-white shadow-sm">
        <DatabaseZap className="size-5" aria-hidden="true" />
      </span>
      <span
        className={cn(
          'text-xl font-bold tracking-[-0.03em]',
          dark ? 'text-white' : 'text-slate-950',
        )}
      >
        DataFix
      </span>
    </Link>
  )
}
