# culture_frontend

文保建筑微信小程序前端。技术栈按 PRD 冻结为 UniApp + Vue3 + Pinia，本期只构建微信小程序端。

## 运行

```powershell
npm install
npm run dev:mp-weixin
```

微信开发者工具打开 `dist/dev/mp-weixin`。

首次接真实后端前复制 `.env.example` 为本地 `.env.local`，将 `VITE_USE_MOCK=false`，并把 `VITE_API_BASE_URL` 指向后端 `/api/v1` 地址。微信小程序 AppID 由甲方提供后填入 `src/manifest.json` 的 `mp-weixin.appid`。

## 契约约定

- 接口以 `backend/agent/contracts/api-v1.md` 为准。
- 默认 `VITE_USE_MOCK=true`，便于 UI 联调；接后端时设置 `VITE_USE_MOCK=false` 与 `VITE_API_BASE_URL=https://api.example.com/api/v1`。
- 一期商城只展示 `physical` 与 `service`，无数字商品货架；购买/购物车/支付入口按 `shopPurchasable=false` 保持关闭。
- BIM/CAD 与高清资源下载按 `resourceDownload=false`、`bimCadPreview=false` 保持关闭。

## 仓库边界

原型项目和 Photoshop/UI 设计源文件不属于本仓库内容，已移至工作区 `_reference_materials/frontend` 仅作参考。
