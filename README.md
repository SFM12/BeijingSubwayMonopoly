# BJ2 大富翁（网页端 / 单机 + 联机）

北京地铁二号线主题大富翁网页项目，支持：
- 单机模式（1 真人 + N AI）
- 联机模式（账号登录、房间大厅、邀请加入、房主配置开局）
- 管理后台（邀请码发放、用户管理、系统配置、调试开关）

---

## 1. 项目现状（你现在拥有的能力）

### 1.1 游戏核心
- 棋盘、站点资产、建造、抵押、过路费、破产、回合制流程
- 机会/命运卡完整数据驱动（`game-data/*.json`）
- 站点详情、卡牌弹窗、费用结算弹窗、实时日志/播报
- 动画与音效（骰子、卡牌、支付/收入、回合变化等）

### 1.2 联机能力
- 房间大厅：创建房间、公共房间列表、邀请码加入
- 房间内：准备/开局、座位状态、房主权限
- 对局内：WebSocket 同步、动作转发、快照恢复、再开一局
- 聊天系统：房间内实时聊天（头像+昵称）
- 延迟系统：客户端测量 RTT，上报并显示到玩家状态卡

### 1.3 账号与后台
- 登录 / 注册 / 模式选择 / 账号设置（头像）
- 注册需邀请码（后台生成）
- 后台支持：
  - 用户列表
  - 邀请码生成/查看
  - 系统配置（含调试开关）
  - 用户密码重置

---

## 2. 技术栈

- 前端：原生 HTML/CSS/JS（无框架）
- 后端：Node.js + `ws`（WebSocket）
- 数据：JSON 文件持久化（`data/`）
- 进程守护：PM2（生产部署建议）
- 反向代理：Nginx（支持 HTTPS / WSS）

---

## 3. 目录结构

```text
BJ2_Monopoly/
  assets/                 # 棋盘图、静态资源
  data/                   # 用户、邀请码、系统配置持久化
  docs/                   # 方案文档、核查报告
  game-data/              # 棋盘与卡牌规则数据
    board.json
    cards_chance.json
    cards_fate.json
    rule_config.json
  scripts/
    card_audit.js         # 卡牌静态核查工具

  index.html              # 单机游戏页
  online.html             # 联机对局页
  lobby.html              # 联机大厅
  mode.html               # 模式选择
  login.html              # 登录
  register.html           # 注册
  account.html            # 账号设置
  admin-login.html        # 管理后台登录
  admin.html              # 管理后台

  app.js                  # 游戏主逻辑（规则、动画、AI）
  multiplayer.js          # 联机客户端同步逻辑
  lobby.js                # 联机大厅逻辑
  server.js               # HTTP + WS 服务端
  styles.css              # 游戏与联机主样式
  lobby.css               # 大厅样式

  package.json
  README.md
```

---

## 4. 页面与访问路径

- `/` -> 登录页（默认入口）
- `/login.html` 登录
- `/register.html` 注册（邀请码）
- `/mode.html` 模式选择
- `/index.html` 单机模式
- `/lobby.html` 联机大厅
- `/online.html` 联机对局
- `/account.html` 账号设置
- `/admin-login.html` 后台登录
- `/admin.html` 后台管理

未登录访问受限页面会被守卫跳转到登录页。

---

## 5. 本地启动

```powershell
cd d:\Project\BJ2_Monopoly
npm install
npm start
```

默认地址：`http://localhost:8080/`

可用脚本：
- `npm start`：启动服务
- `npm run audit:cards`：执行卡牌静态核查

---

## 6. 联机技术方案（当前实现）

### 6.1 连接模型
- 客户端通过 WebSocket 连接 `/ws`
- 每个用户可有多个 socket（同账号多标签页）
- 房间级广播 + 房主转发动作

### 6.2 同步模型
- 房主侧执行权威动作（roll / buy / build / endTurn 等）
- 非房主发送 `player_action`
- 房主执行后广播 `state_sync`
- 客户端维护 `stateVersion`，仅应用更高版本快照

### 6.3 一致性与兜底
- `action_ack`：动作回执（成功/拒绝）
- `request_snapshot`：客户端可主动拉最新快照
- 客户端丢包/乱序场景有快照拉取兜底
- 再开一局时重置本地同步游标，避免残留状态污染

### 6.4 延迟显示
- 客户端周期 `ws_ping` / 服务端 `ws_pong`
- 客户端计算 RTT，发送 `latency_report`
- 服务端广播 `latency_update`
- 前端在真人玩家卡片右上角展示颜色信号条

### 6.5 聊天系统
- `chat_send` -> `chat_event` 广播
- 房间保留最近聊天记录（服务端内存）
- 游戏内左下角半透明聊天浮层
- `T` 快捷键唤起输入框，闲置自动收起

---

## 7. 游戏引擎方案（`app.js`）

### 7.1 状态机（简化）
- `await_roll`：等待摇骰
- `await_buy`：可购买站点
- `await_build`：可建造
- `await_end`：等待结束回合

