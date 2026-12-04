import { Button } from '@appica/ui-react/button'
import { Card } from '@appica/ui-react/card'

import { t } from '../lib/i18n/index.ts'
import type { AddressBook, StatusView, XConnectGatewayStatus } from '../lib/api.ts'
import { apiMessageText } from '../lib/api.ts'
import { connectionFeedbackFacts } from '../lib/feedback-diagnostics.ts'
import { sidecarText, timeText, type Tone } from '../lib/format.ts'
import { InfoList, InfoRow, ToneValue } from './InfoRow.tsx'
import { IssueMark, type Issue } from './IssueMark.tsx'

type Props = {
  status: StatusView
  addressBook: AddressBook | null
  port: number
  portAdjusted?: boolean
  onOpenPortSettings: () => void
  version: string
  versionIssues: Issue[]
  busy: string
  onStopFrp?: () => void
  onManageTailcat?: () => void
  onManageP2P?: () => void
  onManageCloudflare?: () => void
  onCheckXConnect?: () => void
  restartError: string | null
}

function SettingsIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06A1.7 1.7 0 0 0 15 19.4a1.7 1.7 0 0 0-1 1.55V21a2 2 0 1 1-4 0v-.09A1.7 1.7 0 0 0 9 19.4a1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.55-1H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.6h.09A1.7 1.7 0 0 0 10 3.05V3a2 2 0 1 1 4 0v.09A1.7 1.7 0 0 0 15 4.6a1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.4 9v.09a1.7 1.7 0 0 0 1.55 1H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.51 1Z" />
    </svg>
  )
}

function gatewayTone(gw: XConnectGatewayStatus | null): Tone {
  if (!gw || !gw.enabled) return 'off'
  if (gw.connected) return 'ok'
  if (gw.lastError) return 'error'
  return 'warn'
}

function gatewayText(gw: XConnectGatewayStatus | null): string {
  if (!gw || !gw.enabled) return t('panel.xconnect.disabled')
  if (gw.connected) return t('panel.xconnect.connected')
  if (gw.lastError) return t('panel.xconnect.error')
  return t('panel.xconnect.ready')
}

export function ConnectionCard({
  status,
  addressBook,
  busy,
  port,
  portAdjusted,
  onOpenPortSettings,
  version,
  versionIssues,
  onCheckXConnect,
  restartError,
}: Props) {
  const gw = status.xconnectGateway ?? null
  const tcpTarget = (addressBook?.manualTcp ?? '').trim()
  const tcpTone: Tone = tcpTarget ? 'ok' : 'off'
  const tcpText = tcpTarget ? t('panel.connection.tcpManual') : t('panel.connection.tcpOff')

  const overlayTone: Tone = gw?.overlayConnected ? 'ok' : gw?.overlayAvailable ? 'warn' : 'off'
  const overlayText = gw?.overlayConnected
    ? t('panel.xconnect.connected')
    : gw?.overlayAvailable
      ? t('panel.xconnect.ready')
      : t('panel.xconnect.notMounted')

  let gwHost = gw?.endpoint || status.xconnectGatewayUrl || ''
  try {
    if (gwHost) gwHost = new URL(gwHost).host
  } catch {
    // Keep raw string when host cannot be parsed
  }

  return (
    <Card frame="solid">
      <InfoList>
        <InfoRow label={t('panel.connection.platform')}>
          {status.platform} {status.osVersion} · {status.arch}
        </InfoRow>
        <InfoRow label={t('panel.pairing.port')} mono nowrap>
          <span className="inline-flex flex-wrap items-center justify-end gap-x-2 gap-y-1">
            <span>
              {port}
              {portAdjusted ? (
                <span className="ml-2 font-sans text-xs text-foreground-muted">{t('panel.pairing.portFallback')}</span>
              ) : null}
            </span>
            <Button
              variant="ghost"
              size="icon-md"
              aria-label={t('panel.pairing.portSettingsTitle')}
              title={t('panel.pairing.portSettingsTitle')}
              disabled={Boolean(busy)}
              onClick={onOpenPortSettings}
            >
              <SettingsIcon />
            </Button>
          </span>
        </InfoRow>
        <InfoRow
          label={t('panel.update.runningVersion')}
          mono
          labelExtra={versionIssues.length > 0 ? <IssueMark issue={versionIssues[0]} /> : undefined}
        >
          {version || t('panel.update.unknownVersion')}
        </InfoRow>
        <InfoRow
          label={t('panel.connection.xconnectGateway')}
          tone={gatewayTone(gw)}
          labelExtra={gw?.lastError ? (
            <IssueMark issue={{ facts: connectionFeedbackFacts(status), title: t('panel.connection.xconnectGateway'), detail: apiMessageText(gw.lastError) }} />
          ) : undefined}
        >
          <span className="inline-flex flex-wrap items-center justify-end gap-x-2">
            <ToneValue tone={gatewayTone(gw)} text={gatewayText(gw)} detail={gwHost || undefined} />
            {onCheckXConnect ? (
              <Button variant="ghost" size="sm" disabled={Boolean(busy)} onClick={onCheckXConnect}>
                {t('panel.xconnect.checkShort')}
              </Button>
            ) : null}
          </span>
        </InfoRow>
        <InfoRow label={t('panel.connection.xconnectOverlay')} tone={overlayTone}>
          <ToneValue tone={overlayTone} text={overlayText} detail={gw?.controllerUrl || undefined} />
        </InfoRow>
        <InfoRow label={t('panel.connection.tcp')} tone={tcpTone}>
          <ToneValue tone={tcpTone} text={tcpText} />
        </InfoRow>
        <InfoRow
          label={t('panel.connection.sidecar')}
          labelExtra={restartError ? <IssueMark issue={{ facts: connectionFeedbackFacts(status), title: t('panel.connection.sidecar'), detail: restartError }} /> : undefined}
        >
          <ToneValue
            tone={restartError || status.sidecar.state !== 'healthy' ? 'error' : 'ok'}
            text={restartError ? t('panel.pairing.sidecarRestartFailed') : sidecarText(status.sidecar.state)}
            {...(!restartError && status.sidecar.restarts > 0 ? { detail: t('panel.connection.sidecarRestarts', { count: status.sidecar.restarts }) } : {})}
          />
        </InfoRow>
        <InfoRow
          label={t('panel.connection.mirror')}
          labelExtra={status.mirror.ok === false ? <IssueMark issue={{ facts: connectionFeedbackFacts(status), title: t('panel.connection.mirror'), detail: status.mirror.error ? apiMessageText(status.mirror.error) : '' }} /> : undefined}
        >
          <ToneValue
            tone={status.mirror.ok ? 'ok' : status.mirror.error ? 'error' : 'warn'}
            text={status.mirror.ok ? t('panel.connection.mirrorOk') : t('panel.connection.mirrorOff')}
            detail={timeText(status.mirror.pushedAt)}
          />
        </InfoRow>
      </InfoList>

      {status.lan.enabled && (status.lan.error || status.lan.discovery?.error) ? (
        <InfoList>
          <InfoRow
            label={t('panel.connection.lan')}
            labelExtra={<IssueMark issue={{ facts: connectionFeedbackFacts(status), title: t('panel.connection.lan'), detail: apiMessageText(status.lan.error || status.lan.discovery?.error) }} />}
          >
            <ToneValue tone="warn" text={t('panel.lan.error')} />
          </InfoRow>
        </InfoList>
      ) : null}
    </Card>
  )
}
