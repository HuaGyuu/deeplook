import { useEffect, useRef } from 'react'
import { useChatStore } from '../../services/chat/store.js'
import { useSettings } from '../../services/settings.js'
import { getVisibleMessages } from '../../services/chat/branches.js'
import { buildReplyView } from '../../services/chat/view.js'
import { describeReadAloudError, toggleReadAloud } from '../../services/speech/readAloud.js'
import { showToast } from '../base/toastState.js'

/**
 * 自动朗读新回复：靠「生成中 → 完成」的状态跃迁触发。
 * 这样新建会话的第一条回复也能朗读；切换会话、加载历史时 streaming 一直是 false，不会误读旧消息。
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
  /** 上一次观察到的会话与生成状态，用来识别「刚生成完」这一刻 */
  const previousRef = useRef<{ sessionId: string | null; streaming: boolean }>({
    sessionId: null,
    streaming: false,
  })

  useEffect(() => {
    const previous = previousRef.current
    // 切换会话：只记录当前状态，不做朗读
    if (previous.sessionId !== activeId) {
      previousRef.current = { sessionId: activeId, streaming }
      return
    }
    if (streaming) {
      previousRef.current = { sessionId: activeId, streaming: true }
      return
    }
    // 没有经历「生成中 → 完成」的跃迁（加载历史、切换分支等），不朗读
    if (!previous.streaming) {
      return
    }
    previousRef.current = { sessionId: activeId, streaming: false }
    if (!enabled || !session) {
      return
    }
    const last = getVisibleMessages(session).at(-1)
    if (!last || last.role !== 'assistant' || last.status !== 'done') {
      return
    }
    const text = buildReplyView(last, false).answer?.text?.trim()
    if (!text) {
      return
    }
    toggleReadAloud(last.id, text, (error) => showToast(describeReadAloudError(error)))
  }, [enabled, activeId, session, streaming])

  return null
}
