const app = document.querySelector("#app");

const SECTIONS = [
  { key: "display", label: "数字展示", desc: "文字、图片、视频" },
  { key: "archive", label: "数字档案", desc: "图纸、模型、档案" },
  { key: "restoration", label: "数智修复", desc: "图文、视频、修缮记录" },
];

const state = {
  token: localStorage.getItem("adminToken") || "",
  admin: readJSON(localStorage.getItem("adminUser")) || null,
  route: "dashboard",
  page: 1,
  pageSize: 10,
  data: null,
  loading: false,
  error: "",
  filters: {},
  asset: readJSON(localStorage.getItem("lastAdminAsset")) || null,
};

const navItems = [
  { key: "dashboard", label: "控制台", icon: "⌂" },
  { key: "home", label: "首页运营", icon: "▤" },
  { key: "buildings", label: "建筑管理", icon: "▦" },
  { key: "products", label: "商城管理", icon: "◫" },
  { key: "posts", label: "社区审核", icon: "◇" },
  { key: "users", label: "用户管理", icon: "◎" },
  { key: "feedback", label: "反馈管理", icon: "✎" },
  { key: "features", label: "功能开关", icon: "⚙" },
  { key: "assets", label: "素材上传", icon: "↑" },
];

const routeTitle = Object.fromEntries(navItems.map((item) => [item.key, item.label]));

function readJSON(value) {
  try {
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
}

function get(row, ...keys) {
  for (const key of keys) {
    if (row && row[key] !== undefined && row[key] !== null) return row[key];
  }
  return "";
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function qs(params) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") search.set(key, value);
  });
  const text = search.toString();
  return text ? `?${text}` : "";
}

async function api(path, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...(state.token ? { Authorization: `Bearer ${state.token}` } : {}),
    ...(options.headers || {}),
  };
  const res = await fetch(path, {
    ...options,
    headers,
    body: options.body && typeof options.body !== "string" ? JSON.stringify(options.body) : options.body,
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || body.code !== 0) {
    throw new Error(body.msg || `请求失败：${res.status}`);
  }
  return body.data;
}

async function apiMaybe(path, fallback) {
  try {
    return await api(path);
  } catch {
    return fallback;
  }
}

async function login(event) {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  try {
    const data = await api("/admin/v1/auth/login", {
      method: "POST",
      body: {
        username: form.get("username"),
        password: form.get("password"),
      },
    });
    state.token = data.token;
    state.admin = data;
    state.route = "dashboard";
    localStorage.setItem("adminToken", data.token);
    localStorage.setItem("adminUser", JSON.stringify(data));
    await loadRoute();
  } catch (error) {
    renderLogin(error.message);
  }
}

function logout() {
  state.token = "";
  state.admin = null;
  localStorage.removeItem("adminToken");
  localStorage.removeItem("adminUser");
  render();
}

function renderLogin(error = "") {
  app.innerHTML = `
    <main class="login-page">
      <section class="login-card">
        <div class="login-art">
          <span class="login-art__stamp">文保<br />后台</span>
          <h1>文保建筑运营管理台</h1>
          <p>维护首页、建筑档案、商城内容、社区审核、功能开关和素材资源。</p>
        </div>
        <form class="login-form" id="loginForm">
          <h2>管理员登录</h2>
          <p>连接本地后台接口 /admin/v1</p>
          <div class="field">
            <label for="username">账号</label>
            <input id="username" name="username" value="superadmin" autocomplete="username" required />
          </div>
          <div class="field">
            <label for="password">密码</label>
            <input id="password" name="password" type="password" value="Admin@2024" autocomplete="current-password" required />
          </div>
          <button class="btn primary" type="submit">登录后台</button>
          ${error ? `<div class="error">${escapeHtml(error)}</div>` : ""}
        </form>
      </section>
    </main>
  `;
  document.querySelector("#loginForm").addEventListener("submit", login);
}

function render() {
  if (!state.token) {
    renderLogin();
    return;
  }

  app.innerHTML = `
    <div class="app-shell">
      <aside class="sidebar">
        <div class="brand">
          <span class="brand__title">文保建筑后台</span>
          <span class="brand__sub">运营管理 · 本地联调</span>
        </div>
        <nav class="nav">
          ${navItems
            .map(
              (item) => `
                <button class="${state.route === item.key ? "is-active" : ""}" data-route="${item.key}">
                  <span class="nav__icon">${item.icon}</span><span>${item.label}</span>
                </button>
              `,
            )
            .join("")}
        </nav>
      </aside>
      <main class="main">
        <header class="topbar">
          <h1>${routeTitle[state.route]}</h1>
          <div class="topbar__meta">
            <span>${escapeHtml(state.admin?.nickname || state.admin?.username || "管理员")}</span>
            <button class="btn ghost small" id="refreshBtn">刷新</button>
            <button class="btn ghost small" id="logoutBtn">退出</button>
          </div>
        </header>
        <section class="content" id="view">${renderView()}</section>
      </main>
    </div>
  `;

  document.querySelectorAll("[data-route]").forEach((button) => {
    button.addEventListener("click", async () => {
      state.route = button.dataset.route;
      state.page = 1;
      state.filters = {};
      await loadRoute();
    });
  });
  document.querySelector("#logoutBtn").addEventListener("click", logout);
  document.querySelector("#refreshBtn").addEventListener("click", loadRoute);
  bindViewEvents();
}

function renderView() {
  if (state.loading) return `<div class="empty">正在读取数据</div>`;
  if (state.error) return `<div class="empty">${escapeHtml(state.error)}</div>`;
  if (state.route === "dashboard") return renderDashboard();
  if (state.route === "home") return renderHomeOps();
  if (state.route === "buildings") return renderBuildings();
  if (state.route === "products") return renderProducts();
  if (state.route === "posts") return renderPosts();
  if (state.route === "users") return renderUsers();
  if (state.route === "feedback") return renderFeedback();
  if (state.route === "features") return renderFeatures();
  if (state.route === "assets") return renderAssets();
  return "";
}

async function loadRoute() {
  if (!state.token) {
    renderLogin();
    return;
  }
  state.loading = true;
  state.error = "";
  render();
  try {
    if (state.route === "dashboard") {
      const [overview, ready] = await Promise.all([api("/admin/v1/dashboard/overview"), fetch("/readyz").then((res) => res.json())]);
      state.data = { overview, ready };
    }
    if (state.route === "home") {
      const [banners, entries] = await Promise.all([api("/admin/v1/banners"), api("/admin/v1/home/entries")]);
      state.data = { banners, entries };
    }
    if (state.route === "buildings") {
      state.data = await api(`/admin/v1/buildings${qs({ ...state.filters, page: state.page, pageSize: state.pageSize })}`);
    }
    if (state.route === "products") {
      state.data = await api(`/admin/v1/products${qs({ page: state.page, pageSize: state.pageSize })}`);
    }
    if (state.route === "posts") {
      state.data = await api(`/admin/v1/posts${qs({ ...state.filters, page: state.page, pageSize: state.pageSize })}`);
    }
    if (state.route === "users") {
      state.data = await api(`/admin/v1/users${qs({ ...state.filters, page: state.page, pageSize: state.pageSize })}`);
    }
    if (state.route === "feedback") {
      state.data = await api(`/admin/v1/feedback${qs({ ...state.filters, page: state.page, pageSize: state.pageSize })}`);
    }
    if (state.route === "features") {
      state.data = await api("/admin/v1/config/features");
    }
    if (state.route === "assets") {
      state.data = {};
    }
  } catch (error) {
    if (String(error.message).includes("401") || String(error.message).includes("未登录")) logout();
    state.error = error.message;
  } finally {
    state.loading = false;
    render();
  }
}

