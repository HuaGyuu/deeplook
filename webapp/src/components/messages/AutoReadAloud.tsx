import { useEffect, useRef } from 'react'
import { useChatStore } from '../../services/chat/store.js'
import { useSettings } from '../../services/settings.js'
import { getVisibleMessages } from '../../services/chat/branches.js'
import { buildReplyView } from '../../services/chat/view.js'
import { describeReadAloudError, toggleReadAloud } from '../../services/speech/readAloud.js'
import { showToast } from '../base/toastState.js'

/**
 * 自动朗读新回复：回复从「生成中」变为「完成」时自动开始朗读。
 * 切换会话、加载历史、停止生成都不会触发；只朗读当前会话最后一条刚完成的回复。
 */
export const AutoReadAloud = () => {
  const enabled = useSettings((state) => state.autoReadAloud)
  const activeId = useChatStore((state) => state.activeId)
  const session = useChatStore((state) =>
    state.activeId !== null && Object.hasOwn(state.sessionCache, state.activeId)
      ? state.sessionCache[state.activeId]
      : undefined
  )
  const streaming = useChatStore((state) =>
    state.activeId === null ? false : Object.hasOwn(state.streaming, state.activeId)
  )
  /** 已处理过的回复 id，避免重复朗读 */
  const handledRef = useRef<string | null>(null)
  /** 进入会话时记下当时的最后一条，历史消息不朗读 */
  const baselineRef = useRef<{ sessionId: string | null; messageId: string | null }>({
    sessionId: null,
    messageId: null,
  })

  useEffect(() => {
    if (!session) {
      baselineRef.current = { sessionId: activeId, messageId: null }
      return
    }
    const messages = getVisibleMessages(session)
    const last = messages.at(-1)
    const lastId = last?.role === 'assistant' ? last.id : null
    if (baselineRef.current.sessionId !== activeId) {
      baselineRef.current = { sessionId: activeId, messageId: lastId }
      handledRef.current = lastId
      return
    }
    if (!enabled || streaming || !last || last.role !== 'assistant') {
      return
    }
    if (last.status !== 'done' || handledRef.current === last.id) {
      return
    }
    const view = buildReplyView(last, false)
    const text = view.answer?.text?.trim()
    if (!text) {
      return
    }
    handledRef.current = last.id
    toggleReadAloud(last.id, text, (error) => showToast(describeReadAloudError(error)))
  }, [enabled, activeId, session, streaming])

  return null
}
