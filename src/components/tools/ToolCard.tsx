import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { ToolDefinition } from '../../data/tools'
import { cn } from '../../lib/utils'
import { Badge } from '../ui/Badge'

interface ToolCardProps {
  tool: ToolDefinition
  compact?: boolean
  className?: string
}

export function ToolCard({ tool, compact = false, className }: ToolCardProps) {
  const Icon = tool.icon

  return (
    <Link
      to={tool.href}
      className={cn(
        'group relative flex h-full flex-col rounded-2xl border border-slate-200 bg-white transition-all duration-150 hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-[0_8px_30px_rgba(15,23,42,0.06)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-600/15',
        compact ? 'p-4' : 'p-5',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <span
          className={cn(
            'flex items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-inset ring-blue-600/10',
            compact ? 'size-9' : 'size-11',
          )}
        >
          <Icon
            className={compact ? 'size-4.5' : 'size-5'}
            aria-hidden="true"
          />
        </span>
        <div className="flex items-center gap-1.5">
          {tool.badge ? <Badge tone="violet">{tool.badge}</Badge> : null}
          <ArrowUpRight
            className="size-4 text-slate-300 transition-colors group-hover:text-blue-600"
            aria-hidden="true"
          />
        </div>
      </div>
      <h3
        className={cn(
          'font-semibold tracking-tight text-slate-950',
          compact ? 'mt-3 text-sm' : 'mt-4 text-base',
        )}
      >
        {tool.name}
      </h3>
      {!compact ? (
        <p className="mt-1.5 flex-1 text-sm leading-6 text-slate-600">
          {tool.description}
        </p>
      ) : null}
      <p
        className={cn(
          'font-medium text-slate-500',
          compact ? 'mt-2 text-[11px]' : 'mt-4 text-xs',
        )}
      >
        {tool.formats}
      </p>
    </Link>
  )
}
