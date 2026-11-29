import { useTranslate } from '../../i18n/index.js'
import { setAutoReadAloud, useSettings } from '../../services/settings.js'
import { IconVolumeMuteOutline20, IconVolumeOutline20 } from '../base/icons.js'
import { IconButton } from '../base/IconButton.js'
import { showToast } from '../base/toastState.js'

/**
 * 对话右上角的自动朗读开关：开启时图标为扬声器，关闭时带斜线。
 * 只切换设置项，真正的朗读由 AutoReadAloud 在回复完成时触发。
 */
export const AutoReadToggle = () => {
  const t = useTranslate()
  const enabled = useSettings((state) => state.autoReadAloud)
  return (
    <IconButton
      size="xl"
      tone="primary"
      icon={enabled ? <IconVolumeOutline20 /> : <IconVolumeMuteOutline20 />}
      tooltip={enabled ? t('autoReadAloudOn') : t('autoReadAloudOff')}
      aria-label={enabled ? t('autoReadAloudOn') : t('autoReadAloudOff')}
      aria-pressed={enabled}
      onClick={() => {
        const next = !enabled
        setAutoReadAloud(next)
        // 开关没有位置变化，用一条提示确认当前状态
        showToast({ key: next ? 'autoReadAloudOn' : 'autoReadAloudOff' })
      }}
    />
  )
}
