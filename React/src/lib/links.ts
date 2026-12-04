/**
 * 面板里指向站外的固定链接（已迁移至 ai-workspace-lab / XWorkmate 组织仓库）。
 */

export const RELAY_REPO_URL = 'https://github.com/ai-workspace-lab/xworkmate-app'

export const PLUGIN_REPO_URL = 'https://github.com/ai-workspace-lab/dsh-mobile-plugin'

export const RELEASES_URL = 'https://github.com/ai-workspace-lab/xworkmate-app/releases'

export type DownloadChannel = {
  name?: string
  nameKey?: string
  hintKey: string
  url: string
  preferredRegion?: 'cn' | 'global'
}

export type DownloadPlatform = 'android' | 'apple'

export const DOWNLOAD_CHANNELS: { platform: DownloadPlatform; channels: DownloadChannel[] }[] = [
  {
    platform: 'android',
    channels: [
      {
        name: 'GitHub Releases',
        hintKey: 'panel.links.overseasRecommended',
        url: RELEASES_URL,
        preferredRegion: 'cn',
      },
      {
        name: 'XWorkmate App',
        hintKey: 'panel.links.domesticRecommended',
        url: RELAY_REPO_URL,
        preferredRegion: 'global',
      },
    ],
  },
  {
    platform: 'apple',
    channels: [
      {
        name: 'XWorkmate Releases',
        hintKey: 'panel.links.appStore',
        url: RELEASES_URL,
      },
      {
        name: 'GitHub',
        hintKey: 'panel.links.testFlight',
        url: RELAY_REPO_URL,
      },
    ],
  },
]

export function downloadChannels(language: string): typeof DOWNLOAD_CHANNELS {
  const preferred: DownloadChannel['preferredRegion'] = language === 'zh-Hans' || language === 'zh-Hant' ? 'cn' : 'global'
  return DOWNLOAD_CHANNELS.map((group) => ({
    ...group,
    channels: [...group.channels].sort((a, b) => Number(b.preferredRegion === preferred) - Number(a.preferredRegion === preferred)),
  }))
}
