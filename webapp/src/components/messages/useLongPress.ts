import { useCallback, useEffect, useRef } from 'react'

/** 长按（移动端）/ 右键（桌面端）触发：返回按下与解除绑定，元素上直接展开 props */
export const useLongPress = (onTrigger: () => void, delay = 500) => {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const startPoint = useRef<{ x: number; y: number } | null>(null)
  const triggered = useRef(false)
  const callbackRef = useRef(onTrigger)
  callbackRef.current = onTrigger

  const clear = useCallback(() => {
    if (timer.current) {
      clearTimeout(timer.current)
      timer.current = null
    }
    startPoint.current = null
  }, [])

  useEffect(() => clear, [clear])

  return {
    onPointerDown: (event: React.PointerEvent) => {
      if (event.pointerType === 'mouse' && event.button !== 0) {
        return
      }
      triggered.current = false
      startPoint.current = { x: event.clientX, y: event.clientY }
      clear()
      timer.current = setTimeout(() => {
        triggered.current = true
        callbackRef.current()
      }, delay)
    },
    onPointerMove: (event: React.PointerEvent) => {
      const start = startPoint.current
      if (!start) {
        return
      }
      // 手指移动超过 10px 视为滚动/滑动，取消长按
      if (Math.abs(event.clientX - start.x) > 10 || Math.abs(event.clientY - start.y) > 10) {
        clear()
      }
    },
    onPointerUp: clear,
    onPointerCancel: clear,
    onPointerLeave: clear,
    onContextMenu: (event: React.MouseEvent) => {
      // 桌面端右键：直接打开，阻止系统菜单
      event.preventDefault()
      callbackRef.current()
    },
    /** 长按已触发时，随后的点击要吞掉，避免同时触发消息内按钮 */
    consumeClick: () => {
      if (triggered.current) {
        triggered.current = false
        return true
      }
      return false
    },
  }
}
