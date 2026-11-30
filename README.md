# dsh-plugin-workbuddy-gateway

在 DSH 的设置页管理 WorkBuddy 账号、本地网关和模型路由。网关将 WorkBuddy 国际版或国内版的订阅接口转换为 OpenAI 兼容接口，供 DSH 使用。

中文 | [English](README.en.md)

**当前源码版本：0.4.1。** 新增可选的官方 CLI 任务入口；源码、候选验收和本机安装状态分别记录。安装使用经过审阅和验证的固定 Git 提交。此仓库提供源码安装，不要求安装插件市场。

需要只使用官方任务命令时，安装固定来源后在插件管理器中保持网关 bundle 停用，再把 Host 入口 `dsh-plugin-workbuddy-gateway/official` 加入本机 profile。把 `officialCliEnabled` 设为 `true`，并在本机填写 `officialCliEntry`（官方 CLI 的绝对脚本路径）；可按需设置 `officialCliNode` 或 `officialCliModel`。用官方 CLI 正常登录国内账号后从会话执行 `/codebuddy 任务内容`。此入口会注册任务、停止及重建绑定命令，使用原有官方任务历史，不启动 Python 网关、不安装其 HTTP 路由、不写 DSH 模型提供方设置。可执行路径、账号和绑定均留在本机。

## 功能

- 在「设置 → WorkBuddy」启动、停止、重启网关，查看端口、进程和日志。
- 从桌面端导入账号，或通过浏览器 OAuth 授权登录。
- 显示账号积分余额、最近确认的签到领取状态，支持刷新积分和国内版签到。
- 桌面账号导入时，国内版尝试签到，随后读取积分；国际版只读取积分。
- 启用、停用或移除账号；网关在同一区域内选择可用账号。
- 将网关模型写入 DSH 的 `llm-pi-ai` 提供方配置。

本插件不是 WorkBuddy / 腾讯官方集成，依赖订阅端内部接口和 DSH 内部扩展接口。接口变化可能导致功能失效，使用也可能触发服务条款限制或账号风控。

## 官方 CLI 任务入口（可选）

