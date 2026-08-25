import { request } from "@/api/request";
import {
  buildings,
  historyRecords,
  homePayload,
  mediaByBuilding,
  messages,
  mockAgreement,
  mockFlags,
  orders,
  pageOf,
  products,
  resourcesByBuilding,
  serviceSlots,
} from "@/data/mock";
import type {
  Agreement,
  BuildingDetail,
  BuildingHistory,
  BuildingMedia,
  BuildingResource,
  BuildingSection,
  BuildingSummary,
  FeatureFlags,
  HomePayload,
  MessageItem,
  OrderItem,
  PageResult,
  PostSummary,
  ProductDetail,
  ProductSummary,
  ProductType,
  Reply,
  ServiceSlot,
  UserProfile,
} from "@/types/domain";
import type { LanternFestivalArticle } from "@/types/domain";
import {
  isMockFavorited,
  readMockMessages,
  readMockOrders,
  withMockMessageReadState,
  withMockOrderState,
} from "@/utils/mockRuntime";

const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

const withBuildingFavorite = <T extends BuildingSummary>(item: T): T => ({
  ...item,
  isFavorited: isMockFavorited("building", item.id, Boolean(item.isFavorited)),
});

const withProductFavorite = <T extends ProductSummary>(item: T): T => ({
  ...item,
  isFavorited: isMockFavorited("product", item.id, Boolean(item.isFavorited)),
});

// 商城接口使用 coverUrl，页面组件统一使用 coverImage。这里集中适配，避免接口字段变化后出现空白商品图。
type ProductApiPayload = {
  id: number;
  type: ProductType;
  name: string;
  coverUrl?: string;
  coverImage?: string;
  status: "on_sale" | "off_sale";
  purchasable?: boolean;
  description?: string;
  images?: string[];
};

const normalizeProductSummary = (item: ProductApiPayload): ProductSummary => ({
  id: item.id,
  type: item.type,
  name: item.name,
  price: 0,
  coverImage: item.coverImage || item.coverUrl || "",
  status: item.status,
  purchasable: Boolean(item.purchasable),
  purchasableHint: item.purchasable ? "可购买" : "可登记",
});

const normalizeProductDetail = (item: ProductApiPayload): ProductDetail => {
  const summary = normalizeProductSummary(item);
  return {
    ...summary,
    description: item.description || "暂无商品介绍",
    images: item.images?.length ? item.images : (summary.coverImage ? [summary.coverImage] : []),
  };
};

type BuildingMediaApiPayload = Omit<Partial<BuildingMedia>, "id" | "section" | "type" | "url"> & {
  id: number;
  section: BuildingSection;
  type: BuildingMedia["type"];
  url: string;
  thumbUrl?: string;
};

// 服务端已统一为 thumbnail；兼容已缓存的旧接口响应，避免视频预览出现空白。
const normalizeBuildingMedia = (item: BuildingMediaApiPayload): BuildingMedia => ({
  id: item.id,
  section: item.section,
  type: item.type,
  url: item.url,
  thumbnail: item.thumbnail || item.thumbUrl || item.url,
  isDownloadable: Boolean(item.isDownloadable),
  sortOrder: item.sortOrder || 0,
  width: item.width,
  height: item.height,
  orientation: item.orientation,
  duration: item.duration,
});

const normalizeLanternArticle = (item: LanternFestivalArticle & { ID?: number; Title?: string; Summary?: string; CoverURL?: string; coverUrl?: string; Content?: string; PublishedAt?: number; IsPinned?: boolean }): LanternFestivalArticle => ({
  id: item.id || item.ID || 0,
  title: item.title || item.Title || "",
  summary: item.summary || item.Summary || "",
  coverURL: item.coverURL || item.coverUrl || item.CoverURL || "",
  content: item.content || item.Content || "",
  publishedAt: item.publishedAt || item.PublishedAt || 0,
  isPinned: item.isPinned || item.IsPinned || false,
});

const homeWithRuntimeState = (): HomePayload => ({
  ...homePayload,
  recommendBuildings: homePayload.recommendBuildings.map(withBuildingFavorite),
  recommendProducts: homePayload.recommendProducts.map(withProductFavorite),
});

async function withMock<T>(apiCall: () => Promise<T>, fallback: T): Promise<T> {
  if (USE_MOCK) return fallback;
  return apiCall();
}