function renderDashboard() {
  const overview = state.data?.overview || {};
  const ready = state.data?.ready?.status || {};
  const metrics = [
    ["用户总数", get(overview, "totalUsers", "TotalUsers")],
    ["建筑总数", get(overview, "totalBuildings", "TotalBuildings")],
    ["社区帖子", get(overview, "totalPosts", "TotalPosts")],
    ["待审帖子", get(overview, "pendingPosts", "PendingPosts")],
  ];
  return `
    <div class="metrics">
      ${metrics.map(([label, value]) => `<div class="metric"><strong>${value || 0}</strong><span>${label}</span></div>`).join("")}
    </div>
    <div class="split">
      <section class="panel">
        <div class="section-title">
          <h2>服务状态</h2>
          <span class="tag blue">API /admin/v1</span>
        </div>
        <div class="status-row">
          <span class="tag ${ready.db === "ok" ? "green" : "red"}">MySQL ${ready.db || "unknown"}</span>
          <span class="tag ${ready.redis === "ok" ? "green" : "red"}">Redis ${ready.redis || "unknown"}</span>
          <span class="tag green">上传 scene=admin</span>
        </div>
      </section>
      <section class="panel">
        <div class="section-title"><h2>运营模块</h2></div>
        <div class="module-grid">
          <span>首页 Banner</span><span>八大入口</span><span>建筑媒体</span><span>商城 SKU</span><span>研学时段</span><span>社区审核</span>
        </div>
      </section>
    </div>
  `;
}

function listOf(data) {
  return data?.list || data?.List || [];
}

function pageTotal(data) {
  return Number(data?.total || data?.Total || 0);
}

function renderTablePage({ toolbar, columns, rows, empty = "暂无数据" }) {
  return `
    <section class="table-panel">
      ${toolbar || ""}
      ${
        rows.length
          ? `<div class="table-wrap">
              <table>
                <thead><tr>${columns.map((item) => `<th>${item.title}</th>`).join("")}</tr></thead>
                <tbody>
                  ${rows.map((row) => `<tr>${columns.map((col) => `<td>${col.render(row)}</td>`).join("")}</tr>`).join("")}
                </tbody>
              </table>
            </div>
            ${renderPagination()}`
          : `<div class="empty">${empty}</div>`
      }
    </section>
  `;
}

function renderPagination() {
  const total = pageTotal(state.data);
  const maxPage = Math.max(1, Math.ceil(total / state.pageSize));
  return `
    <div class="pagination">
      <button class="btn ghost small" data-page="${Math.max(1, state.page - 1)}" ${state.page <= 1 ? "disabled" : ""}>上一页</button>
      <span class="tag">第 ${state.page} / ${maxPage} 页 · 共 ${total} 条</span>
      <button class="btn ghost small" data-page="${Math.min(maxPage, state.page + 1)}" ${state.page >= maxPage ? "disabled" : ""}>下一页</button>
    </div>
  `;
}

function renderHomeOps() {
  const banners = state.data?.banners || [];
  const entries = state.data?.entries || [];
  return `
    <div class="ops-grid">
      <section class="panel">
        <div class="section-title">
          <h2>首页 Banner</h2>
          <button class="btn primary" data-open-banner>新建 Banner</button>
        </div>
        <div class="banner-list">
          ${
            banners.length
              ? banners
                  .map((row) => {
                    const id = get(row, "id", "ID");
                    const image = get(row, "imageURL", "imageUrl", "ImageURL");
                    return `
                      <article class="banner-row">
                        <img src="${escapeHtml(image)}" alt="" />
                        <div>
                          <strong>${escapeHtml(get(row, "title", "Title") || "未命名 Banner")}</strong>
                          <small>${escapeHtml(linkTypeLabel(get(row, "linkType", "LinkType")))} · ${escapeHtml(get(row, "linkTarget", "LinkTarget") || "-")}</small>
                          <span class="tag ${get(row, "isActive", "IsActive") ? "green" : "red"}">${get(row, "isActive", "IsActive") ? "启用" : "停用"}</span>
                        </div>
                        <div class="actions">
                          <button class="btn ghost small" data-open-banner="${id}">编辑</button>
                          <button class="btn danger small" data-delete-banner="${id}">删除</button>
                        </div>
                      </article>
                    `;
                  })
                  .join("")
              : `<div class="empty">暂无 Banner</div>`
          }
        </div>
      </section>
      <section class="panel">
        <div class="section-title">
          <h2>首页八大入口</h2>
          <button class="btn primary" id="saveEntriesBtn">保存入口</button>
        </div>
        <div class="entry-editor">
          ${entries
            .map(
              (row) => `
                <div class="entry-row" data-entry-row>
                  <input type="hidden" data-entry-field="key" value="${escapeHtml(get(row, "key", "Key"))}" />
                  <div class="entry-row__key">
                    <strong>${escapeHtml(get(row, "title", "Title"))}</strong>
                    <small>${escapeHtml(get(row, "key", "Key"))}</small>
                  </div>
                  <label>标题<input data-entry-field="title" value="${escapeHtml(get(row, "title", "Title"))}" /></label>
                  <label>图标 URL${uploadControl("iconUrl", get(row, "iconURL", "iconUrl", "IconURL"), "image/*", "data-entry-field=\"iconUrl\"")}</label>
                  <label>跳转路径<input data-entry-field="linkPath" value="${escapeHtml(get(row, "linkPath", "LinkPath"))}" /></label>
                  <label>排序<input data-entry-field="sortWeight" type="number" value="${escapeHtml(get(row, "sortWeight", "SortWeight") || 0)}" /></label>
                  <label class="switch-row"><input data-entry-field="isActive" type="checkbox" ${get(row, "isActive", "IsActive") ? "checked" : ""} />启用</label>
                </div>
              `,
            )
            .join("")}
        </div>
      </section>
    </div>
  `;
}

function renderBuildings() {
  const rows = listOf(state.data);
  const toolbar = `
    <div class="toolbar">
      <div class="toolbar__left">
        <input id="keywordFilter" placeholder="搜索建筑名称或地址" value="${escapeHtml(state.filters.keyword || "")}" />
        <select id="statusFilter">
          ${option("", "全部状态", state.filters.status)}
          ${option("draft", "草稿", state.filters.status)}
          ${option("published", "已发布", state.filters.status)}
          ${option("offline", "已下架", state.filters.status)}
        </select>
        <button class="btn ghost" id="filterBtn">筛选</button>
      </div>
      <div class="toolbar__right">
        <button class="btn primary" data-open-building>新建建筑</button>
      </div>
    </div>
  `;
  return renderTablePage({
    toolbar,
    rows,
    columns: [
      {
        title: "建筑",
        render: (row) => {
          const cover = get(row, "coverURL", "coverUrl", "CoverURL", "coverImage");
          return `
            <div class="identity-cell">
              ${cover ? `<img class="cover square" src="${escapeHtml(cover)}" alt="" />` : `<span class="cover square"></span>`}
              <div>
                <div class="cell-title">${escapeHtml(get(row, "name", "Name"))}</div>
                <span class="cell-sub">${escapeHtml(get(row, "address", "Address"))}</span>
              </div>
            </div>
          `;
        },
      },
      { title: "类型", render: (row) => renderTags(get(row, "types", "Types")) },
      { title: "年代/等级", render: (row) => `${escapeHtml(enumLabel(get(row, "eraTag", "EraTag"))) || "-"}<span class="cell-sub">${escapeHtml(enumLabel(get(row, "protectionLevel", "ProtectionLevel")))}</span>` },
      { title: "排序", render: (row) => `<input class="sort-input" data-id="${get(row, "id", "ID")}" value="${get(row, "sortWeight", "SortWeight") || 0}" />` },
      { title: "状态", render: (row) => renderStatus(get(row, "status", "Status")) },
      {
        title: "操作",
        render: (row) => `
          <div class="actions">
            <button class="btn ghost small" data-open-building="${get(row, "id", "ID")}">编辑内容</button>
            <button class="btn ghost small" data-publish-building="${get(row, "id", "ID")}">发布</button>
            <button class="btn danger small" data-offline-building="${get(row, "id", "ID")}">下架</button>
          </div>
        `,
      },
    ],
  });
}

