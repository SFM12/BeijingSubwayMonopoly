# BJ2 网页端 Figma 模板（页面清单 + 命名规范）

## 1. Figma 页面结构（Pages）
按下面顺序建页，方便团队协作和交接：

1. `00_Cover`
2. `01_Foundation`
3. `02_Components`
4. `03_Patterns`
5. `04_Screens_Desktop`
6. `05_Screens_Mobile`
7. `06_Prototype`
8. `07_Handoff`

## 2. Foundation（设计基线）
在 `01_Foundation` 固定以下内容：
- 颜色 Tokens：`Color/Brand/*`、`Color/Neutral/*`、`Color/State/*`
- 字体 Tokens：`Type/H1` `Type/H2` `Type/Body` `Type/Caption` `Type/Number`
- 间距 Tokens：`Space/4 8 12 16 24 32`
- 圆角 Tokens：`Radius/8 12 16 24`
- 阴影 Tokens：`Shadow/Sm Md Lg`
- 栅格：Desktop 12 列，Mobile 4 列

## 3. 组件命名规则（核心）
统一格式：
`组件分类/组件名/变体`

示例：
- `Board/Tile/Property_Default`
- `Board/Tile/Chance_Highlight`
- `Card/Chance/Front`
- `Card/Fate/Front`
- `Player/Panel/Self_Turn`
- `Modal/Effect/SingleAction`
- `Button/Primary/Default`
- `Button/Primary/Disabled`

状态命名后缀建议：
- `Default`
- `Hover`
- `Pressed`
- `Disabled`
- `Active`
- `Selected`

## 4. 必做组件清单（02_Components）
1. 棋盘类
- `Board/Tile/*`（`start/property/chance/fate/penalty` 五类）
- `Board/Token/Player1-4`
- `Board/Path/Direction_Clockwise|Counterclockwise`

2. 玩家信息类
- `Player/Panel/Self|Other`
- `Player/Status/SkipTurn`
- `Player/Status/ReverseDirection`
- `Player/Assets/PropertyCard`

3. 卡牌类
- `Card/Chance/Front|Back`
- `Card/Fate/Front|Back`
- `Card/EffectTag/Move|Money|Control|Property`

4. 操作与反馈
- `Dice/Single`
- `Dice/Result`
- `ActionBar/TurnAction/*`
- `Toast/Info|Warning|Success`
- `Modal/Confirm/*`
- `Modal/CardResolve/*`

## 5. 页面清单（04/05 Screens）
Desktop 先做主流程，再适配移动端：

1. `Lobby/Home`
2. `Lobby/CreateRoom`
3. `Lobby/RoomWaiting`
4. `Game/MainBoard_Default`
5. `Game/MainBoard_MyTurn`
6. `Game/MainBoard_CardDraw`
7. `Game/MainBoard_Purchase`
8. `Game/MainBoard_Building`
9. `Game/MainBoard_Penalty`
10. `Game/Result`
11. `Game/HistoryLog`

Mobile 至少补齐：
- `Game/MainBoard_Mobile`
- `Game/CardResolve_Mobile`
- `Game/Result_Mobile`

## 6. 原型链路（06_Prototype）
最小可演示链路：

1. 进入大厅 -> 创建房间 -> 玩家准备
2. 开始游戏 -> 掷骰 -> 移动 -> 落点结算
3. 抽机会/命运 -> 弹窗执行效果
4. 买地/建造 -> 回合结束
5. 触发一次惩罚状态（暂停轮次）
6. 至少演示一段结算页

## 7. Auto Layout 约束建议
- 主对局画布：`1920x1080`（Desktop）
- 外围面板固定宽度，中间棋盘自适应
- 关键信息区（回合、现金、操作按钮）禁止换行
- 移动端操作按钮区固定底栏，卡牌与日志可折叠

## 8. 交付规范（07_Handoff）
- 每个 Screen 标注：
  - 交互触发点
  - 状态切换条件
  - 所需后端字段（例如 `current_turn_player_id`）
- 每个组件标注：
  - 可配置属性（Variants）
  - 文案长度上限
  - 最小/最大尺寸

## 9. 开发对齐命名（建议同步）
- 前端组件名尽量一一对应 Figma 名：
  - `BoardTileProperty.tsx` <-> `Board/Tile/Property_Default`
  - `CardResolveModal.tsx` <-> `Modal/CardResolve/*`
- 这样设计稿到代码的映射最直接，减少沟通损耗。


