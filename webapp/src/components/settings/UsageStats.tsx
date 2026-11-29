import { useEffect } from 'react'
import { useTranslate } from '../../i18n/index.js'
import { estimateCost, loadUsageStats, useUsageStats } from '../../services/chat/usageStats.js'
import styles from './UsageStats.module.css'

const formatNumber = (value: number) => value.toLocaleString('en-US')
const formatCost = (value: number) => (value < 0.01 ? `<¥0.01` : `¥${value.toFixed(2)}`)

/** 用量统计：按天汇总 token 与估算花费，附带会话排行 */
export const UsageStats = () => {
  const t = useTranslate()
  const report = useUsageStats((state) => state.report)
  const loading = useUsageStats((state) => state.loading)

  useEffect(() => {
    void loadUsageStats()
  }, [])

  if (loading && !report) {
    return <p className={styles.hint}>{t('usageLoading')}</p>
  }
  if (!report || report.total.requests === 0) {
    return <p className={styles.hint}>{t('usageEmpty')}</p>
  }

  const { total, days, sessions } = report
  const maxDay = Math.max(...days.map((day) => day.input + day.output), 1)

  return (
    <div className={styles.page}>
      <div className={styles.summary}>
        <div className={styles.summaryRow}>
          <span className={styles.summaryLabel}>{t('usageTotalRequests')}</span>
          <span className={styles.summaryValue}>{formatNumber(total.requests)}</span>
        </div>
        <div className={styles.summaryRow}>
          <span className={styles.summaryLabel}>{t('usageTotalInput')}</span>
          <span className={styles.summaryValue}>{formatNumber(total.input)}</span>
        </div>
        <div className={styles.summaryRow}>
          <span className={styles.summaryLabel}>{t('usageTotalOutput')}</span>
          <span className={styles.summaryValue}>{formatNumber(total.output)}</span>
        </div>
        <div className={styles.summaryRow}>
          <span className={styles.summaryLabel}>{t('usageTotalCached')}</span>
          <span className={styles.summaryValue}>{formatNumber(total.cached)}</span>
        </div>
        <div className={`${styles.summaryRow} ${styles.costRow}`}>
          <span className={styles.summaryLabel}>{t('usageEstimatedCost')}</span>
          <span className={styles.summaryValue}>{formatCost(estimateCost(total))}</span>
        </div>
      </div>

      <div className={styles.sectionTitle}>{t('usageByDay')}</div>
      <div className={styles.days}>
        {days.map((day) => {
          const tokens = day.input + day.output
          return (
            <div key={day.date} className={styles.dayRow}>
              <span className={styles.dayLabel}>{day.date}</span>
              <span className={styles.barTrack}>
                <span className={styles.barFill} style={{ width: `${(tokens / maxDay) * 100}%` }} />
              </span>
              <span className={styles.dayValue}>{formatNumber(tokens)}</span>
            </div>
          )
        })}
      </div>

      <div className={styles.sectionTitle}>{t('usageBySession')}</div>
      <div className={styles.sessions}>
        {sessions.slice(0, 20).map((session) => (
          <div key={session.sessionId} className={styles.sessionRow}>
            <span className={styles.sessionTitle}>{session.title || t('untitledChat')}</span>
            <span className={styles.sessionValue}>
              {formatNumber(session.input + session.output)}
            </span>
          </div>
        ))}
      </div>

      <p className={styles.note}>{t('usagePriceNote')}</p>
    </div>
  )
}