function renderProducts() {
  const rows = listOf(state.data);
  const toolbar = `
    <div class="toolbar">
      <div class="toolbar__left"><span class="tag blue">文创商品 / 研学服务</span></div>
      <div class="toolbar__right"><button class="btn primary" data-open-product>新建商品</button></div>
    </div>
  `;
  return renderTablePage({
    toolbar,
    rows,
    columns: [
      {
        title: "商品",
        render: (row) => {
          const cover = get(row, "coverURL", "coverUrl", "CoverURL", "coverImage");
          return `
            <div class="identity-cell">
              ${cover ? `<img class="cover square" src="${escapeHtml(cover)}" alt="" />` : `<span class="cover square"></span>`}
              <div>
                <div class="cell-title">${escapeHtml(get(row, "name", "Name"))}</div>
                <span class="cell-sub">${escapeHtml(get(row, "description", "Description"))}</span>
              </div>
            </div>
          `;
        },
      },
      { title: "类型", render: (row) => renderType(get(row, "type", "Type")) },
      { title: "排序", render: (row) => escapeHtml(get(row, "sortWeight", "SortWeight") || 0) },
      { title: "状态", render: (row) => renderStatus(get(row, "status", "Status")) },
      {
        title: "操作",
        render: (row) => `
          <div class="actions">
            <button class="btn ghost small" data-open-product="${get(row, "id", "ID")}">编辑内容</button>
            <button class="btn ghost small" data-product-on="${get(row, "id", "ID")}">上架</button>
            <button class="btn danger small" data-product-off="${get(row, "id", "ID")}">下架</button>
          </div>
        `,
      },
    ],
  });
}

function renderPosts() {
  const rows = listOf(state.data);
  const toolbar = `
    <div class="toolbar">
      <div class="toolbar__left">
        <select id="statusFilter">
          ${option("", "全部状态", state.filters.status)}
          ${option("pending", "待审核", state.filters.status)}
          ${option("published", "已发布", state.filters.status)}
          ${option("rejected", "已拒绝", state.filters.status)}
        </select>
        <button class="btn ghost" id="filterBtn">筛选</button>
      </div>
    </div>
  `;
  return renderTablePage({
    toolbar,
    rows,
    columns: [
      { title: "内容", render: (row) => `<div class="cell-title">#${get(row, "id", "ID")}</div><span class="cell-sub">${escapeHtml(get(row, "content", "Content"))}</span>` },
      { title: "用户/建筑", render: (row) => `用户 ${escapeHtml(get(row, "userID", "UserID", "userId"))}<span class="cell-sub">建筑 ${escapeHtml(get(row, "buildingID", "BuildingID", "buildingId"))}</span>` },
      { title: "互动", render: (row) => `${get(row, "likeCount", "LikeCount") || 0} 赞<span class="cell-sub">${get(row, "replyCount", "ReplyCount") || 0} 回复</span>` },
      { title: "状态", render: (row) => renderStatus(get(row, "status", "Status")) },
      {
        title: "操作",
        render: (row) => `
          <div class="actions">
            <button class="btn ghost small" data-audit-post="${get(row, "id", "ID")}" data-action="approve">通过</button>
            <button class="btn danger small" data-audit-post="${get(row, "id", "ID")}" data-action="reject">拒绝</button>
          </div>
        `,
      },
    ],
  });
}

function renderUsers() {
  const rows = listOf(state.data);
  const toolbar = `
    <div class="toolbar">
      <div class="toolbar__left">
        <input id="keywordFilter" placeholder="搜索昵称或手机号" value="${escapeHtml(state.filters.keyword || "")}" />
        <select id="bannedFilter">
          ${option("", "全部用户", state.filters.isBanned)}
          ${option("true", "已封禁", state.filters.isBanned)}
          ${option("false", "正常", state.filters.isBanned)}
        </select>
        <button class="btn ghost" id="filterBtn">筛选</button>
      </div>
    </div>
  `;
  return renderTablePage({
    toolbar,
    rows,
    columns: [
      { title: "用户", render: (row) => `<div class="cell-title">${escapeHtml(get(row, "nickname", "Nickname") || `用户 ${get(row, "id", "ID")}`)}</div><span class="cell-sub">${escapeHtml(get(row, "phone", "Phone", "openid", "Openid"))}</span>` },
      { title: "状态", render: (row) => (get(row, "isBanned", "IsBanned") ? `<span class="tag red">已封禁</span>` : `<span class="tag green">正常</span>`) },
      { title: "原因", render: (row) => escapeHtml(get(row, "banReason", "BanReason") || "-") },
      {
        title: "操作",
        render: (row) => `
          <div class="actions">
            <button class="btn danger small" data-ban-user="${get(row, "id", "ID")}">封禁</button>
            <button class="btn ghost small" data-unban-user="${get(row, "id", "ID")}">解封</button>
          </div>
        `,
      },
    ],
  });
}

function renderFeedback() {
  const rows = listOf(state.data);
  const toolbar = `
    <div class="toolbar">
      <div class="toolbar__left">
        <select id="statusFilter">
          ${option("", "全部状态", state.filters.status)}
          ${option("pending", "待处理", state.filters.status)}
          ${option("resolved", "已处理", state.filters.status)}
        </select>
        <button class="btn ghost" id="filterBtn">筛选</button>
      </div>
    </div>
  `;
  return renderTablePage({
    toolbar,
    rows,
    columns: [
      { title: "反馈", render: (row) => `<div class="cell-title">${escapeHtml(get(row, "category", "Category") || "用户反馈")}</div><span class="cell-sub">${escapeHtml(get(row, "content", "Content"))}</span>` },
      { title: "联系方式", render: (row) => escapeHtml(get(row, "contact", "Contact") || "-") },
      { title: "状态", render: (row) => renderStatus(get(row, "status", "Status")) },
      {
        title: "操作",
        render: (row) => `
          <div class="actions">
            <button class="btn ghost small" data-resolve-feedback="${get(row, "id", "ID")}">标记处理</button>
          </div>
        `,
      },
    ],
  });
}

