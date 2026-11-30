import { create } from 'zustand'
import {
  checkLatestRelease,
  downloadAndInstall,
  isNewerVersion,
  isPreviewBuild,
  type LatestRelease,
  type UpdateEvent,
} from './update.js'

/**
 * 更新提示：启动时自动检查一次，发现新版本弹窗展示更新内容。
 * 「下次提醒」本次使用内不再弹；「忽略此版本」写入本地，该版本永久跳过。
 */

const IGNORED_KEY = 'deeplook:update-ignored-version'

const readIgnored = (): string => {
  try {
    return localStorage.getItem(IGNORED_KEY) ?? ''
  } catch {
    return ''
  }
}

const writeIgnored = (version: string) => {
  try {
    localStorage.setItem(IGNORED_KEY, version)
  } catch {
    // 存储不可用时只在本次生效
  }
}

type UpdatePromptState = {
  open: boolean
  release: LatestRelease | null
  downloading: boolean
  percent: number
  phase: 'idle' | 'permission' | 'installing' | 'error'
}

export const useUpdatePrompt = create<UpdatePromptState>(() => ({
  open: false,
  release: null,
  downloading: false,
  percent: 0,
  phase: 'idle',
}))

/** 本次会话里点过「下次提醒」的版本，避免重复打扰 */
let dismissedInSession = ''
let checking = false
let unsubscribeDownload: (() => void) | null = null

/** 启动时自动检查：只在有更新且没被忽略/推迟时弹窗 */
export const checkUpdateOnLaunch = async () => {
  if (checking || isPreviewBuild()) {
    return
  }
  checking = true
  try {
    const release = await checkLatestRelease()
    if (!isNewerVersion(release.version)) {
      return
    }
    if (release.version === readIgnored() || release.version === dismissedInSession) {
      return
    }
    useUpdatePrompt.setState({ open: true, release, phase: 'idle' })
  } catch {
    // 启动时自动检查失败不打扰用户，等手动点「检查更新」
  } finally {
    checking = false
  }
}

/** 设置页手动检查到新版本时，复用同一个弹窗展示更新内容 */
export const showUpdatePrompt = (release: LatestRelease) => {
  useUpdatePrompt.setState({ open: true, release, phase: 'idle' })
}

export const closeUpdatePrompt = () => {
  useUpdatePrompt.setState({ open: false, phase: 'idle' })
}

/** 下次提醒：只关弹窗，本次使用内不再自动弹这个版本 */
export const remindLater = () => {
  dismissedInSession = useUpdatePrompt.getState().release?.version ?? ''
  closeUpdatePrompt()
}

/** 忽略此版本：持久化，之后不再提示这个版本 */
export const ignoreThisVersion = () => {
  const version = useUpdatePrompt.getState().release?.version
  if (version) {
    writeIgnored(version)
  }
  closeUpdatePrompt()
}

const handleDownloadEvent = (event: UpdateEvent) => {
  if (event.type !== 'download') {
    return
  }
  if (event.status === 'downloading') {
    useUpdatePrompt.setState({
      downloading: true,
      percent: event.percent ?? 0,
      phase: 'idle',
    })
  } else if (event.status === 'permission') {
    useUpdatePrompt.setState({ downloading: false, phase: 'permission' })
  } else if (event.status === 'installing' || event.status === 'ready') {
    useUpdatePrompt.setState({ downloading: false, phase: 'installing' })
  } else if (event.status === 'error') {
    useUpdatePrompt.setState({ downloading: false, phase: 'error' })
  } else if (event.status === 'external') {
    useUpdatePrompt.setState({ downloading: false, phase: 'idle' })
    closeUpdatePrompt()
  }
}

/** 立即更新：走原生下载安装，进度显示在弹窗里 */
export const installUpdate = () => {
  const release = useUpdatePrompt.getState().release
  if (!release) {
    return
  }
  unsubscribeDownload?.()
  useUpdatePrompt.setState({ downloading: true, percent: 0, phase: 'idle' })
  unsubscribeDownload = downloadAndInstall(release, handleDownloadEvent)
}
