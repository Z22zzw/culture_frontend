# culture_frontend

文保建筑 UniApp 前端，使用 Vue 3、TypeScript、Pinia，支持微信小程序和 H5 运行态。当前公网 H5 地址：<https://www.hanjiakeji.cn/>。

## 当前状态

- 首页、建筑检索与详情（数字展示 / 数字档案 / 数智修复）、社区、消息、个人中心、资料编辑、意见反馈、非遗灯会、商城展示等页面已实现。
- 微信小程序一期不开放订单、支付、授权申请、资源下载和数字商品购买链路。
- 商城按后端真实数据展示实体商品、服务或空状态；不会用虚拟商品冒充实体文创或线下服务。
- H5 生产发布目录为服务器 `/var/www/culture-frontend`，由 Nginx 提供服务。
- 当前生产发布事故与修复记录见 [`handoff/2026-08-25-production-deployment-incident.md`](handoff/2026-08-25-production-deployment-incident.md)。

## 运行

```powershell
npm install
npm run dev:mp-weixin
```

微信开发者工具打开 `dist/dev/mp-weixin`。

H5 本地开发：

```bash
npm run dev:h5 -- --host 127.0.0.1 --port 5173
```

构建与类型检查：

```bash
npm run type-check
npm run build:h5
```

首次接真实后端前复制 `.env.example` 为本地 `.env.local`，将 `VITE_USE_MOCK=false`，并把 `VITE_API_BASE_URL` 指向后端 `/api/v1` 地址。微信小程序 AppID 由甲方提供后填入 `src/manifest.json` 的 `mp-weixin.appid`。

## 契约约定

- 接口以 `backend/agent/contracts/api-v1.md` 为准。
- 默认 `VITE_USE_MOCK=true`，便于 UI 联调；接后端时设置 `VITE_USE_MOCK=false` 与 `VITE_API_BASE_URL=https://api.example.com/api/v1`。
- 一期商城只展示 `physical` 与 `service`，无数字商品货架；购买/购物车/支付入口按 `shopPurchasable=false` 保持关闭。
- BIM/CAD 与高清资源下载按 `resourceDownload=false`、`bimCadPreview=false` 保持关闭。

## 生产发布约束

- 用户只要求“构建 / 发布 / 公网查看 H5”时，只构建和发布本仓库；不得联动构建、迁移或重启后端。
- 未提交改动不是默认发布内容，发布前必须确认目标仓库、目标 commit / 工作树及是否包含未提交改动。
- 数据库为受保护资源。未经用户明确书面授权，不执行迁移、DDL/DML 写入、数据修复、种子、清理或回滚。
- 前端发布使用当前明确确认的本地工作树，不执行隐式 `git pull`。

## 仓库边界

原型项目和 Photoshop/UI 设计源文件不属于本仓库内容，已移至工作区 `_reference_materials/frontend` 仅作参考。
