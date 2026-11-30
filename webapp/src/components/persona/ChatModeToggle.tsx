import { useTranslate } from '../../i18n/index.js'
import { setChatModeEnabled, useSettings } from '../../services/settings.js'
import { IconTextChatOutline18 } from '../base/icons.js'
import styles from './PersonaPicker.module.css'
import chatStyles from './ChatModeToggle.module.css'

/**
 * 新对话上方的悬浮胶囊：开关「聊天模式」。
 * 只在新建对话时出现（与选择人设并列）；开启后本会话按微信式气泡对话。
 */
export const ChatModeToggle = () => {
  const t = useTranslate()
  const enabled = useSettings((state) => state.chatModeEnabled)
  return (
    <button
      type="button"
      className={`${styles.trigger} ${enabled ? styles.triggerActive : ''} ${chatStyles.trigger}`}
      aria-label={t('chatModeToggle')}
      aria-pressed={enabled}
      onClick={() => setChatModeEnabled(!enabled)}
    >
      <span className={styles.triggerIcon}>
        <IconTextChatOutline18 />
      </span>
      <span className={styles.triggerText}>{t('chatModeToggle')}</span>
    </button>
  )
}