这个入口直接调用正常登录的国内 CodeBuddy CLI。WorkBuddy 与 CodeBuddy 的同账号积分共享，CLI 权益取决于当前账号套餐；以[官方定价](https://www.codebuddy.cn/docs/workbuddy/Pricing)和本机实际登录验收为准。它运行的是官方 Agent，不是原 `workbuddy` 模型提供方的替代接口，也不代表原网关的 `11128` 已修复。

先独立安装官方 `@tencent-ai/codebuddy-code`，运行 `codebuddy`，选择 Chinese Site 并使用自己的同一账号完成正常登录。不要向插件导入桌面端令牌，也不要把密码、API Key 或令牌写入以下配置。只在本机 profile 的插件配置中启用：

```yaml
officialCliEnabled: true
officialCliNode: /absolute/path/to/node
officialCliEntry: /absolute/path/to/codebuddy-code/bin/codebuddy
officialCliModel: ''
```

这些绝对路径逐机配置，不上传共享规则。`officialCliNode` 留空使用当前 Host 的 Node；`officialCliEntry` 必须指向独立官方安装的入口。`officialCliModel` 留空沿用当前 DSH 会话所选模型；显式填写会为这个官方 Agent 固定模型，不会切换 DSH 的模型选择。模型必须在该账号的官方目录中可用，插件不擅自回退到其它模型。

- 在会话输入框输入 `/`，从候选列表选择 `codebuddy`，填写任务后发送。同一 DSH 会话继续使用其绑定的官方 CLI 会话；其它会话独立绑定。
- 输入 `/codebuddy-stop` 请求正常取消该会话正在运行的官方任务。普通 DSH 停止按钮不保证会取消独立的命令任务。
- 空闲时输入 `/codebuddy-new` 解除本会话绑定。历史不删除，下一次任务建立新的官方 CLI 会话。

任务需要支持会话活动声明与活动守卫接口的当前 DSH 宿主。任务运行中或子进程退出未确认时，活动记录保持；维护守卫据此拒绝切换，不伪造模型回合。任务输入和结果作为 `command/run`、`command/done` 保存在本机 DSH 会话中，刷新后仍可查看；结果不会自动回注给当前 DSH 模型。官方 CLI 保存自己的会话历史，插件不将两份会话数据跨机同步。默认仅开放 `Read`、`Glob`、`Grep`，拒绝工具授权请求，不允许写文件或执行命令，也不提供全部 DSH 工具。工作区读取按用户提交的任务执行，权限限制不是文件系统沙箱。

接入使用官方 print/stream-json 协议：每轮从正常登录态启动、按固定会话 ID 继续，结束后等待 CLI 正常保存并退出；停止通过官方 interrupt 控制完成。不会通过终止进程来冒充正常结束。官方 CLI 的登录、账号权限和积分限制仍然适用。进程退出或任务结果不明时保留未完成记录，不自动重发；先核对原任务结果。这个入口默认关闭，缺少相关 Host 服务时不影响原网关或 DSH 核心运行。

## 环境要求

| 项目 | 要求 |
|---|---|
| DSH | 已安装并初始化 `web` profile，具备 Web 设置、凭据与 `llm-pi-ai` 服务；原始集成针对 `0.1.5-rc.2` 开发 |
| Node.js | 插件声明最低 `20.19`；实际还需满足所用 DSH 的 Node 版本要求 |
| Python | `3.9+`，标准库即可，无需 `pip install` |
| Git / pnpm | 用于从 GitHub 安装或连接本地源码 |
| WorkBuddy 账号 | 国际版或国内版账号，且有可用额度 |

| 能力 | Windows | macOS | Linux |
|---|---|---|---|
| 网关运行与进程管理 | 已在本机使用 | 已适配，未实机验证 | 已适配，未实机验证 |
| 桌面凭证扫描 | 已在本机使用 | 按应用数据目录查找，未实机验证 | 按 XDG 配置目录查找，未验证桌面端兼容性 |
| 浏览器授权 | 支持 | 已适配，未实机验证 | 已适配，未实机验证 |

Windows 自动尝试 `python`、`python3`；macOS / Linux 自动尝试 `python3`、`python`。也可以在设置页指定 `pythonPath`。

## 安装

以下示例使用已存在的 `web` profile。默认目录是 `~/.dsh/profiles/web`；设置了 `DSH_HOME` 时使用 `$DSH_HOME/profiles/web`，自定义 profile 则替换 `web`。修改前建议备份该目录中的 `package.json`、锁文件及 patch 文件。

### 方式一：直接安装固定版本

```sh
dsh plugin --profile web add "github:vb2250158/dsh-plugin-workbuddy-gateway#<main-commit>"
```

这个命令安装包依赖，**还需要启用插件**：编辑 profile 的 `package.json`，在现有 `dsh.profile.bundles` 数组末尾添加 `dsh-plugin-workbuddy-gateway`。保留原有字段和其他 bundle，下面仅展示相关部分：

```jsonc
{
  "dsh": {
    "profile": {
      "bundles": [
        "@deepseek-ai/dsh-base",
        "@deepseek-ai/dsh-web-app",
        "dsh-plugin-workbuddy-gateway"
      ]
    }
  }
}
```

停止并重新启动 DSH，再刷新浏览器。bundle 在 DSH 启动时加载，仅点击网关的「重启」不足以加载新的宿主插件代码。

### 方式二：手动克隆并连接本地目录

适合希望保留源码、手动更新或调试的用户。将源码放在长期保留的目录，后续不要删除或移动它。

```sh
git clone --branch v0.3.0 https://github.com/Acoder416/dsh-plugin-workbuddy-gateway.git
cd dsh-plugin-workbuddy-gateway
npm run preflight
```

Windows PowerShell：

```powershell
$dshPluginDir = (Get-Location).Path
$dshProfileDir = if ($env:DSH_HOME) {
  Join-Path $env:DSH_HOME 'profiles/web'
} else {
  Join-Path $env:USERPROFILE '.dsh/profiles/web'
}
pnpm --dir $dshProfileDir add "link:$dshPluginDir"
```

macOS / Linux：

```sh
dsh_plugin_dir="$PWD"
dsh_profile_dir="${DSH_HOME:-$HOME/.dsh}/profiles/web"
pnpm --dir "$dsh_profile_dir" add "link:$dsh_plugin_dir"
```

然后按方式一编辑 `dsh.profile.bundles`，重启 DSH 并刷新页面。插件以 JavaScript 和 Python 源文件交付，无需编译。

### 可选：使用 profile patch 挂载

安装依赖后，也可以在 profile 的 `cordis.patch.yml` 中添加：

```yaml
- insert:
    - id: workbuddy-gateway
      name: dsh-plugin-workbuddy-gateway
```

**bundle 和显式 patch 只能选一种。** 使用 patch 时不要把本插件加入 `dsh.profile.bundles`，否则会出现 `duplicate loader entry id: workbuddy-gateway`。首次配置后重启 DSH。

## 第一次使用

1. 打开「设置 → WorkBuddy」，确认网关已启动。默认监听 `127.0.0.1:18088`。
2. 选择国际版或国内版区域；两个区域的账号和模型分别管理。
3. 点击「扫描桌面端账号」并导入，或选择「浏览器授权登录」并完成授权。
4. 检查账号是否启用、是否有积分。导入后的同步需要上游接口可用；失败时可手动刷新积分或重试签到。
5. 点击「写入模型路由」（开启自动维护时会自动尝试写入），刷新页面后在 DSH 模型选择器中选择模型。

网关启动和重启时会在监听前应用所选区域，区域确认成功后才显示「运行中」；确认失败会停止网关并显示错误。区域状态保存在账号目录的 `active_realm.json` 中；未指定区域时读取该记录。

### 积分与签到

开启「随 dsh 启动」后，网关启动约 10 秒会自动为已启用的国内版账号签到，无需打开设置页。签到成功后刷新积分，并保存当天记录；同一天重新打开 DSH 会跳过已签到账号。日期按电脑本地时间计算，国际版和停用账号不参与。失败不会标记为已签到，下次启动或既有定时巡检会重试，也可手动签到；网络和登录凭证需要有效。网关持续运行时还会按既有排程巡检。

「刷新积分」查询余额；上游下发的精确值保留到小数点后两位，已失效的资源包不计入可用余额。「签到」调用国内版每日领取接口。上游返回 `code: 10001`（包括 HTTP 错误响应）时，表示当天已经领取，插件也会保存该结果。

刷新积分需要实时请求上游，每个账号一次，连接不稳定时会先重试再返回结果。因此「刷新全部积分」在账号较多或网络较差时（例如经由代理访问国际版）可能要等待较久，也可能失败；只关心一个账号时，用账号卡片上的「刷新积分」。

账号卡片显示的是最近保存的领取状态和确认时间；国内版会按本地日期判断，昨天或更早的记录在今天自动显示为「未签到」，不会跨天沿用。页面读取本地状态不会额外请求上游；需要立即确认时点击签到。国际版不提供此签到功能。

「领取积分」会调用内置网关的成长任务流程，与每日签到是不同操作。它依赖上游活动接口，耗时和可用性可能变化；失败时查看操作提示，不保证获得积分。

### 自动成长打卡

在账号区开启「自动成长打卡（国内个人账号）」后，网关在启动巡检和后续后台检查中查询官方当天活跃记录；尚未活跃时上报一次聊天活跃事件，再查询官方是否计入。只有官方返回当天 `is_active: true` 才显示「今日已确认」。它与每日积分签到分别记录，不调用模型，也不自动兑换奖励、使用补签卡或抽奖。默认关闭，只处理已启用、已登录的国内个人账号。

日期按北京时间计算。每个账号每天最多上报一次，发送前保存记录；即使请求超时或重启，也只继续核验，不重复上报。默认最多检查三轮，未确认时每隔五分钟重新检查；全部失败后显示原因并停止当天自动检查。关闭开关或停止网关会阻止后续请求，已经发送的请求不能撤回。官方接口变化、网络或凭证问题可能使打卡无法确认。当天已在官方客户端完成活跃的账号直接确认并跳过上报。

设置保存在 `workbuddy-gateway` 命名空间：`autoGrowthCheckin` 是独立开关；`growthCheckinRetrySeconds` 默认 `300`，范围 `30–3600`；`growthCheckinMaxChecks` 默认 `3`，范围 `1–10`。设置页切换开关立即更新运行中的内置网关；直接修改配置文件在重启后应用。新功能需要更新插件并重启 DSH；自定义 `gatewayDir` 也必须提供相应调度接口。

插件兼容新版 DSH 的 profile Config 表单和旧版设置分区。新版通过导出的 volatile `Config` 和 `settings.configure()` 注册页面，按实际插件 entry id 更新配置，并将设置写入当前 profile 的 `cordis.patch.yml`；只有提供 `installSection()` 的旧宿主才使用该接口。配置监听跟随插件实例，在设置服务替换时不会重复注册。

在源码目录运行 `node scripts/verify-profile-settings.mjs <已构建的dsh-CLI.js或桌面版dsh.cmd路径>` 可验证真实宿主的加载、HTTP 配置读写、外部修改、模型路由和重启恢复。测试使用临时 profile、临时 HTTP 端口和空凭据，不启动网关、不读取真实账号，也不调用模型。

### 桌面端凭证目录

扫描只识别目录中的 `workbuddy-desktop-ai.info`（国际版）和 `workbuddy-desktop.info`（国内版）。

新版桌面端可能将昵称和登录令牌保存为 `$wbEncrypted` 加密对象。插件会用文件名代替不可读的昵称；登录令牌加密时显示提示并禁用导入。请选择对应区域，点击插件内的「浏览器授权登录」添加账号。插件不解密或修改桌面端文件，也不会读取带时间戳的备份或 `.logged-out` 文件。未找到凭证时会显示提示；明文凭证仍可直接导入。

| 平台 | 默认目录 |
|---|---|
| Windows | `%LOCALAPPDATA%/CodeBuddyExtension/Data/Public/auth` |
| macOS | `~/Library/Application Support/CodeBuddyExtension/Data/Public/auth` |
| Linux | `${XDG_CONFIG_HOME:-~/.config}/CodeBuddyExtension/Data/Public/auth` |

macOS / Linux 的默认目录尚未通过真实桌面端安装验证。如果扫描不到，先确认桌面端已登录及文件实际位置，再指定目录。macOS / Linux 示例：

```sh
export WORKBUDDY_DESKTOP_AUTH_DIR="/absolute/path/to/auth"
dsh --profile web
```

Windows PowerShell 示例：

```powershell
$env:WORKBUDDY_DESKTOP_AUTH_DIR = 'D:\path\to\auth'
dsh --profile web
```

此变量必须由启动 DSH 的进程传给网关；修改后需重启 DSH。也可以直接使用浏览器授权。

### 多账号行为

区域切换同时更新账号列表与模型清单；开启自动维护模型路由时，也更新 DSH 的模型选项。页面分别显示已选区域、网关当前区域和模型清单所属区域。关闭自动维护时，需要手动点击「写入模型路由」。网关未确认切换成功时不会保存新区域。

没有会话绑定时，网关轮询同一区域的可用账号；同一会话优先复用已绑定账号。`429` 或上游业务码 `6004` 会记录该账号、该模型的限流恢复时间，并尝试同区其他可用账号；该账号的其他模型不受这条记录影响。到期只表示可以再次尝试，不保证上游一定接受请求；账号有积分也不代表该模型未触发频率限制。

恢复时间优先读取上游消息中带 UTC 偏移的日期时间，其次使用 `Retry-After`；两者都不可用时，默认等待 300 秒。可在启动 DSH 前设置环境变量 `WB_RATE_LIMIT_FALLBACK_SECONDS` 为正数秒数，修改后重启 DSH。独立运行网关时也可使用 `--rate-limit-fallback-seconds`。限流记录保存在账号文件中，重启、重新导入或切换启用状态不会清除尚未到期的记录。账号卡片显示受限模型和预计恢复时间；账号可用数量不代表每个模型都可用。

同区所有候选账号都被该模型的限流记录阻止时，后续请求直接返回 `429`，错误信息包含最早的 `resetAt`（Unix 秒），到期前不再请求上游。多个账号均返回 `429` 不能据此判断为共享 IP 限流；各账号的恢复时间分别保存。

上游业务码 `11140` 结合官方客户端同样报错时，应解释为账号被上游风控或限制，不能归因于提示词。网关会标记该账号暂时不可用、尝试同区其他账号，并返回上游的 Trace ID 和原始说明；DSH 不再将它显示成 API 密钥无效。该限制需要联系 WorkBuddy 官方处理，修改提示词、重试或切换本地模型无法解除。其他 `401`、`403` 保留鉴权冷却并尝试同区其他账号；`502`、`503`、`504`、SSL 断连和连接超时会尝试其他账号，但不使账号进入冷却。一次请求中每个候选账号最多尝试一次；全部失败时仍返回错误。流式响应开始后不会重放请求，账号不会跨区域使用。

上游业务码 `11128` 表示本次请求未通过渠道校验。网关保留 HTTP 状态，返回 `type: channel_rejected`、`upstream_code: 11128` 和 `retryable: false`，不自动重试、换账号或使账号进入冷却。用户错误信息不再嵌入整段上游 JSON；格式有效的请求标识仍保留。此处理不能解除上游限制；请使用 WorkBuddy 批准的接入方式或联系官方支持，不要反复提交同一请求。

可用账号数排除停用、冷却、缺少令牌及已过期且无法刷新的账号；历史错误本身不会阻止冷却结束后的重试。可刷新凭证只表示允许尝试刷新，不保证刷新或模型请求成功。积分余额、模型限流和账号可用状态分别显示。

WorkBuddy 桌面端不必常驻。网关独立保存导入后的凭证；退出桌面端不保证这些凭证立即失效。

## 数据与安全

| 内容 | 保存位置 |
|---|---|
| 账号访问令牌、刷新令牌、积分、签到及模型限流记录 | `$DSH_HOME/workbuddy/accounts/` |
| 用量记录 | `$DSH_HOME/workbuddy/usage/` |
| 网关接口密钥 | DSH 凭据库中的 `WORKBUDDY_API_KEY` |
| 插件设置与模型路由 | DSH 用户设置 |

未设置 `DSH_HOME` 时默认使用 `~/.dsh`。账号文件包含敏感令牌，不要上传到 GitHub、共享网盘或反馈截图中。保持本地监听和接口鉴权；停用或移除账号可以阻止当前网关继续选择它，但不能代替在服务端撤销授权。

## 升级与回退

升级前停止 DSH，并备份 profile 配置和 `$DSH_HOME/workbuddy/`。备份包含凭证，应保存在仅自己可访问的位置。

直接安装方式：

```sh
# 安装当前版本
dsh plugin --profile web add "github:vb2250158/dsh-plugin-workbuddy-gateway#<main-commit>"

# 回退（仅适用于仍提供旧设置接口的 DSH）
dsh plugin --profile web add "github:Acoder416/dsh-plugin-workbuddy-gateway#v0.2.6"
```

本地 `link:` 方式，在插件源码目录执行：

```sh
git status --short
git fetch origin --tags
git switch --detach v0.3.0
# 旧宿主回退时改为：git switch --detach v0.2.6
```

如果存在本地修改，先自行保存，避免覆盖。切换版本后重启 DSH 并刷新页面。`link:` 安装的版本由本地目录决定，重新安装其他目录中的副本不会更新正在使用的插件。

DSH `0.2.1-rc.2` 不支持 `v0.2.6` 使用的旧设置接口，请保留 `v0.3.0`。回退代码不会撤销积分领取、还原账号操作或自动恢复模型路由。需要恢复配置时使用自己的备份。版本变化见 [CHANGELOG.md](CHANGELOG.md)。

## 排障

| 现象 | 检查方式 |
|---|---|
| 设置页没有 WorkBuddy | 确认依赖已安装、bundle 或 patch 已启用，并重启整个 DSH |
| 修改后界面没有变化 | 检查 profile 依赖实际指向的目录；重启 DSH 并刷新浏览器 |
| 找不到 Python | 安装 Python 3.9+，检查 PATH 或设置 `pythonPath` |
| 端口被占用 | 网关默认是 `18088`；DSH Web 端口通常是另一个端口。先确认监听进程再停止它，或修改网关端口 |
| 桌面账号扫描为空 | 检查平台目录、两个 `.info` 文件，或设置 `WORKBUDDY_DESKTOP_AUTH_DIR` |
| 签到状态未更新 | 确认是国内版，重新签到并检查操作错误；历史记录不代表今天的状态 |
| 模型列表为空 | 确认网关运行、区域正确、账号可用，写入模型路由后刷新页面 |
| 返回 429 / 6004 | 查看账号卡片的模型恢复时间；等待到期或手动选择其他模型。刷新积分不会清除模型限流 |
| 上游 APISIX 返回 502/504 | 本版在连接阶段尝试同区其他账号；如果上游服务整体故障，需等待恢复或更换模型。切换无法保证消除错误 |
| 日志出现红色 | 本版将 HTTP `2xx/3xx` 访问日志归为普通日志；其余 stderr 仍可能标红，应结合状态码和文字判断 |

## 卸载

1. 在设置页移除模型路由并停止网关，然后停止 DSH。
2. 从 `dsh.profile.bundles` 移除插件名，或删除显式 patch 中的 `workbuddy-gateway` 条目。
3. 执行 `dsh plugin --profile web remove dsh-plugin-workbuddy-gateway`。
4. 重启 DSH。若不再保留账号，可自行删除 `$DSH_HOME/workbuddy/`，并清理凭据库里的 `WORKBUDDY_API_KEY`。

## 开发与验证

```sh
npm test
npm run test:python
npm run preflight
node scripts/check-package.mjs
```

`test:python` 使用 `python` 命令；只有 `python3` 的环境可执行 `python3 -m unittest discover -s tests -p 'test_*.py'`。回归测试使用模拟接口，不消耗真实账号额度，也不能替代 macOS 实机验证。贡献约定见 [CONTRIBUTING.md](CONTRIBUTING.md)。

## 来源与许可证

插件使用 [MIT 许可证](LICENSE)。内置网关来自 [ardeyouxipianyi/workbuddy2api-intl](https://github.com/ardeyouxipianyi/workbuddy2api-intl)，亦为 MIT；本版包含凭证目录、导入积分同步和签到结果处理方面的本地修改，详见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
