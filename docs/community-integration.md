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
  "integration": {"mergeKey": "agent.id"}
}
```

这是结构示例，不是实时存档。当前原型默认体力存在演示偏差，角色设计初始值以设计文档的 100 为准。导出也会包含当前已发生的模拟状态，而非总是初始值。

`agent.id` 是稳定角色标识；`state.position` 的百分比坐标只对本 Demo 的地图有效，社区需要建立自己的坐标映射。`relationships` 当前可用显示名作为键，社区应统一迁移为其他 agent 的稳定 ID，并为每一对角色分别保存亲密度、关系定位和最近互动。`memory` 为角色短期记忆，`eventLog` 为事件记录；新记录包含模拟日、模拟时间及记录先后。过去的旧记录可能缺少日号，不能可靠倒推出真实日期。

JSON 只包含数据，不含 HTML、地图图片或逻辑。`portraitImage` 目前可能指向创作者电脑上的本地绝对路径，跨机器不能使用；分享时需与角色图像一并分发并修改为社区资源路径。`assets/` 中图集为本地项目素材，引用路径为相对 HTML 的路径。原始角色肖像需另行提供。

## 建议团队共同确定的接口

- 社区统一时钟、一天长度、暂停和跨日语义；避免多个 agent 各自推进全局时间。
- 为地点、角色、物品、动作、库存和事件分配稳定 ID；明确货币单位、数量、来源、出售价格与季节限制。
- 交易事件至少明确 `actorId`、`otherAgentId`、`itemId`、`quantity`、`unitPrice`、`simulationTime` 和结果；跨角色交易须原子扣库存、转移货币，防止重复结算。
- 将角色意图、实际行动、视觉姿态分离。动作和事件须验证当前位置、时间、库存、能力和双方同意，再由社区更新状态。
- 记忆可保留日号、时间、参与者、事件 ID 和描述；手动调时应标记为调试事件，不重写历史。
- 合并前由团队决定亲密度、职业分工、药水效果及世界地图映射，不应假设本地原型与社区引擎已经兼容。

## 协作注意

本仓库以用户已确认的最近设定为准；尚未确认的数值、政策和系统接口标为提议。其他 agent 可先阅读 `README.md`、`docs/miou-design.md`、`docs/inventory.md` 和本文件，明确区分设计规则与 Demo 实际能力。请保留每位角色已有的个人秘密与各自独立的关系记录。
