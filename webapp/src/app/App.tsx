import { loadAccount } from '../services/account.js'
import { useEffect } from 'react'
import { useTranslate } from '../i18n/index.js'
import { markMounted, noteReady } from '../services/bootDiag.js'
import { useSettings } from '../services/settings.js'
import { useIsMobile, useMobileViewport, usePreventPageScroll, useSwipeSider } from './viewport.js'
import {
  bindChatPersistence,
  initChat,
  retrySaveSessions,
  selectSession,
  useChatStore,
} from '../services/chat/store.js'
import { SearchPanel } from '../components/search/SearchPanel.js'
import { GlobalSearch } from '../components/globalSearch/GlobalSearch.js'
import { VoiceCall } from '../components/voiceCall/VoiceCall.js'
import { closeVoiceCall, useVoiceCall } from '../components/voiceCall/voiceCallState.js'
import { clearSearchTarget, closeGlobalSearch, useGlobalSearch } from '../components/globalSearch/globalSearchState.js'
import { closeSearchPanel } from '../components/search/searchPanelState.js'
import { SessionView } from '../components/session/SessionView.js'
import { MobileHeader } from '../components/session/MobileHeader.js'
import { Welcome } from '../components/session/Welcome.js'
import { closeSettings, ensureApiKey, handleSettingsBack, useSettingsDialog } from '../components/settings/settingsDialogState.js'
import { SettingsDialog } from '../components/settings/SettingsDialog.js'
import { Toast } from '../components/base/Toast.js'
import { FirstRunNotice } from '../components/privacy/FirstRunNotice.js'
import { UpdatePrompt } from '../components/update/UpdatePrompt.js'
import { checkUpdateOnLaunch } from '../services/updatePrompt.js'
import { AutoReadAloud } from '../components/messages/AutoReadAloud.js'
import { showToast } from '../components/base/toastState.js'
import { onUploadNotice } from '../services/attachments.js'
import { Button } from '../components/base/Button.js'
import { stopReadAloud } from '../services/speech/readAloud.js'
import { CollapsedSider } from '../components/sider/CollapsedSider.js'
import { closeMobileSider, useMobileSider } from '../components/sider/mobileSiderState.js'
import { MobileSider, Sider } from '../components/sider/Sider.js'
import styles from './App.module.css'