function renderFeatures() {
  const rows = Array.isArray(state.data) ? state.data : [];
  return `
    <section class="panel">
      <div class="section-title"><h2>功能开关</h2></div>
      <div class="feature-list">
        ${rows
          .map((row) => {
            const key = get(row, "key", "Key");
            const value = get(row, "value", "Value");
            return `
              <div class="feature-row">
                <div>
                  <strong>${escapeHtml(featureLabel(key))}</strong>
                  <small>${escapeHtml(key)}</small>
                </div>
                <input data-feature-key="${escapeHtml(key)}" value="${escapeHtml(value)}" />
                <button class="btn ghost small" data-save-feature="${escapeHtml(key)}">保存</button>
              </div>
            `;
          })
          .join("")}
      </div>
    </section>
  `;
}

function renderAssets() {
  return `
    <section class="panel asset-panel">
      <div class="section-title"><h2>素材上传</h2></div>
      <div class="asset-uploader">
        <label class="drop-zone">
          <input type="file" id="assetFile" />
          <strong>选择图片或视频</strong>
          <span>上传成功后可复制 URL 到 Banner、建筑媒体、商品封面或 SKU 图片。</span>
        </label>
        ${
          state.asset?.url
            ? `<div class="asset-result">
                <img src="${escapeHtml(state.asset.url)}" alt="" onerror="this.style.display='none'" />
                <div>
                  <strong>${escapeHtml(state.asset.name || "最近上传素材")}</strong>
                  <input value="${escapeHtml(state.asset.url)}" readonly />
                  <button class="btn ghost small" id="copyAssetBtn">复制 URL</button>
                </div>
              </div>`
            : ""
        }
      </div>
    </section>
  `;
}

function option(value, label, selected) {
  return `<option value="${escapeHtml(value)}" ${String(selected || "") === String(value) ? "selected" : ""}>${escapeHtml(label)}</option>`;
}

function renderTags(value) {
  const items = Array.isArray(value) ? value : String(value || "").split(",");
  return items.filter(Boolean).map((item) => `<span class="tag">${escapeHtml(typeLabel(item))}</span>`).join("") || "-";
}

function renderStatus(value) {
  const label =
    {
      draft: "草稿",
      published: "已发布",
      offline: "已下架",
      on_sale: "已上架",
      off_sale: "已下架",
      pending: "待处理",
      rejected: "已拒绝",
      resolved: "已处理",
    }[value] || value || "-";
  const tone = ["published", "on_sale", "resolved"].includes(value) ? "green" : ["pending", "draft"].includes(value) ? "blue" : "red";
  return `<span class="tag ${tone}">${escapeHtml(label)}</span>`;
}

function renderType(value) {
  return `<span class="tag blue">${escapeHtml(typeLabel(value))}</span>`;
}

function typeLabel(value) {
  return (
    {
      cultural: "文保建筑",
      historic: "历史建筑",
      historical: "历史建筑",
      physical: "文创商品",
      service: "研学服务",
    }[value] ||
    value ||
    "-"
  );
}

function enumLabel(value) {
  return (
    {
      world: "世界级",
      national: "国家级",
      province: "省级",
      provincial: "省级",
      city: "市级",
      municipal: "市级",
      district: "区级",
      none: "未定级",
      pre_republic: "民国前",
      republic: "民国",
      prc: "建国后",
      modern: "近现代",
    }[value] ||
    value ||
    "-"
  );
}

function featureLabel(key) {
  return (
    {
      panorama: "3D 全景",
      panorama_enabled: "3D 全景",
      resourceDownload: "资源下载",
      resource_download: "资源下载",
      shopPurchasable: "商城购买",
      shop_purchasable: "商城购买",
      shopDigitalGoods: "数字商品",
      shop_digital_goods: "数字商品",
      bimCadPreview: "BIM/CAD 预览",
      bim_cad_preview: "BIM/CAD 预览",
      subscriptionMsg: "订阅消息",
      subscription_msg: "订阅消息",
      agreementVersion_privacy: "隐私协议版本",
      agreementVersion_user: "用户协议版本",
      agreement_version: "当前协议版本",
      wechat_msg_sec_check: "微信文本安全",
      wechat_img_sec_check: "微信图片安全",
    }[key] || key
  );
}

function linkTypeLabel(value) {
  return { building: "建筑", product: "商品", external: "外链", none: "无跳转" }[value] || value || "无跳转";
}

function bindViewEvents() {
  document.querySelectorAll("[data-page]").forEach((button) => {
    button.addEventListener("click", async () => {
      state.page = Number(button.dataset.page);
      await loadRoute();
    });
  });

  document.querySelector("#filterBtn")?.addEventListener("click", async () => {
    const keyword = document.querySelector("#keywordFilter")?.value.trim();
    const status = document.querySelector("#statusFilter")?.value;
    const banned = document.querySelector("#bannedFilter")?.value;
    state.filters = {};
    if (keyword) state.filters.keyword = keyword;
    if (status) state.filters.status = status;
    if (banned) state.filters.isBanned = banned;
    state.page = 1;
    await loadRoute();
  });

  document.querySelector("#saveEntriesBtn")?.addEventListener("click", saveHomeEntries);
  document.querySelectorAll("[data-open-banner]").forEach((button) => button.addEventListener("click", () => openBannerModal(button.dataset.openBanner)));
  document.querySelectorAll("[data-delete-banner]").forEach((button) => button.addEventListener("click", () => deleteBanner(button.dataset.deleteBanner)));

  document.querySelectorAll("[data-open-building]").forEach((button) => button.addEventListener("click", () => openBuildingModal(button.dataset.openBuilding)));
  document.querySelectorAll("[data-publish-building]").forEach((button) => button.addEventListener("click", () => updateBuildingStatus(button.dataset.publishBuilding, "published")));
  document.querySelectorAll("[data-offline-building]").forEach((button) => button.addEventListener("click", () => updateBuildingStatus(button.dataset.offlineBuilding, "offline")));
  document.querySelectorAll(".sort-input").forEach((input) => input.addEventListener("change", () => updateBuildingSort(input.dataset.id, Number(input.value))));

  document.querySelectorAll("[data-open-product]").forEach((button) => button.addEventListener("click", () => openProductModal(button.dataset.openProduct)));
  document.querySelectorAll("[data-product-on]").forEach((button) => button.addEventListener("click", () => updateProductStatus(button.dataset.productOn, "on_sale")));
  document.querySelectorAll("[data-product-off]").forEach((button) => button.addEventListener("click", () => updateProductStatus(button.dataset.productOff, "off_sale")));

  document.querySelectorAll("[data-audit-post]").forEach((button) => button.addEventListener("click", () => auditPost(button.dataset.auditPost, button.dataset.action)));
  document.querySelectorAll("[data-ban-user]").forEach((button) => button.addEventListener("click", () => banUser(button.dataset.banUser, "ban")));
  document.querySelectorAll("[data-unban-user]").forEach((button) => button.addEventListener("click", () => banUser(button.dataset.unbanUser, "unban")));
  document.querySelectorAll("[data-resolve-feedback]").forEach((button) => button.addEventListener("click", () => resolveFeedback(button.dataset.resolveFeedback)));
  document.querySelectorAll("[data-save-feature]").forEach((button) => {
    button.addEventListener("click", () => {
      const input = document.querySelector(`[data-feature-key="${CSS.escape(button.dataset.saveFeature)}"]`);
      saveFeature(button.dataset.saveFeature, input.value);
    });
  });
  document.querySelector("#assetFile")?.addEventListener("change", uploadAssetFromInput);
  document.querySelector("#copyAssetBtn")?.addEventListener("click", () => copyText(state.asset?.url || ""));
  bindUploadInputs(document);
}

