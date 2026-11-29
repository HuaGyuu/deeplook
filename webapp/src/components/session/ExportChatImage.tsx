import { useTranslate } from '../../i18n/index.js'
import { useChatStore } from '../../services/chat/store.js'
import { getVisibleMessages } from '../../services/chat/branches.js'
import { buildReplyView } from '../../services/chat/view.js'
import { showToast } from '../base/toastState.js'
import { IconButton } from '../base/IconButton.js'
import { IconDownloadOutline16 } from '../base/icons.js'
import { useState } from 'react'

/**
 * 导出长图：把当前会话的可见消息渲染成一张纵向长图并保存。
 * 用 Canvas 逐条绘制（不依赖 html2canvas），中文与 Markdown 纯文本都能稳定输出。
 */

const WIDTH = 720
const PADDING = 32
const GAP = 18
const FONT_STACK =
  "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', 'PingFang SC', 'Microsoft YaHei', sans-serif"

type Block = { kind: 'user' | 'assistant'; text: string }

const wrapText = (
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] => {
  const lines: string[] = []
  for (const paragraph of text.split('\n')) {
    if (!paragraph.trim()) {
      lines.push('')
      continue
    }
    let current = ''
    for (const char of paragraph) {
      const next = current + char
      if (ctx.measureText(next).width > maxWidth && current) {
        lines.push(current)
        current = char
      } else {
        current = next
      }
    }
    if (current) {
      lines.push(current)
    }
  }
  return lines
}

const render = (blocks: Block[], title: string): HTMLCanvasElement => {
  const measure = document.createElement('canvas').getContext('2d')
  if (!measure) {
    throw new Error('canvas unavailable')
  }
  const bubbleMax = WIDTH - PADDING * 2 - 24
  const layouts = blocks.map((block) => {
    const fontSize = block.kind === 'user' ? 16 : 15
    const lineHeight = block.kind === 'user' ? 25 : 24
    measure.font = `${fontSize}px ${FONT_STACK}`
    const lines = wrapText(measure, block.text, bubbleMax)
    return { ...block, lines, fontSize, lineHeight, height: lines.length * lineHeight }
  })

  const headerHeight = 96
  const totalHeight =
    headerHeight +
    layouts.reduce((sum, layout) => sum + layout.height + GAP + 16, 0) +
    PADDING

  const canvas = document.createElement('canvas')
  const scale = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = WIDTH * scale
  canvas.height = totalHeight * scale
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    throw new Error('canvas unavailable')
  }
  ctx.scale(scale, scale)
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, WIDTH, totalHeight)

  // 顶部标题
  ctx.fillStyle = '#4d6bfe'
  ctx.font = `700 20px ${FONT_STACK}`
  ctx.fillText('DeepLook', PADDING, 48)
  ctx.fillStyle = '#1d2430'
  ctx.font = `600 17px ${FONT_STACK}`
  const titleLines = wrapText(ctx, title || '对话', WIDTH - PADDING * 2)
  ctx.fillText(titleLines[0] ?? '对话', PADDING, 76)

  let y = headerHeight
  for (const layout of layouts) {
    const isUser = layout.kind === 'user'
    const boxWidth = Math.min(
      bubbleMax,
      Math.max(...layout.lines.map((line) => measure.measureText(line).width), 80) + 28
    )
    const boxHeight = layout.height + 24
    const x = isUser ? WIDTH - PADDING - boxWidth : PADDING

    ctx.fillStyle = isUser ? '#eef2ff' : '#f6f7fb'
    const radius = 16
    ctx.beginPath()
    ctx.moveTo(x + radius, y)
    ctx.lineTo(x + boxWidth - radius, y)
    ctx.quadraticCurveTo(x + boxWidth, y, x + boxWidth, y + radius)
    ctx.lineTo(x + boxWidth, y + boxHeight - radius)
    ctx.quadraticCurveTo(x + boxWidth, y + boxHeight, x + boxWidth - radius, y + boxHeight)
    ctx.lineTo(x + radius, y + boxHeight)
    ctx.quadraticCurveTo(x, y + boxHeight, x, y + boxHeight - radius)
    ctx.lineTo(x, y + radius)
    ctx.quadraticCurveTo(x, y, x + radius, y)
    ctx.closePath()
    ctx.fill()

    ctx.fillStyle = '#1d2430'
    ctx.font = `${layout.fontSize}px ${FONT_STACK}`
    layout.lines.forEach((line, index) => {
      ctx.fillText(line, x + 14, y + 12 + layout.lineHeight * (index + 0.8))
    })
    y += boxHeight + GAP
  }

  // 底部水印
  ctx.fillStyle = '#8b98ad'
  ctx.font = `12px ${FONT_STACK}`
  ctx.fillText('由 DeepLook 导出', PADDING, totalHeight - 18)
  return canvas
}

/** 导出按钮：生成 PNG 后交给浏览器下载（原生壳会存进「下载」目录） */
export const ExportChatImage = ({ disabled }: { disabled: boolean }) => {
  const t = useTranslate()
  const [busy, setBusy] = useState(false)
  const session = useChatStore((state) =>
    state.activeId !== null && Object.hasOwn(state.sessionCache, state.activeId)
      ? state.sessionCache[state.activeId]
      : undefined
  )

  const onExport = async () => {
    if (!session) {
      return
    }
    setBusy(true)
    try {
      const blocks: Block[] = getVisibleMessages(session).flatMap((message): Block[] => {
        if (message.role === 'user') {
          return message.content ? [{ kind: 'user', text: message.content }] : []
        }
        const view = buildReplyView(message, false)
        const text = view.answer?.text?.trim()
        return text ? [{ kind: 'assistant', text }] : []
      })
      if (blocks.length === 0) {
        showToast({ key: 'exportImageEmpty', type: 'error' })
        return
      }
      const canvas = render(blocks, session.title)
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((value) => resolve(value), 'image/png')
      )
      if (!blob) {
        throw new Error('toBlob failed')
      }
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `${(session.title || 'deeplook-chat').replace(/[\\/:*?"<>|]/g, '_')}.png`
      link.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 10_000)
      showToast({ key: 'exportImageDone' })
    } catch {
      showToast({ key: 'exportImageFailed', type: 'error' })
    } finally {
      setBusy(false)
    }
  }

  return (
    <IconButton
      icon={<IconDownloadOutline16 />}
      tooltip={busy ? t('exportImageBusy') : t('exportImage')}
      disabled={disabled || busy || !session}
      onClick={() => void onExport()}
    />
  )
}
