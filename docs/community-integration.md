# 社区协作与接入说明

## 角色包

HTML 页面上的“导出角色包 JSON”导出 UTF-8 数据，主要包含：

```json
{
  "schemaVersion": "1.1",
  "project": "过日子",
  "agent": {"id": "miou-grocery-owner-001", "name": "米欧"},
  "state": {"time": 9, "energy": 100, "wealth": 100, "mood": 70, "health": 90, "magic": 0, "salesProgress": 0, "ringActivated": false, "position": {"x": 25, "y": 45, "place": "store"}},
  "inventory": [],
  "relationships": {},
  "memory": [],
  "eventLog": [],
  "integration": {
    "mergeKey": "agent.id",
    "visualAssets": {
      "manifest": "demo/character-assets.json",
      "portrait": "demo/assets/miou-portrait.png",
      "spriteSheet": "demo/assets/miou-poses.png",
      "sleep": "demo/assets/miou-sleep.png",
      "pacingSide": "demo/assets/miou-side.png"
    }
  }
}
```

这是结构示例，不是实时存档。当前原型默认体力存在演示偏差，角色设计初始值以设计文档的 100 为准。导出也会包含当前已发生的模拟状态，而非总是初始值。

`agent.id` 是稳定角色标识；`state.position` 的百分比坐标只对本 Demo 的地图有效，社区需要建立自己的坐标映射。`relationships` 当前可用显示名作为键，社区应统一迁移为其他 agent 的稳定 ID，并为每一对角色分别保存亲密度、关系定位和最近互动。`memory` 为角色短期记忆，`eventLog` 为事件记录；新记录包含模拟日、模拟时间及记录先后。过去的旧记录可能缺少日号，不能可靠倒推出真实日期。

JSON 只包含数据和资源路径，不含 HTML、图片或逻辑。仓库中的单角色 Demo 使用 `demo/assets/miou-portrait.png` 等相对路径；移动或分享页面时须同时携带 `demo/assets/`。单人版使用独立的浏览器本地存档，不导入此前双人版的其他角色数据。旧 JSON 没有最新视觉资源信息，请在最新版演示中重新导出。

**睡姿对接：**米欧使用独立的 `demo/assets/miou-sleep.png`，仰面且头朝床头。旧 `miou-poses.png` 中的侧躺帧不是最新版睡姿。队友需要把该图片一并复制到自己的项目，在角色 `state.pose === "sleeping"` 时使用它，并按社区地图中的床方向对齐；仅导入 JSON 不会自动修改其他项目的渲染代码。裁剪坐标、侧面踱步图及其余动作见 [视觉动作说明](visual-actions.md) 和 [资源清单](../demo/character-assets.json)。

## 建议团队共同确定的接口

- 社区统一时钟、一天长度、暂停和跨日语义；避免多个 agent 各自推进全局时间。
- 为地点、角色、物品、动作、库存和事件分配稳定 ID；明确货币单位、数量、来源、出售价格与季节限制。
- 交易事件至少明确 `actorId`、`otherAgentId`、`itemId`、`quantity`、`unitPrice`、`simulationTime` 和结果；跨角色交易须原子扣库存、转移货币，防止重复结算。
- 将角色意图、实际行动、视觉姿态分离。动作和事件须验证当前位置、时间、库存、能力和双方同意，再由社区更新状态。
- 记忆可保留日号、时间、参与者、事件 ID 和描述；手动调时应标记为调试事件，不重写历史。
- 合并前由团队决定亲密度、职业分工、药水效果及世界地图映射，不应假设本地原型与社区引擎已经兼容。

## 协作注意

本仓库以用户已确认的最近设定为准；尚未确认的数值、政策和系统接口标为提议。其他 agent 可先阅读 `README.md`、`docs/miou-design.md`、`docs/inventory.md` 和本文件，明确区分设计规则与 Demo 实际能力。请保留每位角色已有的个人秘密与各自独立的关系记录。
