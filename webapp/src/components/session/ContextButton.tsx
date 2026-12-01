import { useTranslate } from '../../i18n/index.js'
import type { Session } from '../../services/chat/types.js'
import { IconDataOutline16 } from '../base/icons.js'
import { IconButton } from '../base/IconButton.js'
import { useContextDialog } from './ContextDialog.js'

/** 顶栏的上下文按钮：点击弹出上下文详情（用量统计 + 压缩入口）。 */
export const ContextButton = ({
  session,
  size = 'm',
  disabled = false,
}: {
  session: Session
  size?: 'm' | 'xl'
  disabled?: boolean
}) => {
  const t = useTranslate()
  const dialog = useContextDialog(session, disabled)
  return (
    <>
      <IconButton
        size={size}
        tone="primary"
        icon={<IconDataOutline16 />}
        tooltip={t('contextButton')}
        aria-label={t('contextButton')}
        disabled={disabled || dialog.busy}
        onClick={dialog.request}
      />
      {dialog.modal}
      {dialog.compressModal}
    </>
  )
}