### 7.2 核心流程
1. 回合开始 `beginTurn()`
2. 摇骰 `onRoll()`
3. 移动与途中触发（经过起点、临时规则）
4. 落点结算（站点/机会/命运/惩罚）
5. 购买/建造/抵押等可选操作
6. 结束回合 `endTurn()`

### 7.3 数据驱动卡牌
- 机会/命运牌由 JSON 驱动
- 通过 `effects.op` 指令执行
- 支持保留牌、限时规则、分支骰子结算、资产转移等

### 7.4 AI 策略（当前）
- 具备“思考延迟 + 犹豫阶段”
- 决策权衡：
  - 现金安全垫
  - 对手租金威胁
  - 地块组收益
  - 建造回本周期
- 带随机性，避免机械秒操作

---

## 8. 数据文件说明（`game-data/`）

- `board.json`：棋盘格定义（类型、价格、效果、序号）
- `cards_chance.json`：机会牌组
- `cards_fate.json`：命运牌组
- `rule_config.json`：默认规则（初始资金、过点奖励、回合时限、胜利方式等）

建议优先遵循文档：
- `docs/数据模板-卡牌与规则.md`

---

## 9. 管理后台方案

后台页面 `admin.html` 面向管理员，核心能力：
- 查看用户
- 生成邀请码 / 查看发放与使用情况
- 重置用户密码
- 系统配置（例如调试模式、棋盘坐标配置）

注册流程：
- `/register.html` 输入用户名/密码/邀请码
- 服务端校验邀请码状态（存在、未过期、未超次数、未作废）

---

## 10. 生产部署方案（AWS 推荐）

### 10.1 基础建议
- OS：Debian 12 / Ubuntu 22.04
- 架构：`x86_64`（兼容性优先）
- 规格：
  - 开发测试：`t3.small`（2C2G）
  - 小规模线上：`t3.small` 或 `t3.medium`

### 10.2 安全组
至少放行：
- `22`（SSH）
- `80`（HTTP）
- `443`（HTTPS）

### 10.3 进程启动（PM2）
```bash
cd /home/admin/BJ2_Monopoly
npm install
npm i -g pm2
pm2 start server.js --name bj2
pm2 save
pm2 startup
```

### 10.4 Nginx 反代（HTTP）
将域名流量转发到 `127.0.0.1:8080`，并开启 WebSocket Upgrade。

### 10.5 HTTPS
- 域名先完成 A 记录解析到服务器公网 IP
- 使用 Certbot 签发证书
- 若出现 `NXDOMAIN`，说明 DNS 未生效或记录不正确

---

## 11. 常见问题排查

### 11.1 网站打不开
1. `pm2 status` 看服务是否在线
2. `curl -I http://127.0.0.1:8080` 看本机可否访问
3. 检查安全组是否放行 80/443
4. `sudo nginx -t` 与 `systemctl status nginx`

### 11.2 联机不同步
1. 确认房主与非房主都收到 `state_sync`
2. 检查是否有 `action_ack` 失败
3. 客户端触发 `request_snapshot` 强制拉取

### 11.3 乱码/问号
- 确认文件为 UTF-8 编码
- 前端 `<meta charset="UTF-8">`
- 避免编辑器以 ANSI/GBK 保存 JS/JSON

### 11.4 聊天或延迟不显示
- 确认正在 `online.html` 联机对局页
- 浏览器控制台检查 WS 是否断线
- 后端是否已重启加载最新 `server.js`

---

## 12. 测试与验收建议

### 12.1 单机
- 覆盖所有格子类型：起点/机会/命运/惩罚/资产
- 购买、建造、抵押、破产、结算排名

### 12.2 联机
- 2~4 真人混合 AI 开局
- 非房主购买/建造与资产显示一致
- 断线重连、退出观战、再开一局流程
- 聊天、延迟条、音效、骰子动画多端一致

### 12.3 卡牌
- 每张卡至少跑一次
- `npm run audit:cards` 作为静态检查基线

---

## 13. 后续开发路线图（建议）

1. **联机稳定性增强**
- 事件日志增量同步（event replay）
- 更严格的幂等与乱序处理

2. **可观测性**
- 对局指标埋点（回合耗时、断线率、同步失败率）
- 管理端对局诊断面板

3. **内容生产效率**
- 卡牌可视化编辑器
- 棋盘坐标后台可视化校准器（正式化）

4. **商业化准备**
- 用户体系扩展（昵称唯一、封禁、权限）
- 数据库迁移（替代 JSON 文件存储）

---

## 14. 相关文档

- `docs/数据模板-卡牌与规则.md`
- `docs/Figma-页面清单与命名规范.md`
- `docs/联机攻坚技术方案-2026-02-16.md`
- `docs/卡牌效果核查报告-2026-02-16.md`

> 说明：若部分历史文档出现编码异常，建议统一转 UTF-8 后再维护。

---

## 15. 默认管理员账号

- 账号：`admin`
- 密码：`admin123`

上线后请第一时间修改后台密码。