function findRow(id) {
  return listOf(state.data).find((row) => String(get(row, "id", "ID")) === String(id));
}

function uploadControl(name, value = "", accept = "image/*,video/*", attrs = "") {
  return `
    <div class="upload-field">
      <input name="${escapeHtml(name)}" ${attrs} data-upload-target value="${escapeHtml(value)}" />
      <label class="btn ghost small upload-btn">
        上传
        <input type="file" data-upload-file accept="${escapeHtml(accept)}" />
      </label>
    </div>
  `;
}

function bindUploadInputs(root) {
  root.querySelectorAll("[data-upload-file]").forEach((input) => {
    input.addEventListener("change", async () => {
      const file = input.files?.[0];
      if (!file) return;
      const wrapper = input.closest(".upload-field");
      const target = wrapper?.querySelector("[data-upload-target]");
      const button = input.closest(".upload-btn");
      try {
        if (button) button.childNodes[0].textContent = "上传中";
        const url = await uploadFile(file);
        if (target) target.value = url;
        toast("素材已上传");
      } catch (error) {
        toast(error.message || "上传失败");
      } finally {
        input.value = "";
        if (button) button.childNodes[0].textContent = "上传";
      }
    });
  });
}

async function uploadFile(file) {
  const fileType = file.type.startsWith("video/") ? "video" : "image";
  const token = await api("/api/v1/uploads/signature", {
    method: "POST",
    body: { scene: "admin", fileType, fileName: file.name },
  });
  const presignedUrl = get(token, "presignedUrl", "PresignedURL");
  if (!presignedUrl) throw new Error("上传凭证缺少直传地址");
  const putUrl = uploadRequestUrl(presignedUrl);
  const putRes = await fetch(putUrl, {
    method: "PUT",
    headers: { "Content-Type": file.type || (fileType === "video" ? "video/mp4" : "image/jpeg") },
    body: file,
  });
  if (!putRes.ok) throw new Error(`文件直传失败：${putRes.status}`);
  const publicUrl = publicUrlFromPresigned(presignedUrl);
  await api("/api/v1/uploads/finish", {
    method: "POST",
    body: { scene: "admin", fileType, url: publicUrl },
  });
  return publicUrl;
}

function uploadRequestUrl(presignedUrl) {
  try {
    const url = new URL(presignedUrl);
    if ((url.hostname === "127.0.0.1" || url.hostname === "localhost") && url.port === "9000") {
      return `${url.pathname}${url.search}`;
    }
  } catch {
    return presignedUrl;
  }
  return presignedUrl;
}

function publicUrlFromPresigned(presignedUrl) {
  try {
    const url = new URL(presignedUrl);
    url.search = "";
    return url.toString();
  } catch {
    return presignedUrl.split("?")[0];
  }
}

async function uploadAssetFromInput(event) {
  const input = event.currentTarget;
  const file = input.files?.[0];
  if (!file) return;
  try {
    toast("素材上传中");
    const url = await uploadFile(file);
    state.asset = { name: file.name, url };
    localStorage.setItem("lastAdminAsset", JSON.stringify(state.asset));
    toast("素材已上传");
    render();
  } catch (error) {
    toast(error.message || "上传失败");
  } finally {
    input.value = "";
  }
}

async function copyText(text) {
  if (!text) return;
  await navigator.clipboard?.writeText(text);
  toast("URL 已复制");
}

async function saveHomeEntries() {
  const entries = [...document.querySelectorAll("[data-entry-row]")].map((row) => ({
    key: row.querySelector('[data-entry-field="key"]').value,
    title: row.querySelector('[data-entry-field="title"]').value,
    iconUrl: row.querySelector('[data-entry-field="iconUrl"]').value,
    linkPath: row.querySelector('[data-entry-field="linkPath"]').value,
    sortWeight: Number(row.querySelector('[data-entry-field="sortWeight"]').value || 0),
    isActive: row.querySelector('[data-entry-field="isActive"]').checked,
  }));
  await api("/admin/v1/home/entries", { method: "PATCH", body: { entries } });
  toast("首页入口已保存");
  await loadRoute();
}

function openBannerModal(id) {
  const row = id ? (state.data?.banners || []).find((item) => String(get(item, "id", "ID")) === String(id)) : {};
  openModal(`
    <form id="bannerForm">
      <div class="modal__head">
        <h2>${id ? "编辑 Banner" : "新建 Banner"}</h2>
        <button class="btn ghost small" type="button" data-close-modal>关闭</button>
      </div>
      <div class="modal__body">
        <div class="field"><label>标题</label><input name="title" value="${escapeHtml(get(row, "title", "Title"))}" /></div>
        <div class="field"><label>跳转类型</label><select name="linkType">
          ${option("building", "建筑", get(row, "linkType", "LinkType"))}
          ${option("product", "商品", get(row, "linkType", "LinkType"))}
          ${option("external", "外链", get(row, "linkType", "LinkType"))}
          ${option("none", "无跳转", get(row, "linkType", "LinkType"))}
        </select></div>
        <div class="field wide"><label>图片 URL${uploadControl("imageURL", get(row, "imageURL", "imageUrl", "ImageURL"), "image/*")}</label></div>
        <div class="field"><label>跳转目标</label><input name="linkTarget" value="${escapeHtml(get(row, "linkTarget", "LinkTarget"))}" /></div>
        <div class="field"><label>排序权重</label><input name="sortWeight" type="number" value="${escapeHtml(get(row, "sortWeight", "SortWeight") || 0)}" /></div>
        <label class="switch-row wide"><input name="isActive" type="checkbox" ${get(row, "isActive", "IsActive") || !id ? "checked" : ""} />启用</label>
      </div>
      <div class="modal__foot">
        <button class="btn ghost" type="button" data-close-modal>取消</button>
        <button class="btn primary" type="submit">保存 Banner</button>
      </div>
    </form>
  `);
  document.querySelector("#bannerForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await api(id ? `/admin/v1/banners/${id}` : "/admin/v1/banners", {
      method: id ? "PATCH" : "POST",
      body: {
        title: form.get("title"),
        imageURL: form.get("imageURL"),
        linkType: form.get("linkType"),
        linkTarget: form.get("linkTarget"),
        sortWeight: Number(form.get("sortWeight") || 0),
        isActive: Boolean(form.get("isActive")),
      },
    });
    closeModal();
    toast("Banner 已保存");
    await loadRoute();
  });
  bindUploadInputs(document.querySelector(".modal"));
}

async function deleteBanner(id) {
  if (!confirm("确认删除这个 Banner？")) return;
  await api(`/admin/v1/banners/${id}`, { method: "DELETE" });
  toast("Banner 已删除");
  await loadRoute();
}

async function openBuildingModal(id) {
  const row = id ? findRow(id) : {};
  openModal(`<div class="modal__head"><h2>${id ? "编辑建筑内容" : "新建建筑"}</h2><button class="btn ghost small" type="button" data-close-modal>关闭</button></div><div class="empty">正在读取建筑内容</div>`);
  const bundle = id ? await loadBuildingBundle(id) : { media: [], richtext: {}, history: [] };
  setModalContent(renderBuildingEditor(id, row, bundle));
  bindBuildingEditor(id, row);
}

