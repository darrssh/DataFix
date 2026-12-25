import { AlertCircle, CheckCircle2, Info, TriangleAlert } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'

type AlertTone = 'info' | 'success' | 'warning' | 'error'

const toneConfig: Record<
  AlertTone,
  { classes: string; icon: typeof Info }
> = {
  info: {
    classes: 'border-blue-200 bg-blue-50/70 text-blue-950',
    icon: Info,
  },
  success: {
    classes: 'border-emerald-200 bg-emerald-50/70 text-emerald-950',
    icon: CheckCircle2,
  },
  warning: {
    classes: 'border-amber-200 bg-amber-50/80 text-amber-950',
    icon: TriangleAlert,
  },
  error: {
    classes: 'border-red-200 bg-red-50/80 text-red-950',
    icon: AlertCircle,
  },
}

interface AlertProps {
  tone?: AlertTone
  title?: string
  children: ReactNode
  className?: string
  action?: ReactNode
}

export function Alert({
  tone = 'info',
  title,
  children,
  className,
  action,
}: AlertProps) {
  const Icon = toneConfig[tone].icon

  return (
    <div
      className={cn(
        'flex gap-3 rounded-xl border p-4 text-sm',
        toneConfig[tone].classes,
        className,
      )}
      role={tone === 'error' ? 'alert' : 'status'}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        {title ? <p className="font-semibold">{title}</p> : null}
        <div className={cn('leading-6', title && 'mt-1')}>{children}</div>
      </div>
      {action ? <div className="shrink-0 self-center">{action}</div> : null}
    </div>
  )
}
