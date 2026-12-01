import { useState } from 'react'
import { useTranslate } from '../../i18n/index.js'
import { getContextStats } from '../../services/chat/contextStats.js'
import type { Session } from '../../services/chat/types.js'
import { Button } from '../base/Button.js'
import { Modal } from '../base/Modal.js'
import { useCompressConfirm } from './CompressConfirm.js'
import styles from './ContextDialog.module.css'

const formatNumber = (value: number) => value.toLocaleString('en-US')
const formatCost = (value: number) => (value > 0 && value < 0.01 ? '<¥0.01' : `¥${value.toFixed(2)}`)

/** 一行「标签 — 数值」 */
const Row = ({ label, value }: { label: string; value: string }) => (
  <div className={styles.row}>
    <span className={styles.rowLabel}>{label}</span>
    <span className={styles.rowValue}>{value}</span>
  </div>
)

/**
 * 上下文弹窗：展示当前会话的上下文占用、各类 token 用量与估算花费，
 * 底部提供压缩上下文入口（复用原有的压缩确认流程）。
 */
export const useContextDialog = (session: Session, disabled = false) => {
  const t = useTranslate()
  const [open, setOpen] = useState(false)
  const compress = useCompressConfirm(session, disabled)
  const stats = getContextStats(session)

  const request = () => {
    if (!disabled) {
      setOpen(true)
    }
  }

  const modal = open ? (
    <Modal
      title={t('contextDialogTitle')}
      closable
      onClose={() => setOpen(false)}
      footer={
        <div className={styles.actions}>
          <Button variant="outlined" size="m" onClick={() => setOpen(false)}>
            {t('close')}
          </Button>
          <Button
            size="m"
            disabled={disabled || compress.busy || stats.messageCount === 0}
            onClick={() => {
              setOpen(false)
              compress.request()
            }}
          >
            {t('compressContext')}
          </Button>
        </div>
      }
    >
      <div className={styles.body}>
        <div className={styles.usageHeader}>
          <span className={styles.usageLabel}>{t('contextUsageLabel')}</span>
          <span className={styles.usagePercent}>{stats.percent}%</span>
        </div>
        <div className={styles.barTrack}>
          <div
            className={styles.barFill}
            style={{ width: `max(8px, ${stats.percent}%)` }}
            data-level={stats.percent >= 90 ? 'high' : stats.percent >= 80 ? 'warn' : 'normal'}
          />
        </div>
        <div className={styles.barCaption}>
          {t('contextTokensOfLimit', {
            used: formatNumber(stats.contextTokens),
            limit: formatNumber(stats.limit),
          })}
        </div>

        <div className={styles.sectionTitle}>{t('contextMessageSection')}</div>
        <Row label={t('contextTotalMessages')} value={formatNumber(stats.messageCount)} />
        <Row label={t('contextUserMessages')} value={formatNumber(stats.userCount)} />
        <Row label={t('contextAssistantMessages')} value={formatNumber(stats.assistantCount)} />
        {stats.hasSummary ? (
          <Row
            label={t('contextSummaryTokens')}
            value={t('contextSummaryTokensValue', { tokens: formatNumber(stats.summaryTokens) })}
          />
        ) : null}

        <div className={styles.sectionTitle}>{t('contextTokenSection')}</div>
        {stats.requestCount > 0 ? (
          <>
            <Row
              label={t('contextInputMiss')}
              value={formatNumber(stats.totalInput + stats.totalCacheCreation)}
            />
            <Row label={t('contextInputHit')} value={formatNumber(stats.totalCacheRead)} />
            <Row label={t('contextOutput')} value={formatNumber(stats.totalOutput)} />
            <Row label={t('contextRequests')} value={formatNumber(stats.requestCount)} />
            <div className={styles.costRow}>
              <span className={styles.rowLabel}>{t('contextEstimatedCost')}</span>
              <span className={styles.costValue}>{formatCost(stats.cost)}</span>
            </div>
          </>
        ) : (
          <p className={styles.empty}>{t('contextNoUsage')}</p>
        )}
      </div>
    </Modal>
  ) : null

  return { request, modal, busy: compress.busy, compressModal: compress.modal }
}
