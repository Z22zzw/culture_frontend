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