const formatMessageTime = (value: unknown): string => {
  const ts = typeof value === "number" ? value : Date.parse(String(value));
  if (!ts || Number.isNaN(ts)) return "";
  const d = new Date(ts);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const mapServerMessage = (item: Record<string, unknown>): MessageItem => {
  const params = (item.params || {}) as Record<string, unknown>;
  const postId = Number(params.postId) || 0;
  return {
    id: Number(item.id) || 0,
    type: (item.type as MessageItem["type"]) || "system",
    title: String(item.title || ""),
    content: String(item.content || ""),
    isRead: Boolean(item.isRead),
    createdAt: formatMessageTime(item.createdAt),
    source: postId ? { type: "post", id: postId, replyId: Number(params.replyId) || undefined } : { type: "consult", id: 0 },
  };
};

export const cultureApi = {

  chatWithAssistant: (input: { message: string; messages?: Array<{ role: "user" | "assistant"; content: string }> }) =>
    request<{ answer: string; suggestions?: string[] }>({ url: "/ai/chat", method: "POST", data: input }),
  streamChatWithAssistant: async (input: { message: string; messages?: Array<{ role: "user" | "assistant"; content: string }> }, onDelta: (delta: string) => void) => {
    if (typeof fetch !== "function") return cultureApi.chatWithAssistant(input).then((result) => { onDelta(result.answer); return result; });
    const token = uni.getStorageSync("token");
    const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || "https://www.hanjiakeji.cn/api/v1"}/ai/chat/stream`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Client": "miniapp", "X-Client-Version": "1.0.4", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify(input),
    });
    if (!response.ok || !response.body) throw new Error("AI 服务暂时不可用，请稍后重试。");
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let streamedAnswer = "";
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      buffer += decoder.decode(chunk.value, { stream: true });
      const events = buffer.replace(/\r\n/g, "\n").split("\n\n");
      buffer = events.pop() || "";
      for (const event of events) {
        const line = event.split("\n").find((item) => item.startsWith("data:"));
        if (!line) continue;
        const payload = line.slice(5).trim();
        if (payload === "[DONE]") continue;
        try {
          const parsed = JSON.parse(payload) as { delta?: string; error?: string };
          if (parsed.error) throw new Error(parsed.error);
          if (parsed.delta) { streamedAnswer += parsed.delta; onDelta(parsed.delta); }
        } catch (error) {
          if (error instanceof Error && error.message !== "Unexpected end of JSON input") throw error;
        }
      }
    }
    // A proxy may close the stream immediately after the last event without
    // leaving the usual double newline. Consume that final SSE frame too.
    const lastEvent = buffer.trim();
    const lastLine = lastEvent.split("\n").find((item) => item.startsWith("data:"));
    if (lastLine) {
      const payload = lastLine.slice(5).trim();
      if (payload !== "[DONE]") {
        const parsed = JSON.parse(payload) as { delta?: string; error?: string };
        if (parsed.error) throw new Error(parsed.error);
        if (parsed.delta) { streamedAnswer += parsed.delta; onDelta(parsed.delta); }
      }
    }
    if (streamedAnswer.trim()) return { answer: streamedAnswer };
    // Some WebViews/proxies expose the response as a completed fetch without
    // delivering individual SSE frames. Retry through the JSON endpoint so
    // the user still gets the answer instead of a misleading empty fallback.
    const fallback = await cultureApi.chatWithAssistant(input);
    if (fallback.answer) onDelta(fallback.answer);
    return fallback;
  },

  getLanternFestivalArticles: async (page = 1, pageSize = 10) => {
    const result = await request<PageResult<LanternFestivalArticle>>({ url: "/lantern-festival/articles", method: "GET", data: { page, pageSize } });
    return { ...result, list: result.list.map(normalizeLanternArticle) };
  },
  getLanternFestivalArticle: async (id: number) => normalizeLanternArticle(await request<LanternFestivalArticle>({ url: `/lantern-festival/articles/${id}`, method: "GET" })),
  wxLogin: (code: string) => request<{ token: string }>({ url: "/auth/wx-login", method: "POST", data: { code } }),
  getMe: () => request<{ id: number; nickname: string; avatarUrl: string; phone?: string }>({ url: "/user/me", method: "GET" }),
  updateMe: (input: { nickname?: string; avatar?: string }) => request<void>({ url: "/user/me", method: "PATCH" as never, data: input }),
  bindPhone: (code: string) => request<void>({ url: "/user/bind-phone", method: "POST", data: { code } }),
  getAvatarUploadSignature: (fileName: string) => request<{ presignedUrl: string }>({ url: "/uploads/signature", method: "POST", data: { scene: "avatar", fileType: "image", fileName } }),
  finishAvatarUpload: (url: string) => request<{ status: "approved" | "pending" }>({ url: "/uploads/finish", method: "POST", data: { scene: "avatar", fileType: "image", url } }),
  logout: () => request<void>({ url: "/auth/logout", method: "POST" }),
  getFavorites: (targetType: "building" | "post" | "product") => request<PageResult<{ targetId: number; targetType: string }>>({ url: "/favorites", method: "GET", data: { targetType, page: 1, pageSize: 50 } }),
  getUnreadCount: () => request<{ unread: number }>({ url: "/messages/unread-count", method: "GET" }),
  markMessagesRead: (input: { ids?: number[]; all?: boolean }) => request<void>({ url: "/messages/read", method: "POST", data: input }),
  getHome: () => withMock<HomePayload>(() => request({ url: "/home", method: "GET" }), homeWithRuntimeState()),
  getAgreement: () => withMock<Agreement>(() => request({ url: "/agreement/current", method: "GET" }), mockAgreement),
  getFeatures: () => withMock<FeatureFlags>(() => request({ url: "/config/features", method: "GET" }), mockFlags),
  getBuildings: (params: { keyword?: string; types?: string; protectionLevel?: string; eraTag?: string; province?: string; city?: string; district?: string; page?: number; pageSize?: number }) => {
    const keyword = params.keyword?.trim();
    const filtered = buildings.filter((item) => {
      const keywordOk = !keyword || item.name.includes(keyword) || item.address.includes(keyword);
      const typeOk = !params.types || params.types.split(",").every((type) => item.types.includes(type));
      const levelOk = !params.protectionLevel || item.protectionLevel === params.protectionLevel;
      const eraOk = !params.eraTag || item.eraTag === params.eraTag;
      const provinceOk = !params.province || item.province === params.province;
      const cityOk = !params.city || item.city === params.city;
      const districtOk = !params.district || item.district === params.district;
      return keywordOk && typeOk && levelOk && eraOk && provinceOk && cityOk && districtOk;
    });
    return withMock<PageResult<BuildingSummary>>(
      () => request({ url: "/buildings", method: "GET", data: params }),
      pageOf(filtered.map(withBuildingFavorite), params.page, params.pageSize),
    );
  },
  getBuildingDetail: (id: number) =>
    withMock<BuildingDetail>(
      () => request({ url: `/buildings/${id}`, method: "GET" }),
      withBuildingFavorite(buildings.find((item) => item.id === id) || buildings[0]),
    ),
  getBuildingMedia: (id: number, section: BuildingSection) =>
    withMock<BuildingMedia[]>(
      async () => (await request<BuildingMediaApiPayload[]>({ url: `/buildings/${id}/media`, method: "GET", data: { section } })).map(normalizeBuildingMedia),
      (mediaByBuilding[id] || mediaByBuilding[1]).filter((item) => item.section === section),
    ),
  getBuildingRichText: (id: number, section: BuildingSection) =>
    withMock<{ section: BuildingSection; content: string; updatedAt: string }>(
      () => request({ url: `/buildings/${id}/richtext`, method: "GET", data: { section } }),
      {
        section,
        content:
          section === "archive"
            ? "历史权属、修缮档案与图纸资料在此集中展示。目前支持在线预览，暂不提供下载。"
            : section === "restoration"
              ? "展示修复前后对比、材料工艺与施工记录，帮助公众理解文保修缮过程。"
              : "通过图片、视频与文字介绍建筑历史沿革、建筑特色与文化价值。",
        updatedAt: "2026-05-01T00:00:00+08:00",
      },
    ),
  getBuildingHistory: (id: number) =>
    withMock<BuildingHistory[]>(() => request({ url: `/buildings/${id}/history`, method: "GET" }), historyRecords),
  getBuildingResources: (id: number) =>
    withMock<BuildingResource[]>(
      () => request({ url: `/buildings/${id}/resources`, method: "GET" }),
      resourcesByBuilding[id] || resourcesByBuilding[1],
    ),
  getProducts: (type: "physical" | "virtual") =>
    withMock<PageResult<ProductSummary>>(
      async () => {
        const data = await request<PageResult<ProductApiPayload>>({ url: "/products", method: "GET", data: { type } });
        return { ...data, list: data.list.map((item) => normalizeProductSummary(item)) };
      },
      pageOf(products.filter((item) => item.type === type).map(withProductFavorite)),
    ),
  getProductDetail: (id: number) =>
    withMock<ProductDetail>(
      async () => normalizeProductDetail(await request<ProductApiPayload>({ url: `/products/${id}`, method: "GET" })),
      withProductFavorite(products.find((item) => item.id === id) || products[0]),
    ),
  getServiceSlots: (id: number) =>
    withMock<ServiceSlot[]>(() => request({ url: `/products/${id}/slots`, method: "GET" }), serviceSlots),
  getOrders: (status?: string) => {
    const list = [...readMockOrders(), ...orders].map(withMockOrderState);
    const filtered = status && status !== "all" ? list.filter((item) => item.status === status) : list;
    return withMock<PageResult<OrderItem>>(() => request({ url: "/orders", method: "GET", data: { status } }), pageOf(filtered));
  },
  getPosts: (options: { sort: "latest" | "hot"; mine?: boolean; keyword?: string; buildingId?: number; page?: number; pageSize?: number }) => request<PageResult<PostSummary>>({
    url: "/posts",
    method: "GET",
    data: {
      sort: options.sort,
      ...(options.mine ? { mine: 1 } : {}),
      ...(options.keyword ? { keyword: options.keyword } : {}),
      ...(options.buildingId ? { buildingId: options.buildingId } : {}),
      page: options.page || 1,
      pageSize: options.pageSize || 20,
    },
  }),
  createPost: (input: { title: string; content: string; buildingId: number; mediaUrls: string[] }) =>
    request<PostSummary>({ url: "/posts", method: "POST", data: input, header: { "X-Idempotency-Key": `${Date.now()}-${Math.random().toString(36).slice(2)}` } }),
  createReply: (postId: number, input: { content: string; parentReplyId?: number }) =>
    request<Reply>({ url: `/posts/${postId}/replies`, method: "POST", data: input }),
  createFeedback: (input: { content: string; contact?: string; mediaUrls?: string[] }) =>
    request<{ id: number; content: string; status: string; createdAt: number }>({ url: "/feedback", method: "POST", data: input }),
  likePost: (postId: number) => request<void>({ url: `/posts/${postId}/like`, method: "POST" }),
  unlikePost: (postId: number) => request<void>({ url: `/posts/${postId}/like`, method: "DELETE" }),
  addFavorite: (targetType: "building" | "post" | "product", targetId: number) => request<void>({ url: "/favorites", method: "POST", data: { targetType, targetId } }),
  removeFavorite: (targetType: "building" | "post" | "product", targetId: number) => request<void>({ url: "/favorites", method: "DELETE", data: { targetType, targetId } }),
  getUploadSignature: (scene: "post" | "reply", fileType: "image" | "video", fileName: string) =>
    request<{ presignedUrl: string }>({ url: "/uploads/signature", method: "POST", data: { scene: scene === "reply" ? "post" : scene, fileType, fileName } }),
  finishUpload: (scene: "post" | "reply", fileType: "image" | "video", url: string) =>
    request<{ status: "approved" | "pending" }>({ url: "/uploads/finish", method: "POST", data: { scene, fileType, url } }),
  getPostDetail: (id: number) => request<PostSummary>({ url: `/posts/${id}`, method: "GET" }),
  getReplies: (postId: number) => request<PageResult<Reply>>({ url: `/posts/${postId}/replies`, method: "GET" }),
  getMessages: () =>
    withMock<PageResult<MessageItem>>(
      // 后端返回 params 扩展字段与毫秒时间戳，页面消费的是 source 结构
      // 与可读时间；不映射的话真实消息 source 为 undefined，点击跳转
      // 读取 source.type 时会抛错。
      () => request<PageResult<Record<string, unknown>>>({ url: "/messages", method: "GET" }).then((result) => ({ ...result, list: result.list.map(mapServerMessage) })),
      pageOf([...readMockMessages(), ...messages].map(withMockMessageReadState)),
    ),
};