async function loadBuildingBundle(id) {
  const richtextPairs = await Promise.all(SECTIONS.map((section) => apiMaybe(`/api/v1/buildings/${id}/richtext${qs({ section: section.key })}`, null)));
  const richtext = {};
  SECTIONS.forEach((section, index) => {
    richtext[section.key] = richtextPairs[index]?.content || "";
  });
  const media = await apiMaybe(`/api/v1/buildings/${id}/media`, []);
  const history = await apiMaybe(`/api/v1/buildings/${id}/history`, []);
  return { media: Array.isArray(media) ? media : [], richtext, history: Array.isArray(history) ? history : [] };
}

function renderBuildingEditor(id, row, bundle) {
  const types = get(row, "types", "Types");
  return `
    <div class="modal__head">
      <h2>${id ? "编辑建筑内容" : "新建建筑"}</h2>
      <button class="btn ghost small" type="button" data-close-modal>关闭</button>
    </div>
    <div class="editor-stack">
      <form id="buildingForm" class="editor-block">
        <div class="section-title"><h3>基础资料</h3><button class="btn primary small" type="submit">保存基础</button></div>
        <div class="modal__body compact">
          <div class="field"><label>名称</label><input name="name" value="${escapeHtml(get(row, "name", "Name"))}" required /></div>
          <div class="field"><label>年代</label><input name="year" type="number" value="${escapeHtml(get(row, "year", "Year") || "")}" /></div>
          <div class="field wide"><label>地址</label><input name="address" value="${escapeHtml(get(row, "address", "Address"))}" /></div>
          <div class="field"><label>类型</label><input name="types" value="${escapeHtml(Array.isArray(types) ? types.join(",") : types)}" placeholder="cultural,historical" /></div>
          <div class="field"><label>保护等级</label><select name="protectionLevel">
            ${option("national", "国家级", get(row, "protectionLevel", "ProtectionLevel"))}
            ${option("province", "省级", get(row, "protectionLevel", "ProtectionLevel"))}
            ${option("city", "市级", get(row, "protectionLevel", "ProtectionLevel"))}
          </select></div>
          <div class="field"><label>年代标签</label><select name="eraTag">
            ${option("pre_republic", "民国前", get(row, "eraTag", "EraTag"))}
            ${option("republic", "民国", get(row, "eraTag", "EraTag"))}
            ${option("prc", "建国后", get(row, "eraTag", "EraTag"))}
            ${option("modern", "近现代", get(row, "eraTag", "EraTag"))}
          </select></div>
          <div class="field"><label>排序权重</label><input name="sortWeight" type="number" value="${escapeHtml(get(row, "sortWeight", "SortWeight") || 0)}" /></div>
          <div class="field"><label>纬度</label><input name="latitude" type="number" step="0.000001" value="${escapeHtml(get(row, "latitude", "Latitude") || "")}" /></div>
          <div class="field"><label>经度</label><input name="longitude" type="number" step="0.000001" value="${escapeHtml(get(row, "longitude", "Longitude") || "")}" /></div>
          <div class="field wide"><label>封面 URL${uploadControl("coverURL", get(row, "coverURL", "CoverURL", "coverImage"), "image/*")}</label></div>
          <div class="field wide"><label>描述</label><textarea name="description">${escapeHtml(get(row, "description", "Description"))}</textarea></div>
        </div>
      </form>
      ${id ? renderBuildingDetailSections(id, bundle) : `<div class="empty">保存基础资料后，可继续维护媒体、图文和历史记录。</div>`}
    </div>
  `;
}

function renderBuildingDetailSections(id, bundle) {
  return `
    <div class="editor-block">
      <div class="section-title"><h3>分区图文</h3></div>
      <div class="richtext-grid">
        ${SECTIONS.map(
          (section) => `
            <label class="richtext-box">
              <span>${section.label}<small>${section.desc}</small></span>
              <textarea data-richtext="${section.key}">${escapeHtml(bundle.richtext[section.key] || "")}</textarea>
              <button class="btn ghost small" type="button" data-save-richtext="${section.key}">保存${section.label}</button>
            </label>
          `,
        ).join("")}
      </div>
    </div>
    <div class="editor-block">
      <div class="section-title"><h3>建筑媒体</h3></div>
      <div class="inline-form">
        <select id="newMediaSection">${SECTIONS.map((section) => option(section.key, section.label)).join("")}</select>
        <select id="newMediaType">${option("image", "图片")}${option("video", "视频")}${option("panorama", "全景")}</select>
        ${uploadControl("newMediaURL", "", "image/*,video/*")}
        <button class="btn primary small" id="addMediaBtn" type="button">新增媒体</button>
      </div>
      <div class="detail-list">
        ${bundle.media.map((item) => renderMediaRow(id, item)).join("") || `<div class="empty slim">暂无媒体</div>`}
      </div>
    </div>
    <div class="editor-block">
      <div class="section-title"><h3>历史沿革</h3></div>
      <div class="inline-form history-new">
        <select id="newHistoryType">${option("ownership", "权属沿革")}${option("restoration", "修缮记录")}</select>
        <input id="newHistoryDate" placeholder="时间，如 1923年" />
        <input id="newHistoryTitle" placeholder="标题" />
        <input id="newHistorySort" type="number" placeholder="排序" />
        <button class="btn primary small" id="addHistoryBtn" type="button">新增记录</button>
        <textarea id="newHistoryContent" placeholder="记录内容"></textarea>
      </div>
      <div class="detail-list">
        ${bundle.history.map((item) => renderHistoryRow(id, item)).join("") || `<div class="empty slim">暂无历史记录</div>`}
      </div>
    </div>
  `;
}

function renderMediaRow(buildingID, item) {
  const id = get(item, "id", "ID");
  return `
    <div class="detail-row media-row" data-media-row="${id}">
      <select data-media-field="section">${SECTIONS.map((section) => option(section.key, section.label, get(item, "section", "Section"))).join("")}</select>
      <select data-media-field="type">${option("image", "图片", get(item, "type", "Type"))}${option("video", "视频", get(item, "type", "Type"))}${option("panorama", "全景", get(item, "type", "Type"))}</select>
      <input data-media-field="title" placeholder="标题" value="${escapeHtml(get(item, "title", "Title"))}" />
      ${uploadControl("url", get(item, "url", "URL"), "image/*,video/*", 'data-media-field="url"')}
      <input data-media-field="sortOrder" type="number" value="${escapeHtml(get(item, "sortOrder", "SortOrder") || 0)}" />
      <div class="actions">
        <button class="btn ghost small" type="button" data-save-media="${buildingID}:${id}">保存</button>
        <button class="btn danger small" type="button" data-delete-media="${buildingID}:${id}">删除</button>
      </div>
    </div>
  `;
}

function renderHistoryRow(buildingID, item) {
  const id = get(item, "id", "ID");
  return `
    <div class="detail-row history-row" data-history-row="${id}">
      <select data-history-field="recordType">${option("ownership", "权属沿革", get(item, "recordType", "RecordType"))}${option("restoration", "修缮记录", get(item, "recordType", "RecordType"))}</select>
      <input data-history-field="occurredAt" value="${escapeHtml(get(item, "occurredAt", "OccurredAt", "recordDate"))}" />
      <input data-history-field="title" value="${escapeHtml(get(item, "title", "Title"))}" />
      <input data-history-field="sortOrder" type="number" value="${escapeHtml(get(item, "sortOrder", "SortOrder") || 0)}" />
      <textarea data-history-field="content">${escapeHtml(get(item, "content", "Content"))}</textarea>
      <div class="actions">
        <button class="btn ghost small" type="button" data-save-history="${buildingID}:${id}">保存</button>
        <button class="btn danger small" type="button" data-delete-history="${buildingID}:${id}">删除</button>
      </div>
    </div>
  `;
}

