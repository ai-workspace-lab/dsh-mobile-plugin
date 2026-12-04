import { Badge } from '@appica/ui-react/badge'
import { Button } from '@appica/ui-react/button'
import { Card } from '@appica/ui-react/card'
import { Field, FieldLabel } from '@appica/ui-react/field'
import { Input } from '@appica/ui-react/input'
import { Spinner } from '@appica/ui-react/spinner'
import { Switch } from '@appica/ui-react/switch'
import { useEffect, useState } from 'react'

import {
  checkXConnectGateway,
  errorText,
  saveXConnectGatewayConfig,
  type StatusView,
} from '../lib/api.ts'
import { cn, toneText, type Tone } from '../lib/format.ts'
import { t } from '../lib/i18n/index.ts'
import type { NetworkProvider } from '../lib/network-region.ts'
import { useNotify } from '../lib/notify.ts'
import { XConnectGatewayIcon } from './ProviderIcons.tsx'

export function ProviderRegionPanel({ status, onChanged }: {
  region: 'cn' | 'global'
  status: StatusView
  onChanged?: () => void
  onOpenProvider?: (provider: NetworkProvider) => void
}) {
  const gw = status.xconnectGateway ?? null
  const [gatewayUrl, setGatewayUrl] = useState(
    () => gw?.endpoint || status.xconnectGatewayUrl || 'https://bridge.svc.plus/acp/rpc',
  )
  const [enabled, setEnabled] = useState(
    () => gw?.enabled ?? (status.xconnectGatewayEnabled !== false),
  )
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')
  const notify = useNotify()

  useEffect(() => {
    if (gw?.endpoint) setGatewayUrl(gw.endpoint)
    if (typeof gw?.enabled === 'boolean') setEnabled(gw.enabled)
  }, [gw?.endpoint, gw?.enabled])

  const tone: Tone = !enabled
    ? 'off'
    : gw?.connected
      ? 'ok'
      : gw?.lastError
        ? 'error'
        : 'warn'

  const statusLabel = !enabled
    ? t('panel.xconnect.disabled')
    : gw?.connected
      ? t('panel.xconnect.connected')
      : gw?.lastError
        ? t('panel.xconnect.error')
        : t('panel.xconnect.ready')

  async function saveAndCheck(nextEnabled = enabled) {
    if (busy) return
    setBusy(true)
    setNote('')
    try {
      await saveXConnectGatewayConfig({
        xconnectGatewayEnabled: nextEnabled,
        xconnectGatewayUrl: gatewayUrl.trim(),
      })
      const checked = await checkXConnectGateway()
      const ok = checked?.xconnectGateway?.connected
      const err = checked?.xconnectGateway?.lastError
      if (err) {
        setNote(err)
      } else {
        setNote(ok ? t('panel.xconnect.checkOk') : t('panel.xconnect.saved'))
      }
      notify('soft', ok ? t('panel.xconnect.checkOk') : t('panel.xconnect.saved'))
      onChanged?.()
    } catch (error) {
      const msg = errorText(error)
      setNote(msg)
      notify('error', msg)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card frame="solid">
      <div className="flex flex-col gap-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <span className="flex size-7 shrink-0 items-center justify-center">
              <XConnectGatewayIcon />
            </span>
            <span className="flex min-w-0 flex-col gap-0.5">
              <span className="flex items-center gap-2 text-sm font-medium text-foreground-strong">
                {t('panel.xconnect.title')}
                <Badge variant="soft" size="xs">{t('panel.network.choice.recommended')}</Badge>
              </span>
              <span className="text-xs text-foreground-muted">{t('panel.xconnect.subtitle')}</span>
            </span>
          </div>
          <span className={cn('inline-flex shrink-0 items-center gap-1.5 text-xs', toneText[tone])}>
            <span className={cn('size-1.5 rounded-full', tone === 'ok' ? 'bg-success' : tone === 'error' ? 'bg-error' : 'bg-foreground-muted')} />
            {statusLabel}
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border-muted bg-background-muted px-3 py-2 text-xs">
          <div className="flex min-w-0 flex-wrap items-center gap-x-5 gap-y-1">
            <span>
              <span className="text-foreground-muted">{t('panel.connection.xconnectOverlay')}: </span>
              <span className="font-medium text-foreground-strong">
                {gw?.overlayAvailable
                  ? (gw.overlayConnected ? t('panel.xconnect.connected') : t('panel.xconnect.ready'))
                  : t('panel.xconnect.notMounted')}
              </span>
            </span>
            {gw?.controllerUrl ? (
              <span className="font-mono text-foreground-muted">{gw.controllerUrl}</span>
            ) : null}
          </div>
          <Switch
            size="md"
            checked={enabled}
            disabled={busy}
            aria-label={t('panel.xconnect.toggle')}
            onCheckedChange={(next) => {
              setEnabled(next)
              void saveAndCheck(next)
            }}
          />
        </div>

        <Field>
          <FieldLabel htmlFor="xconnect-gateway-url">{t('panel.xconnect.endpointLabel')}</FieldLabel>
          <Input
            inputProps={{ id: 'xconnect-gateway-url', className: 'font-mono' }}
            value={gatewayUrl}
            placeholder="https://bridge.svc.plus/acp/rpc"
            onChange={(event) => setGatewayUrl(event.target.value)}
          />
        </Field>

        {note ? <p className="text-xs leading-5 text-foreground-muted">{note}</p> : null}

        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border-muted pt-3">
          <Button
            variant="primary"
            size="sm"
            disabled={busy}
            onClick={() => void saveAndCheck()}
          >
            {busy ? <Spinner /> : null}
            {t('panel.xconnect.saveAndCheck')}
          </Button>
        </div>
      </div>
    </Card>
  )
}