export const App = () => {
  useEffect(() => {
    loadAccount()
  }, [])
  const t = useTranslate()
  const isMobile = useIsMobile()
  const locale = useSettings((state) => state.locale)
  const chatBackground = useSettings((state) => state.chatBackground)
  const chatBackgroundScrim = useSettings((state) => state.chatBackgroundScrim)
  const chatBackgroundScale = useSettings((state) => state.chatBackgroundScale)
  const chatBackgroundOffsetX = useSettings((state) => state.chatBackgroundOffsetX)
  const chatBackgroundOffsetY = useSettings((state) => state.chatBackgroundOffsetY)
  const fontScale = useSettings((state) => state.fontScale)
  const lineScale = useSettings((state) => state.lineScale)
  // 移动端侧边栏以独立抽屉管理开合状态
  const siderCollapsed = useSettings((state) => state.siderCollapsed) && !isMobile
  const ready = useChatStore((state) => state.ready)
  const initError = useChatStore((state) => state.initError)
  const saveError = useChatStore((state) => Object.values(state.sessionSaveErrors).some(Boolean))
  const importingHistory = useChatStore((state) => state.importingHistory)
  const session = useChatStore((state) =>
    state.activeId !== null && Object.hasOwn(state.sessionCache, state.activeId)
      ? state.sessionCache[state.activeId]
      : undefined
  )
  const sessionLoadError = useChatStore((state) =>
    state.activeId === null ? false : state.sessionLoadErrors[state.activeId] === true
  )
  const frameRef = useMobileViewport(isMobile)
  const streaming = useChatStore((state) =>
    state.activeId === null ? false : Object.hasOwn(state.streaming, state.activeId)
  )
  const activeId = useChatStore((state) => state.activeId)
  const searchTarget = useGlobalSearch((state) => state.target)

  usePreventPageScroll(isMobile)
  useSwipeSider(isMobile)

  useEffect(() => {
    document.documentElement.lang = locale
  }, [locale])

  // 聊天背景：遮罩透明度写进 CSS 变量；有背景时让聊天区表面透明，露出背景层
  useEffect(() => {
    const root = document.documentElement
    root.style.setProperty('--chat-bg-scrim-alpha', String(chatBackgroundScrim / 100))
    if (chatBackground) {
      root.style.setProperty('--chat-surface', 'transparent')
    } else {
      root.style.removeProperty('--chat-surface')
    }
  }, [chatBackground, chatBackgroundScrim])

  // 阅读排版：字号与行距缩放写进 CSS 变量，只影响消息正文
  useEffect(() => {
    // 必须写在 body 上：body 规则里也声明了这两个变量的默认值，
    // 写在 html 上会被 body 自身的声明覆盖，子元素拿到的还是默认值。
    const target = document.body
    target.style.setProperty('--ds-reading-font-scale', String(fontScale))
    target.style.setProperty('--ds-reading-line-scale', String(lineScale))
  }, [fontScale, lineScale])

  // 文件数、存储空间达到上限时，附件上只显示「上传失败」，原因用 toast 说明
  useEffect(() => onUploadNotice(showToast), [])
  useEffect(bindChatPersistence, [])

  // 搜索结果面板只属于当前会话
  useEffect(closeSearchPanel, [activeId])
  // 切换会话时停止朗读
  useEffect(stopReadAloud, [activeId])
  // 移动端选中会话、切换布局后收起抽屉
  useEffect(closeMobileSider, [activeId, isMobile])

  useEffect(() => {
    markMounted()
    noteReady(ready)
  }, [ready])

  // 启动后自动检查更新：延迟一点，避免和首屏渲染抢资源
  useEffect(() => {
    const timer = window.setTimeout(() => void checkUpdateOnLaunch(), 1500)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    void initChat()
    // 首次打开先在设置里输入 API Key
    ensureApiKey()
  }, [])

  // 供原生返回键调用：设置页 / 移动端抽屉优先关闭，返回 true 表示已消费这次返回
  useEffect(() => {
    const handler = () => {
      if (useVoiceCall.getState().open) {
        closeVoiceCall()
        return true
      }
      if (useGlobalSearch.getState().open) {
        closeGlobalSearch()
        return true
      }
      if (useSettingsDialog.getState().open) {
        if (handleSettingsBack()) {
          return true
        }
        closeSettings()
        return true
      }
      if (useMobileSider.getState().open) {
        closeMobileSider()
        return true
      }
      return false
    }
    const target = window as Window & { __deeplookBack?: () => boolean }
    target.__deeplookBack = handler
    return () => {
      delete target.__deeplookBack
    }
  }, [])

  return (
    <>
      <div ref={frameRef} className={styles.frame}>
        <div
          className={styles.chatBackground}
          style={
            chatBackground
              ? {
                  backgroundImage: `linear-gradient(rgba(var(--chat-bg-scrim-rgb), var(--chat-bg-scrim-alpha, 0.72)), rgba(var(--chat-bg-scrim-rgb), var(--chat-bg-scrim-alpha, 0.72))), url("${chatBackground}")`,
                  transform: `translate(${chatBackgroundOffsetX}%, ${chatBackgroundOffsetY}%) scale(${chatBackgroundScale / 100})`,
                }
              : { display: 'none' }
          }
        />
        {isMobile ? <MobileSider /> : siderCollapsed ? null : <Sider />}
        <main className={styles.main}>
          {saveError ? (
            <div className={styles.saveError} role="alert">
              <span>{t('sessionSaveFailed')}</span>
              <Button
                variant="outlined"
                size="s"
                disabled={importingHistory}
                onClick={retrySaveSessions}
              >
                {t('retry')}
              </Button>
            </div>
          ) : null}
          <div className={styles.content}>
            {siderCollapsed ? <CollapsedSider /> : null}
            {!ready || (activeId !== null && !session) ? (
              <div className={styles.loadingView}>
                {isMobile ? <MobileHeader /> : null}
                <div className={styles.loadingState} role="status" aria-live="polite">
                  <span>
                    {(!ready ? initError : sessionLoadError)
                      ? t(!ready ? 'sessionListLoadFailed' : 'sessionLoadFailed')
                      : t('sessionLoading')}
                  </span>
                  {(!ready ? initError : sessionLoadError) ? (
                    <Button
                      variant="outlined"
                      size="m"
                      onClick={() => {
                        if (!ready) {
                          void initChat()
                        } else if (activeId !== null) {
                          selectSession(activeId)
                        }
                      }}
                    >
                      {t('retry')}
                    </Button>
                  ) : null}
                </div>
              </div>
            ) : session ? (
              <SessionView
                session={session}
                streaming={streaming}
                siderCollapsed={siderCollapsed}
                targetMessageId={searchTarget?.sessionId === session.id ? searchTarget.messageId ?? undefined : undefined}
                onTargetReached={clearSearchTarget}
              />
            ) : (
              <Welcome />
            )}
          </div>
        </main>
        <SearchPanel />
      </div>
      <VoiceCall />
      <GlobalSearch />
      <SettingsDialog />
      <AutoReadAloud />
      <UpdatePrompt />
      <FirstRunNotice />
      <Toast />
    </>
  )
}




