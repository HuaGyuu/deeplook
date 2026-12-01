import { getVisibleMessages } from './branches.js'
import {
  CONTEXT_WINDOW_TOKENS,
  getContextPercent,
  getContextTokens,
} from './context.js'
import type { Session } from './types.js'

/** 上下文弹窗用的统计：消息数、各类 token 用量、估算花费 */
export type ContextStats = {
  /** 当前分支的消息条数 */
  messageCount: number
  userCount: number
  assistantCount: number
  /** 当前上下文占用（token），含输入 + 缓存 + 输出 */
  contextTokens: number
  /** 上下文占上限的百分比 */
  percent: number
  /** 上限 */
  limit: number
  /** 累计用量（整个分支所有轮次求和） */
  totalInput: number
  totalCacheRead: number
  totalCacheCreation: number
  totalOutput: number
  /** 有 usage 记录的轮次数 */
  requestCount: number
  /** 估算花费（元） */
  cost: number
  /** 是否已有压缩摘要 */
  hasSummary: boolean
  /** 摘要本身占的 token（估算） */
  summaryTokens: number
}

/** DeepSeek 定价（元 / 百万 token） */
const PRICE = {
  inputMiss: 2,
  inputHit: 0.5,
  output: 8,
} as const

export const getContextStats = (session: Session): ContextStats => {
  const messages = getVisibleMessages(session)
  let totalInput = 0
  let totalCacheRead = 0
  let totalCacheCreation = 0
  let totalOutput = 0
  let requestCount = 0

  for (const message of messages) {
    if (message.role !== 'assistant' || !message.usage) {
      continue
    }
    totalInput += message.usage.input_tokens
    totalCacheRead += message.usage.cache_read_input_tokens
    totalCacheCreation += message.usage.cache_creation_input_tokens
    totalOutput += message.usage.output_tokens
    requestCount += 1
  }

  const miss = totalInput + totalCacheCreation
  const cost =
    (miss / 1_000_000) * PRICE.inputMiss +
    (totalCacheRead / 1_000_000) * PRICE.inputHit +
    (totalOutput / 1_000_000) * PRICE.output

  const summary = session.summary?.trim() ?? ''

  return {
    messageCount: messages.length,
    userCount: messages.filter((message) => message.role === 'user').length,
    assistantCount: messages.filter((message) => message.role === 'assistant').length,
    contextTokens: getContextTokens(session),
    percent: getContextPercent(session),
    limit: CONTEXT_WINDOW_TOKENS,
    totalInput,
    totalCacheRead,
    totalCacheCreation,
    totalOutput,
    requestCount,
    cost,
    hasSummary: summary.length > 0,
    summaryTokens: summary ? Math.ceil(summary.length * 0.8) : 0,
  }
}
