<p align="center">
  <img src="docs/icon.png" width="128" height="128" alt="DeepLook" />
</p>

<h1 align="center">DeepLook</h1>

<p align="center">基于 DeepSeek 官方接口的安卓聊天客户端：WebView 套壳 + React/TypeScript 网页层 + 原生能力补齐</p>

<p align="center">
  <a href="https://github.com/HuaGyuu/deeplook/releases"><img src="https://img.shields.io/github/v/release/HuaGyuu/deeplook?include_prereleases&sort=semver" alt="Release" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/HuaGyuu/deeplook" alt="License" /></a>
  <img src="https://img.shields.io/badge/Android-8.0%2B-3ddc84" alt="Android" />
  <img src="https://img.shields.io/badge/React-18-61dafb" alt="React" />
</p>

界面参考 DeepSeek 官方 chat-demo，并针对手机做了一整套适配与定制：

- 固定使用 DeepSeek 官方接口与 `deepseek-flash` 模型：**支持 DeepSeek 账号授权登录**（应用内官方授权页，登录即用），也可手动填 API Key；
- **首次启动隐私说明**：明确告知数据只存本机、不收集不上报、凭据安全、请求直达官方、开源可查；
- **账号管理**：登录后显示昵称 / 头像 / 账号余额，聊天与余额都走账号身份，无需再建 API Key；
- **语音输入**：输入框「按住说话」，松手转文字直接发出，上滑取消；
- **语音通话**：顶栏电话按钮进入通话页，按住说话 → 转写发送 → 回复按句朗读，按住时暂停朗读；
- **附件**：加号展开拍照 / 相册 / 文件，拍照直连系统相机；
- **多套 AI 人设**：名称 + 内容 + 可选相册封面；每个 AI 人设下可配置多个「用户人设」并指定默认项，新建对话时先选 AI 人设、再选对应的用户人设（默认预选），两者一起注入系统提示；
- 上下文压缩：顶栏按钮 + 80%/90%/100% 提示，用摘要开启新对话；
- 全局搜索：按关键词搜索所有对话标题与内容，多命中跳转高亮；
- 会话置顶、多选批量删除 / 批量置顶；
- 聊天背景：手机比例裁剪、单指拖动、双指缩放、发白程度调节；
- 余额卡片：侧边栏显示账户余额，一键前往充值；
- 每条回复显示本轮 token 用量（输入/输出），可展开查看缓存命中明细；**用量统计页**按天 / 按会话汇总 token 并估算花费；
- **阅读排版**：外观设置里可调正文字号与行距，只影响聊天正文；
- **长按消息菜单**：长按任意消息（桌面端右键）复制 / 引用到输入框 / 编辑重发 / 朗读 / 重新生成；
- **自动朗读**：可开启新回复生成完成后自动朗读，并可调朗读语速；
- **导出长图**：一键把当前对话导出成纵向长图分享；
- 数据管理：导入导出历史对话，支持**粘贴下载链接自动下载并导入**（显示下载 / 导入进度，完成后清理临时文件）；
- 应用内检查更新：关于页请求 GitHub 最新 Release，直接下载安装 APK；
- 深色模式、跟随系统主题、中英文切换、历史对话导入导出、朗读回复。

> 本项目只做客户端，不代理也不存储你的聊天内容；账号令牌 / API Key 与全部数据只保存在本机。
>
> DeepLook 是**第三方客户端，并非 DeepSeek 官方产品**。

## 截图

| 聊天 | 侧边栏 | 设置 |
| --- | --- | --- |
| ![聊天](docs/screenshots/chat.png) | ![侧边栏](docs/screenshots/sider.png) | ![设置](docs/screenshots/settings.png) |

| 人设 | 个性化 | 关于 |
| --- | --- | --- |
| ![人设](docs/screenshots/persona.png) | ![个性化](docs/screenshots/personalization.png) | ![关于](docs/screenshots/about.png) |

## 下载安装

