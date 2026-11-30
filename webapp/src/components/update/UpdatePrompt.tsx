import { useTranslate } from '../../i18n/index.js'
import {
  ignoreThisVersion,
  installUpdate,
  remindLater,
  useUpdatePrompt,
} from '../../services/updatePrompt.js'
import { Button } from '../base/Button.js'
import { Modal } from '../base/Modal.js'
import styles from './UpdatePrompt.module.css'

/** 把 Release 说明里的 Markdown 简单清理成纯文本列表 */
const cleanBody = (body: string) => {
  const lines = body
    .replace(/\r\n/g, '\n')
    .replace(/^#{1,6}\s*/gm, '')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/^\s*[-*]\s+/gm, '• ')
    .replace(/`([^`]+)`/g, '$1')
    .split('\n')
  // 首行如果只是版本号（标题里已显示），跳过
  while (lines.length > 0 && /^v?\d+(\.\d+)*$/.test(lines[0].trim())) {
    lines.shift()
  }
  return lines.join('\n').replace(/^\n+/, '').trim()
}

/** 启动时 / 设置页检查到新版本时弹出的更新提醒 */
export const UpdatePrompt = () => {
  const t = useTranslate()
  const open = useUpdatePrompt((state) => state.open)
  const release = useUpdatePrompt((state) => state.release)
  const downloading = useUpdatePrompt((state) => state.downloading)
  const percent = useUpdatePrompt((state) => state.percent)
  const phase = useUpdatePrompt((state) => state.phase)

  if (!open || !release) {
    return null
  }

  const changes = cleanBody(release.body)
  const busy = downloading || phase === 'installing'

  return (
    <Modal
      title={t('updatePromptTitle', { version: release.version })}
      onClose={busy ? () => {} : remindLater}
      footer={
        <>
          <Button variant="outlined" size="m" disabled={busy} onClick={remindLater}>
            {t('updateRemindLater')}
          </Button>
          <Button variant="outlined" size="m" disabled={busy} onClick={ignoreThisVersion}>
            {t('updateIgnoreVersion')}
          </Button>
          <Button size="m" disabled={busy} onClick={installUpdate}>
            {downloading ? t('downloadingUpdate', { percent }) : t('updateNow')}
          </Button>
        </>
      }
    >
      <div className={styles.body}>
        {changes ? (
          <pre className={styles.changes}>{changes}</pre>
        ) : (
          <p className={styles.empty}>{t('updateNoChanges')}</p>
        )}
        {phase === 'permission' ? <p className={styles.hint}>{t('updatePermission')}</p> : null}
        {phase === 'installing' ? <p className={styles.hint}>{t('updateInstalling')}</p> : null}
        {phase === 'error' ? (
          <p className={styles.error}>{t('updateDownloadFailedHint')}</p>
        ) : null}
      </div>
    </Modal>
  )
}
