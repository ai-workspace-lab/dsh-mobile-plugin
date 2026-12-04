import type { StatusView } from '../lib/api.ts'
import type { NetworkProvider } from '../lib/network-region.ts'
import { ProviderRegionPanel } from './ProviderRegionPanel.tsx'

export function NetworkRegions({ status, onChanged, onOpenProvider }: {
  status: StatusView
  onChanged?: () => void
  onOpenProvider?: (provider: NetworkProvider) => void
}) {
  return (
    <div className="flex flex-col gap-3">
      <ProviderRegionPanel region="cn" status={status} onChanged={onChanged} onOpenProvider={onOpenProvider} />
    </div>
  )
}