前往 [Releases](https://github.com/HuaGyuu/deeplook/releases) 下载最新的 `deeplook-x.y.z.apk`，
传到手机安装（需允许安装未知来源应用）。首次打开会显示隐私与安全说明，点「我已知晓」后：

- 推荐到「设置 → 账号管理 → 登录 DeepSeek 账号」，在应用内官方授权页完成登录，之后直接用账号身份聊天；
- 也可以到「设置 → 数据管理」手动填入 DeepSeek API Key。

- 包名：`com.huagyuu.deeplook`
- 最低系统：Android 8.0（API 26），目标 Android 16（API 36）
- Release APK 使用项目内 debug 签名，便于直接安装体验；上架应用商店请替换为正式签名。
- 每个 Release 另附 `deeplook-x.y.z-diag.apk` 调试包，启动时会显示加载进度与诊断信息，仅用于排查问题。

## 功能

- **聊天**：多会话、流式回复、深度思考、联网搜索、Markdown / 代码高亮 / KaTeX / Mermaid、消息分支与重新生成。
- **会话**：重命名、删除、置顶；侧边栏多选批量删除 / 批量置顶。
- **输入框**：自适应高度、加号附件面板（拍照 / 相册 / 文件）、按住说话、语音 / 发送按钮随内容切换。
- **语音**：录音转写、按住说话上滑取消、语音通话（按住说话 + 按句朗读）、朗读回复、自动朗读新回复、朗读语速调节。
- **人设**：AI 人设 + 用户人设写进 system prompt，新对话自动生效。
- **个性化**：聊天背景图（手机比例取景框裁剪、单指拖动、双指缩放、发白程度滑杆）。
- **设置**：独立页面，分组二级菜单；账号管理（DeepSeek 账号登录 / 昵称头像 / 退出登录）、数据管理、用量统计、人设、个性化、外观（主题 + 字号 + 行距）、语言、位置、朗读音色（音色 + 语速 + 自动朗读）、关于。
- **手势**：聊天页右滑打开侧边栏（跟手 + 甩动判定），抽屉左滑关闭；Android 返回键优先关闭设置 / 抽屉，最后退到后台。
- **原生壳**：WebViewAssetLoader 安全加载、文件 / 相册 / 相机、导出 ZIP 下载、麦克风权限、键盘避让、外链跳转、应用内更新安装、应用内账号授权。
- **原生语音**：回复朗读与语音通话走原生 AudioTrack（媒体音量、设备采样率），低延迟且不受铃声静音影响。
- **长图导出**：Canvas 逐条绘制消息（不依赖 html2canvas），中文与 Markdown 纯文本稳定输出。

## 技术栈

- Android：Java、`androidx.appcompat`、`androidx.webkit`、`WebViewAssetLoader`、FileProvider
- 网页层：React 18、TypeScript、zustand、Rspack、CSS Modules
- 网页层基于 [deepseek-ai/deepseek-chat-demo](https://github.com/deepseek-ai/deepseek-chat-demo)（MIT）

## 构建

环境：JDK 21、Android SDK（platform `android-36`、build-tools `36.0.0`）、Node.js 20+、pnpm。

```powershell
# 1) 构建 APK（网页层已预构建在 app/src/main/assets/web）
powershell -ExecutionPolicy Bypass -File scripts/build-apk.ps1

# 2) 如果修改了网页层，重新打包静态站后再出 APK
powershell -ExecutionPolicy Bypass -File scripts/build-web.ps1
powershell -ExecutionPolicy Bypass -File scripts/build-apk.ps1

# 或者用 Android Studio 打开本仓库直接 Run
```

产物：`app/build/outputs/apk/debug/app-debug.apk`，脚本会同时复制到 `dist/`。

网页层校验：

```sh
cd webapp
pnpm install
pnpm typecheck
pnpm test:adapters
```

## 目录结构

```
deeplook/
├── app/                      Android 应用模块（Java）
│   └── src/main/
│       ├── java/com/huagyuu/deeplook/
│       │   ├── MainActivity.java    WebView 容器：文件/相册/相机、下载、权限、键盘避让、返回键、应用内更新
│       │   ├── AndroidBridge.java   导出 ZIP / 录音权限 / 更新下载的原生桥
│       │   └── ChatApplication.java
│       ├── assets/web/              预构建的静态站
│       └── res/                     主题、颜色、图标、备份与网络安全配置
├── webapp/                   网页层源码（React + TypeScript）
│   └── src/
│       ├── app/                     App 外壳、主题、显隐与手势（viewport.ts）
│       ├── components/
│       │   ├── chatInput/           输入框、按住说话、附件面板、频谱
│       │   ├── voiceCall/           语音通话浮层
│       │   ├── session/             会话视图、顶栏、压缩
│       │   ├── sider/               侧边栏、抽屉、余额卡片
│       │   ├── privacy/             首次启动隐私与安全说明
│       │   └── settings/            设置页、账号管理、人设、个性化、关于、更新检查
│       └── services/                设置、会话存储（IndexedDB）、API、语音、更新
├── scripts/                  build-web.ps1 / build-apk.ps1 / publish-release.cjs
├── gradle/, gradlew, gradlew.bat    Gradle Wrapper（8.14.3）
├── keystore/debug.keystore   项目内 debug 签名
├── docs/                     图标与截图
└── LICENSE                   MIT
```

## 隐私与安全

- **数据只存本机**：会话在 IndexedDB、设置项在 localStorage、附件在本机；不上传到任何第三方服务器。
- **不收集、不上报**：没有账号系统、没有统计埋点、没有广告 SDK。
- **凭据安全**：账号令牌 / API Key 只保存在 App 私有存储；账号登录使用 DeepSeek 官方授权页，App 不保存账号密码。
- **请求直达官方**：聊天请求直接发往 `api.deepseek.com`，不经过任何中转服务器。
- **开源可查**：完整源码公开在本仓库，可自行审查。
- 首次启动会展示以上说明（只显示一次）；详见 [CHANGELOG.md](CHANGELOG.md)。

## 说明

- 账号登录：走 DeepSeek Harness 开源的账号授权协议（PKCE），在应用内 WebView 打开官方授权页并拦截回环回调换取令牌；令牌无刷新机制，失效后重新登录即可。
- 网络：`settings.gradle` 优先使用阿里云 Maven 镜像、Gradle Wrapper 使用腾讯云镜像；海外环境可改回官方源（文件内有注释）。
- 数据：账号令牌 / API Key、人设、聊天背景与全部会话只存在本机；账号令牌在 Android 应用私有存储，网页数据在 IndexedDB / localStorage。
- 兼容性：网页层不使用 `dvh` 等较新的 CSS 单位，保证系统 WebView 较老的机型也能正常布局。
- 更新记录见 [CHANGELOG.md](CHANGELOG.md)。

## License

[MIT](LICENSE) © 2026 HuaGyuu

网页层来自 deepseek-ai/deepseek-chat-demo（MIT），其许可证见 `webapp/LICENSE` 与 `app/src/main/assets/web/LICENSE`，第三方说明见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
