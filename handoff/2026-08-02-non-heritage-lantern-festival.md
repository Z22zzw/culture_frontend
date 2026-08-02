# 非遗灯会专题前端交接

更新时间：2026-08-02（Asia/Shanghai）

## 已发布提交

- `2f23fc3 feat(scene): add lantern festival reading flow`
- `58136e3 fix(scene): unify lantern festival typography`

## 用户路径

`场景活用 → 3D 全景导览 → 非遗灯会固定卡片 → 图文列表 → 图文详情`。

当建筑配置外部全景 URL 时，导览页保留专题入口；用户点击“进入 3D 全景体验”后才进入全屏 `web-view`，避免原生卡片被网页视图遮挡。

## 相关文件

- `src/pages/panorama/index.vue`：固定专题入口及外部全景进入行为。
- `src/pages/lantern-festival/index.vue`：文章列表。
- `src/pages/lantern-festival/detail.vue`：公众号式图文详情。
- `src/api/culture.ts`：`getLanternFestivalArticles`、`getLanternFestivalArticle` 与字段适配。
- `src/pages.json`、`src/types/domain.ts`：路由与类型。

## 字体约定

- 展示标题：`FengYaSong`、`STKaiti`、`KaiTi`、`Songti SC` 回退链。
- 正文、摘要、日期：`PingFang SC`、`Microsoft YaHei` 回退链。

不要在专题页面使用裸 `serif`，否则不同浏览器会回退到不一致的默认字体。

## 验证与部署

- `npm run type-check`：通过。
- `npm run build:h5`：通过。
- H5 已发布至 `/var/www/culture-frontend`。
- 后端接口与数据迁移见后端仓库 `doc/2026-08-02-non-heritage-lantern-festival-diff-report.md`。

## 资源包体优化（2026-08-02）

- 所有原 `src/static/` 图片与展示字体已上传至 OSS，前端只保留远程地址生成器。
- AI 助手的三张图片位于 `admin/2026/08/ai/`；其余前端静态素材位于 `admin/2026/08/miniapp/static/`。
- 微信小程序构建复测：主包约 `884 KB`，包内无单个超过 `200 KB` 的资源，也不再包含本地 `static` 资源。
- 新增本地图片或音频时，应先上传 OSS，再通过 `ossAsset()` 或独立资源常量引用；不要重新添加到 `src/static/`。