function bindBuildingEditor(id, row) {
  const modal = document.querySelector(".modal");
  modal.querySelectorAll("[data-close-modal]").forEach((button) => button.addEventListener("click", closeModal));
  bindUploadInputs(modal);
  modal.querySelector("#buildingForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload = {
      name: form.get("name"),
      address: form.get("address"),
      coverURL: form.get("coverURL"),
      types: String(form.get("types") || "").split(",").map((item) => item.trim()).filter(Boolean),
      description: form.get("description"),
      year: Number(form.get("year") || 0),
      eraTag: form.get("eraTag"),
      protectionLevel: form.get("protectionLevel"),
      sortWeight: Number(form.get("sortWeight") || 0),
      latitude: Number(form.get("latitude") || 0),
      longitude: Number(form.get("longitude") || 0),
      status: get(row, "status", "Status") || "draft",
    };
    const saved = await api(id ? `/admin/v1/buildings/${id}` : "/admin/v1/buildings", { method: id ? "PATCH" : "POST", body: payload });
    toast("建筑基础已保存");
    if (!id) {
      closeModal();
      await loadRoute();
    } else {
      await openBuildingModal(id || get(saved, "id", "ID"));
    }
  });
  modal.querySelectorAll("[data-save-richtext]").forEach((button) => {
    button.addEventListener("click", async () => {
      const section = button.dataset.saveRichtext;
      await api(`/admin/v1/buildings/${id}/richtext`, {
        method: "PUT",
        body: { section, content: modal.querySelector(`[data-richtext="${section}"]`).value },
      });
      toast("图文内容已保存");
    });
  });
  modal.querySelector("#addMediaBtn")?.addEventListener("click", async () => {
    const url = modal.querySelector('[name="newMediaURL"]').value.trim();
    if (!url) return toast("请先上传或填写媒体 URL");
    await api(`/admin/v1/buildings/${id}/media`, {
      method: "POST",
      body: { items: [{ section: modal.querySelector("#newMediaSection").value, type: modal.querySelector("#newMediaType").value, url }] },
    });
    toast("媒体已新增");
    await openBuildingModal(id);
  });
  modal.querySelectorAll("[data-save-media]").forEach((button) => {
    button.addEventListener("click", async () => {
      const [, mediaID] = button.dataset.saveMedia.split(":");
      const rowEl = modal.querySelector(`[data-media-row="${CSS.escape(mediaID)}"]`);
      await api(`/admin/v1/buildings/${id}/media/${mediaID}`, {
        method: "PATCH",
        body: {
          section: rowEl.querySelector('[data-media-field="section"]').value,
          type: rowEl.querySelector('[data-media-field="type"]').value,
          title: rowEl.querySelector('[data-media-field="title"]').value,
          url: rowEl.querySelector('[data-media-field="url"]').value,
          sortOrder: Number(rowEl.querySelector('[data-media-field="sortOrder"]').value || 0),
        },
      });
      toast("媒体已保存");
    });
  });
  modal.querySelectorAll("[data-delete-media]").forEach((button) => {
    button.addEventListener("click", async () => {
      const [, mediaID] = button.dataset.deleteMedia.split(":");
      await api(`/admin/v1/buildings/${id}/media/${mediaID}`, { method: "DELETE" });
      toast("媒体已删除");
      await openBuildingModal(id);
    });
  });
  modal.querySelector("#addHistoryBtn")?.addEventListener("click", async () => {
    await api(`/admin/v1/buildings/${id}/history`, {
      method: "POST",
      body: {
        recordType: modal.querySelector("#newHistoryType").value,
        occurredAt: modal.querySelector("#newHistoryDate").value,
        title: modal.querySelector("#newHistoryTitle").value,
        content: modal.querySelector("#newHistoryContent").value,
        sortOrder: Number(modal.querySelector("#newHistorySort").value || 0),
      },
    });
    toast("历史记录已新增");
    await openBuildingModal(id);
  });
  modal.querySelectorAll("[data-save-history]").forEach((button) => {
    button.addEventListener("click", async () => {
      const [, historyID] = button.dataset.saveHistory.split(":");
      const rowEl = modal.querySelector(`[data-history-row="${CSS.escape(historyID)}"]`);
      await api(`/admin/v1/buildings/${id}/history/${historyID}`, {
        method: "PATCH",
        body: {
          recordType: rowEl.querySelector('[data-history-field="recordType"]').value,
          occurredAt: rowEl.querySelector('[data-history-field="occurredAt"]').value,
          title: rowEl.querySelector('[data-history-field="title"]').value,
          content: rowEl.querySelector('[data-history-field="content"]').value,
          sortOrder: Number(rowEl.querySelector('[data-history-field="sortOrder"]').value || 0),
        },
      });
      toast("历史记录已保存");
    });
  });
  modal.querySelectorAll("[data-delete-history]").forEach((button) => {
    button.addEventListener("click", async () => {
      const [, historyID] = button.dataset.deleteHistory.split(":");
      await api(`/admin/v1/buildings/${id}/history/${historyID}`, { method: "DELETE" });
      toast("历史记录已删除");
      await openBuildingModal(id);
    });
  });
}

async function openProductModal(id) {
  const row = id ? findRow(id) : {};
  openModal(`<div class="modal__head"><h2>${id ? "编辑商品内容" : "新建商品"}</h2><button class="btn ghost small" type="button" data-close-modal>关闭</button></div><div class="empty">正在读取商品内容</div>`);
  const bundle = id ? await loadProductBundle(id) : { skus: [], slots: [] };
  setModalContent(renderProductEditor(id, row, bundle));
  bindProductEditor(id);
}

async function loadProductBundle(id) {
  const skus = await apiMaybe(`/api/v1/products/${id}/skus`, []);
  const slotsPage = await apiMaybe(`/api/v1/products/${id}/slots`, { list: [] });
  return {
    skus: Array.isArray(skus) ? skus : [],
    slots: listOf(slotsPage),
  };
}

function renderProductEditor(id, row, bundle) {
  return `
    <form id="productForm">
      <div class="modal__head">
        <h2>${id ? "编辑商品内容" : "新建商品"}</h2>
        <button class="btn ghost small" type="button" data-close-modal>关闭</button>
      </div>
      <div class="editor-stack">
        <div class="editor-block">
          <div class="section-title"><h3>基础资料</h3><button class="btn primary small" type="submit">保存商品</button></div>
          <div class="modal__body compact">
            <div class="field"><label>名称</label><input name="name" value="${escapeHtml(get(row, "name", "Name"))}" required /></div>
            <div class="field"><label>类型</label><select name="type">
              ${option("physical", "文创商品", get(row, "type", "Type"))}
              ${option("service", "研学服务", get(row, "type", "Type"))}
            </select></div>
            <div class="field"><label>排序权重</label><input name="sortWeight" type="number" value="${escapeHtml(get(row, "sortWeight", "SortWeight") || 0)}" /></div>
            <div class="field wide"><label>封面 URL${uploadControl("coverUrl", get(row, "coverURL", "CoverURL", "coverUrl"), "image/*")}</label></div>
            <div class="field wide"><label>描述</label><textarea name="description">${escapeHtml(get(row, "description", "Description"))}</textarea></div>
          </div>
        </div>
        ${
          id
            ? `<div class="editor-block">
                <div class="section-title"><h3>SKU 价格库存</h3><button class="btn ghost small" type="button" id="addSkuRowBtn">新增 SKU</button></div>
                <div class="detail-list" id="skuRows">${bundle.skus.map(renderSkuRow).join("") || renderSkuRow({})}</div>
              </div>
              <div class="editor-block">
                <div class="section-title"><h3>研学服务时段</h3><button class="btn ghost small" type="button" id="addSlotRowBtn">新增时段</button></div>
                <div class="detail-list" id="slotRows">${bundle.slots.map(renderSlotRow).join("") || renderSlotRow({})}</div>
              </div>`
            : `<div class="empty">保存商品后，可继续维护 SKU 和研学服务时段。</div>`
        }
      </div>
    </form>
  `;
}

