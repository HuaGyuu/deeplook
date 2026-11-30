import { useEffect, useRef, useState } from 'react'
import { useTranslate } from '../../i18n/index.js'
import { isPreviewBuild } from '../../services/update.js'
import {
  checkLatestRelease,
  downloadAndInstall,
  isNewerVersion,
  type LatestRelease,
} from '../../services/update.js'
import { showUpdatePrompt } from '../../services/updatePrompt.js'
import { Button } from '../base/Button.js'
import styles from './UpdateChecker.module.css'

type UpdateState =
  | 'idle'
  | 'checking'
  | 'latest'
  | 'available'
  | 'downloading'
  | 'permission'
  | 'installing'
  | 'error'
  | 'downloadError'

/**
 * 关于页的版本更新：一行「版本更新 + 检查更新按钮」，
 * 当前版本号在上方标题区已经展示过，这里不再重复。
 */
export const UpdateChecker = () => {
  const t = useTranslate()
  const [state, setState] = useState<UpdateState>('idle')
  const [release, setRelease] = useState<LatestRelease | null>(null)
  const [percent, setPercent] = useState(0)
  const [message, setMessage] = useState('')
  const unsubscribeRef = useRef<() => void>(() => {})

  useEffect(() => () => unsubscribeRef.current(), [])

  const check = async () => {
    if (state === 'checking' || state === 'downloading') {
      return
    }
    setState('checking')
    setMessage('')
    try {
      const latest = await checkLatestRelease()
      setRelease(latest)
      if (isNewerVersion(latest.version)) {
        setState('available')
        // 和启动时一致：弹出窗口展示更新内容
        showUpdatePrompt(latest)
      } else {
        setState('latest')
      }
    } catch (error) {
      setState('error')
      setMessage(error instanceof Error ? error.message : String(error))
    }
  }

  const install = () => {
    if (!release || state === 'downloading') {
      return
    }
    setState('downloading')
    setPercent(0)
    unsubscribeRef.current()
    unsubscribeRef.current = downloadAndInstall(release, (event) => {
      if (event.type !== 'download') {
        return
      }
      if (event.status === 'downloading') {
        setState('downloading')
        setPercent(event.percent ?? 0)
      } else if (event.status === 'permission') {
        setState('permission')
      } else if (event.status === 'installing' || event.status === 'ready') {
        setState('installing')
      } else if (event.status === 'error') {
        // 下载安装包失败：不展示底层报错，统一给出可操作的提示
        setState('downloadError')
        setMessage('')
      } else if (event.status === 'external') {
        setState('available')
      }
    })
  }

  const busy = state === 'checking' || state === 'downloading'
  if (isPreviewBuild()) {
    return (
      <div className={styles.cell}>
        <div className={styles.label}>{t('checkUpdate')}</div>
        <p className={styles.description}>测试版不检查更新，仅用于试用新功能。</p>
      </div>
    )
  }

  return (
    <div className={styles.box}>
      <div className={styles.row}>
        <span className={styles.label}>{t('versionUpdate')}</span>
        <div className={styles.actions}>
          {state === 'available' || state === 'downloadError' ? (
            <Button size="s" onClick={install}>
              {t('downloadAndInstall')}
            </Button>
          ) : null}
          <Button variant="outlined" size="s" disabled={busy} onClick={() => void check()}>
            {t(state === 'checking' ? 'checkingUpdate' : 'checkUpdate')}
          </Button>
        </div>
      </div>
      <div className={styles.status} role="status" aria-live="polite">
        {state === 'latest' ? t('upToDate') : null}
        {state === 'available' && release
          ? t('newVersionAvailable', { version: release.version })
          : null}
        {state === 'downloading' ? t('downloadingUpdate', { percent }) : null}
        {state === 'permission' ? t('updatePermission') : null}
        {state === 'installing' ? t('updateInstalling') : null}
        {state === 'downloadError' ? t('updateDownloadFailedHint') : null}
        {state === 'error' ? `${t('updateFailed')}${message ? `：${message}` : ''}` : null}
      </div>
    </div>
  )
}
