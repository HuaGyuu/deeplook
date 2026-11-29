import { create } from 'zustand'
import { loadSessionSummaries, loadSession } from './db.js'
import type { Session } from './types.js'

/**
 * 用量统计：按天汇总所有会话的 token 与估算花费。
 * 数据来自各条回复保存的 usage，不需要额外记录，统计时遍历会话。
 */

export type UsageTotals = {
  input: number
  cached: number
  output: number
  requests: number
}

export type UsageDay = UsageTotals & {
  /** 本地日期 YYYY-MM-DD */
  date: string
}

export type UsageSession = UsageTotals & {
  sessionId: string
  title: string
  updatedAt: number
}

export type UsageReport = {
  days: UsageDay[]
  sessions: UsageSession[]
  total: UsageTotals
}

/** DeepSeek 定价（元 / 百万 token），用于估算；缓存命中按更低单价 */
export const PRICE = {
  inputMiss: 2,
  inputHit: 0.5,
  output: 8,
} as const

const emptyTotals = (): UsageTotals => ({ input: 0, cached: 0, output: 0, requests: 0 })

const addInto = (target: UsageTotals, usage: {
  input_tokens: number
  cache_read_input_tokens: number
  cache_creation_input_tokens: number
  output_tokens: number
}) => {
  target.input +=
    usage.input_tokens + usage.cache_creation_input_tokens + usage.cache_read_input_tokens
  target.cached += usage.cache_read_input_tokens
  target.output += usage.output_tokens
  target.requests += 1
}

const dayKey = (timestamp: number): string => {
  const date = new Date(timestamp)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

/** 估算花费（元）：未命中输入、命中输入、输出分别计价 */
export const estimateCost = (totals: UsageTotals): number => {
  const miss = Math.max(0, totals.input - totals.cached)
  return (
    (miss / 1_000_000) * PRICE.inputMiss +
    (totals.cached / 1_000_000) * PRICE.inputHit +
    (totals.output / 1_000_000) * PRICE.output
  )
}

const collect = (sessions: Session[]): UsageReport => {
  const dayMap = new Map<string, UsageDay>()
  const sessionRows: UsageSession[] = []
  const total = emptyTotals()
  for (const session of sessions) {
    const sessionTotals = emptyTotals()
    for (const message of session.messages) {
      if (message.role !== 'assistant' || !message.usage) {
        continue
      }
      addInto(sessionTotals, message.usage)
      const key = dayKey(message.createdAt)
      const day = dayMap.get(key) ?? { date: key, ...emptyTotals() }
      addInto(day, message.usage)
      dayMap.set(key, day)
    }
    if (sessionTotals.requests > 0) {
      sessionRows.push({
        sessionId: session.id,
        title: session.title,
        updatedAt: session.updatedAt,
        ...sessionTotals,
      })
      total.input += sessionTotals.input
      total.cached += sessionTotals.cached
      total.output += sessionTotals.output
      total.requests += sessionTotals.requests
    }
  }
  return {
    days: [...dayMap.values()].sort((a, b) => b.date.localeCompare(a.date)),
    sessions: sessionRows.sort((a, b) => b.updatedAt - a.updatedAt),
    total,
  }
}

type UsageState = {
  report: UsageReport | null
  loading: boolean
}

export const useUsageStats = create<UsageState>(() => ({ report: null, loading: false }))

let pending: Promise<void> | null = null

/** 统计全部会话；会话正文按需逐个从 IndexedDB 读取，读完即释放 */
export const loadUsageStats = (): Promise<void> => {
  if (pending) {
    return pending
  }
  useUsageStats.setState({ loading: true })
  pending = (async () => {
    try {
      const summaries = await loadSessionSummaries()
      const sessions: Session[] = []
      for (const summary of summaries) {
        const session = await loadSession(summary.id)
        if (session) {
          sessions.push(session)
        }
      }
      useUsageStats.setState({ report: collect(sessions), loading: false })
    } catch {
      useUsageStats.setState({ report: null, loading: false })
    } finally {
      pending = null
    }
  })()
  return pending
}