function renderSkuRow(item) {
  const yuan = Number(get(item, "price", "Price") || 0);
  return `
    <div class="detail-row sku-row">
      <input data-sku-field="name" placeholder="SKU 名称" value="${escapeHtml(get(item, "skuName", "name", "Name"))}" />
      <input data-sku-field="price" type="number" step="0.01" placeholder="价格（元）" value="${escapeHtml(yuan || "")}" />
      <input data-sku-field="stock" type="number" placeholder="库存" value="${escapeHtml(get(item, "stock", "Stock") || "")}" />
      ${uploadControl("imageUrl", get(item, "imageUrl", "ImageURL"), "image/*", 'data-sku-field="imageUrl"')}
      <input data-sku-field="sortOrder" type="number" placeholder="排序" value="${escapeHtml(get(item, "sortOrder", "SortOrder") || "")}" />
      <button class="btn danger small" type="button" data-remove-row>移除</button>
    </div>
  `;
}

function renderSlotRow(item) {
  const slotStart = get(item, "slotStart", "SlotStart");
  const date = get(item, "slotDate", "SlotDate") || (slotStart ? String(slotStart).slice(0, 10) : "");
  const time = get(item, "slotTime", "SlotTime") || (slotStart ? String(slotStart).slice(11, 16) : "");
  return `
    <div class="detail-row slot-row">
      <input data-slot-field="slotDate" type="date" value="${escapeHtml(date)}" />
      <input data-slot-field="slotTime" type="time" value="${escapeHtml(time)}" />
      <input data-slot-field="capacity" type="number" placeholder="容量" value="${escapeHtml(get(item, "capacity", "Capacity") || "")}" />
      <span class="tag blue">剩余 ${escapeHtml(get(item, "remaining", "Remaining") || "-")}</span>
      <button class="btn danger small" type="button" data-remove-row>移除</button>
    </div>
  `;
}

function bindProductEditor(id) {
  const modal = document.querySelector(".modal");
  modal.querySelectorAll("[data-close-modal]").forEach((button) => button.addEventListener("click", closeModal));
  bindUploadInputs(modal);
  modal.querySelector("#addSkuRowBtn")?.addEventListener("click", () => {
    modal.querySelector("#skuRows").insertAdjacentHTML("beforeend", renderSkuRow({}));
    bindUploadInputs(modal);
  });
  modal.querySelector("#addSlotRowBtn")?.addEventListener("click", () => {
    modal.querySelector("#slotRows").insertAdjacentHTML("beforeend", renderSlotRow({}));
  });
  modal.addEventListener("click", (event) => {
    if (event.target.matches("[data-remove-row]")) event.target.closest(".detail-row")?.remove();
  });
  modal.querySelector("#productForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const body = {
      name: form.get("name"),
      type: form.get("type"),
      coverUrl: form.get("coverUrl"),
      description: form.get("description"),
      sortWeight: Number(form.get("sortWeight") || 0),
    };
    if (id) {
      body.skus = collectSkuRows(modal);
      body.slots = collectSlotRows(modal);
    }
    const saved = await api(id ? `/admin/v1/products/${id}` : "/admin/v1/products", { method: id ? "PATCH" : "POST", body });
    toast("商品已保存");
    if (!id) {
      closeModal();
      await loadRoute();
    } else {
      await openProductModal(id || get(saved, "id", "ID"));
    }
  });
}

function collectSkuRows(root) {
  return [...root.querySelectorAll(".sku-row")]
    .map((row, index) => {
      const name = row.querySelector('[data-sku-field="name"]').value.trim();
      const priceYuan = Number(row.querySelector('[data-sku-field="price"]').value || 0);
      return {
        name,
        price: Math.round(priceYuan * 100),
        stock: Number(row.querySelector('[data-sku-field="stock"]').value || 0),
        imageUrl: row.querySelector('[data-sku-field="imageUrl"]').value.trim(),
        sortOrder: Number(row.querySelector('[data-sku-field="sortOrder"]').value || index + 1),
      };
    })
    .filter((item) => item.name);
}

function collectSlotRows(root) {
  return [...root.querySelectorAll(".slot-row")]
    .map((row) => ({
      slotDate: row.querySelector('[data-slot-field="slotDate"]').value,
      slotTime: row.querySelector('[data-slot-field="slotTime"]').value,
      capacity: Number(row.querySelector('[data-slot-field="capacity"]').value || 0),
    }))
    .filter((item) => item.slotDate && item.slotTime);
}

async function updateBuildingStatus(id, status) {
  await api(`/admin/v1/buildings/${id}/status`, { method: "PATCH", body: { status } });
  toast("建筑状态已更新");
  await loadRoute();
}

async function updateBuildingSort(id, sortWeight) {
  await api(`/admin/v1/buildings/${id}/sort`, { method: "PATCH", body: { sortWeight } });
  toast("排序已更新");
}

async function updateProductStatus(id, status) {
  await api(`/admin/v1/products/${id}/status`, { method: "PATCH", body: { status } });
  toast("商品状态已更新");
  await loadRoute();
}

async function auditPost(id, action) {
  await api(`/admin/v1/posts/${id}/audit`, {
    method: "POST",
    body: { action, reason: action === "reject" ? "后台审核拒绝" : "" },
  });
  toast(action === "approve" ? "帖子已通过" : "帖子已拒绝");
  await loadRoute();
}

async function banUser(id, action) {
  await api(`/admin/v1/users/${id}/ban`, {
    method: "POST",
    body: { action, reason: action === "ban" ? "后台封禁" : "" },
  });
  toast(action === "ban" ? "用户已封禁" : "用户已解封");
  await loadRoute();
}

async function resolveFeedback(id) {
  await api(`/admin/v1/feedback/${id}`, {
    method: "PATCH",
    body: { status: "resolved", adminReply: "已处理" },
  });
  toast("反馈已处理");
  await loadRoute();
}

async function saveFeature(key, value) {
  await api("/admin/v1/config/features", { method: "PATCH", body: { [key]: value } });
  toast("功能开关已保存");
  await loadRoute();
}

function openModal(innerHTML) {
  const mask = document.createElement("div");
  mask.className = "drawer-mask";
  mask.innerHTML = `<div class="modal">${innerHTML}</div>`;
  document.body.appendChild(mask);
  mask.querySelectorAll("[data-close-modal]").forEach((button) => button.addEventListener("click", closeModal));
}

function setModalContent(innerHTML) {
  const modal = document.querySelector(".modal");
  if (modal) modal.innerHTML = innerHTML;
}

function closeModal() {
  document.querySelector(".drawer-mask")?.remove();
}

function toast(message) {
  document.querySelector(".toast")?.remove();
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = message;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2400);
}

loadRoute();
