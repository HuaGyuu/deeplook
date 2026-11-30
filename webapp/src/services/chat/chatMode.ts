import { useAccount } from '../account.js'
import { useSettings } from '../settings.js'
import { LOGO_DATA_URL } from '../../assets/logoData.js'

/**
 * 聊天模式：像微信那样用气泡对话，AI 一条回复里用分隔符拆成多条短消息。
 * 分隔符选 `%%%`：中文聊天里几乎不会自然出现，模型也容易稳定输出。
 */
export const CHAT_MODE_DELIMITER = '%%%'

/**
 * 把一段回复按分隔符拆成多条气泡文字。
 * - 分隔符独占一行或夹在文本中都按分隔处理，前后空白与换行一并去掉；
 * - 空段丢弃；流式输出末尾的半个分隔符（如 `%%`）先隐藏，避免闪现残缺字符。
 */
export const splitChatModeText = (text: string, streaming = false): string[] => {
  if (!text) {
    return []
  }
  let value = text
  // 流式时可能刚到 1~2 个 %，先把行尾不完整的分隔符尾巴藏起来
  if (streaming) {
    value = value.replace(/%{1,2}$/, '')
  }
  const parts = value
    .split(CHAT_MODE_DELIMITER)
    .map((part) => part.replace(/^\s+|\s+$/g, ''))
    .filter((part) => part.length > 0)
  return parts
}

/**
 * 去掉正文里的聊天模式分隔符，用于朗读、语音通话记录等「不该看到/听到分隔符」的场景。
 * 分隔符换成逗号级别的停顿，让朗读语气更自然。
 */
export const stripChatModeDelimiters = (text: string): string =>
  text
    .split(CHAT_MODE_DELIMITER)
    .map((part) => part.replace(/^\s+|\s+$/g, ''))
    .filter((part) => part.length > 0)
    .join('，')

/** 聊天模式下用户头像：自定义优先，其次登录头像，最后应用图标 */
export const getChatModeUserAvatar = (): string => {
  const custom = useSettings.getState().chatModeUserAvatar
  if (custom) {
    return custom
  }
  const account = useAccount.getState()
  if (account.loggedIn && account.avatar) {
    return account.avatar
  }
  return LOGO_DATA_URL
}

/** 聊天模式下 AI 头像：自定义优先，否则应用图标 */
export const getChatModeAiAvatar = (): string => {
  return useSettings.getState().chatModeAiAvatar || LOGO_DATA_URL
}

/** 响应式头像：设置或账号变化时消息列表会跟着刷新 */
export const useChatAvatars = (): { userAvatar: string; aiAvatar: string } => {
  const userCustom = useSettings((state) => state.chatModeUserAvatar)
  const aiCustom = useSettings((state) => state.chatModeAiAvatar)
  const loggedIn = useAccount((state) => state.loggedIn)
  const avatar = useAccount((state) => state.avatar)
  return {
    userAvatar: userCustom || (loggedIn && avatar ? avatar : LOGO_DATA_URL),
    aiAvatar: aiCustom || LOGO_DATA_URL,
  }
}
