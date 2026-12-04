import { DownloadAppButton } from './DownloadAppButton.tsx'
import { StarButton } from './StarButton.tsx'

type Props = {
  compact?: boolean
}

export function FloatingActions({ compact = false }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <StarButton compact={compact} />
      <DownloadAppButton size="sm" variant="ghost" className="px-2" />
    </div>
  )
}
