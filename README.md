# 过日子：米欧角色设定

本仓库汇总课程项目“过日子”中杂货铺老板米欧的角色设定，方便队友和其他 agent 协作。文档区分了已确认设定、建议参数和尚未实现的原型功能。

- [角色背景、空间、数值和日程](docs/miou-design.md)
- [商品目录、价格和药水](docs/inventory.md)
- [社区协作与数据接口](docs/community-integration.md)

## 米欧单角色 Demo

下载整个仓库后，用新版 Chrome 或 Edge 打开 [米欧 Demo](demo/miou-agent-demo.html)，`demo/assets/` 必须与页面保持相对位置。该版本只包含米欧，不包含朋友的角色包或双角色交易。状态保存在浏览器本地，可在页面导出 JSON；演示是规则驱动原型，并未接入社区服务器或完整生成式 agent 引擎。

已支持暂停、每步 10 游戏分钟、1×–60×、动画开关、连续运行 1–30 天、重置与画面录制。1× 为现实 1 秒推进 1 步；倍率只改变执行速度。可录屏幕/窗口/标签页，或仅录制地图，不录音。部分浏览器的本地文件权限可能限制屏幕共享。

技术参考：[Generative Agents](https://github.com/joonspk-research/generative_agents)，数据格式未声明与该项目兼容。
