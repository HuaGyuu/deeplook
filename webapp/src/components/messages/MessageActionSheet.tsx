import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { useTranslate } from '../../i18n/index.js'
import styles from './MessageActionSheet.module.css'

export type MessageAction = {
  key: string
  label: string
  danger?: boolean
  onSelect: () => void
}

/** 长按消息弹出的底部操作面板：点任意项或遮罩关闭 */
export const MessageActionSheet = ({
  actions,
  onClose,
}: {
  actions: MessageAction[]
  onClose: () => void
}) => {
  const t = useTranslate()

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  return createPortal(
    <div className={styles.overlay} role="dialog" aria-modal="true" onClick={onClose}>
      <div className={styles.sheet} onClick={(event) => event.stopPropagation()}>
        {actions.map((action) => (
          <button
            key={action.key}
            type="button"
            className={action.danger ? `${styles.action} ${styles.danger}` : styles.action}
            onClick={() => {
              onClose()
              action.onSelect()
            }}
          >
            {action.label}
          </button>
        ))}
        <button type="button" className={styles.cancel} onClick={onClose}>
          {t('cancel')}
        </button>
      </div>
    </div>,
    document.body
  )
}
