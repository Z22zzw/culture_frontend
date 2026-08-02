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
  posts,
  products,
  replies,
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
  Reply,
  ServiceSlot,
} from "@/types/domain";
import {
  isMockFavorited,
  readMockMessages,
  readMockOrders,
  readMockPosts,
  readMockReplies,
  withMockReplyChildren,
  withMockMessageReadState,
  withMockOrderState,
} from "@/utils/mockRuntime";

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== "false";

const withBuildingFavorite = <T extends BuildingSummary>(item: T): T => ({
  ...item,
  isFavorited: isMockFavorited("building", item.id, Boolean(item.isFavorited)),
});

const withProductFavorite = <T extends ProductSummary>(item: T): T => ({
  ...item,
  isFavorited: isMockFavorited("product", item.id, Boolean(item.isFavorited)),
});

const withPostFavorite = <T extends PostSummary>(item: T): T => ({
  ...item,
  isFavorited: isMockFavorited("post", item.id, Boolean(item.isFavorited)),
});

const homeWithRuntimeState = (): HomePayload => ({
  ...homePayload,
  recommendBuildings: homePayload.recommendBuildings.map(withBuildingFavorite),
  recommendProducts: homePayload.recommendProducts.map(withProductFavorite),
});

type RawRecord = Record<string, any>;

const asList = (value: unknown): any[] => (Array.isArray(value) ? value : []);

const read = <T = any>(item: RawRecord | null | undefined, ...keys: string[]): T | undefined => {
  if (!item) return undefined;
  for (const key of keys) {
    const value = item[key];
    if (value !== undefined && value !== null) return value as T;
  }
  return undefined;
};

const toNumber = (value: unknown, fallback = 0) => {
  const next = Number(value);
  return Number.isFinite(next) ? next : fallback;
};

const toDateString = (value: unknown) => {
  if (!value) return "";
  if (typeof value === "number") return new Date(value).toISOString();
  return String(value);
};

const eraLabel = (value: string) => {
  const map: Record<string, string> = {
    pre_republic: "民国前",
    republic: "民国",
    prc: "建国后",
    modern: "近现代",
    qing: "明清",
  };
  return map[value] || value || "";
};

const protectionLevelLabel = (value: string) => {
  const map: Record<string, string> = {
    world: "世界级",
    national: "国家级",
    province: "省级",
    provincial: "省级",
    city: "市级",
    municipal: "市级",
    district: "区级",
    none: "未定级",
  };
  return map[value] || value || "";
};

const normalizePage = <T>(payload: any, mapper: (item: RawRecord) => T): PageResult<T> => {
  const list = asList(read(payload, "list", "List")).map((item) => mapper(item as RawRecord));
  return {
    list,
    total: toNumber(read(payload, "total", "Total"), list.length),
    page: toNumber(read(payload, "page", "Page"), 1),
    pageSize: toNumber(read(payload, "pageSize", "PageSize"), list.length || 10),
  };
};

const normalizeBuilding = <T extends BuildingSummary = BuildingSummary>(item: RawRecord): T => {
  const eraTag = String(read(item, "eraTag", "EraTag") || "");
  const protectionLevel = String(read(item, "protectionLevel", "ProtectionLevel") || "");
  const viewCount = toNumber(read(item, "viewCount", "ViewCount"), 0);
  const favoriteCount = toNumber(read(item, "favoriteCount", "FavoriteCount"), 0);
  return {
    id: toNumber(read(item, "id", "ID")),
    name: String(read(item, "name", "Name") || ""),
    types: asList(read(item, "types", "Types")).map(String),
    era: String(read(item, "era", "Era") || eraLabel(eraTag)),
    year: toNumber(read(item, "year", "Year"), undefined as unknown as number),
    eraTag,
    protectionLevel: protectionLevelLabel(protectionLevel),
    address: String(read(item, "address", "Address") || ""),
    coverImage: String(read(item, "coverImage", "coverURL", "coverUrl", "CoverURL") || ""),
    galleryImages: asList(read(item, "galleryImages", "GalleryImages")).map(String),
    sortWeight: toNumber(read(item, "sortWeight", "SortWeight"), 0),
    isFavorited: Boolean(read(item, "isFavorited", "IsFavorited")),
    stats: { viewCount, favoriteCount },
  } as unknown as T;
};

const normalizeProduct = <T extends ProductSummary = ProductSummary>(item: RawRecord): T => ({
  id: toNumber(read(item, "id", "ID")),
  type: (read(item, "type", "Type") || "physical") as ProductSummary["type"],
  name: String(read(item, "name", "Name") || ""),
  price: toNumber(read(item, "price", "Price"), 0),
  coverImage: String(read(item, "coverImage", "coverURL", "coverUrl", "CoverURL") || ""),
  status: (read(item, "status", "Status") || "off_sale") as ProductSummary["status"],
  purchasable: Boolean(read(item, "purchasable", "Purchasable")),
  purchasableHint: String(read(item, "purchasableHint", "PurchasableHint") || ""),
  building: read(item, "building", "Building"),
  isFavorited: Boolean(read(item, "isFavorited", "IsFavorited")),
}) as T;

const normalizeProductDetail = (item: RawRecord): ProductDetail => {
  const summary = normalizeProduct<ProductDetail>(item);
  const cover = summary.coverImage;
  return {
    ...summary,
    images: asList(read(item, "images", "Images")).map(String).filter(Boolean).length
      ? asList(read(item, "images", "Images")).map(String)
      : cover
        ? [cover]
        : [],
    description: String(read(item, "description", "Description") || ""),
    skus: asList(read(item, "skus", "Skus", "SKUs")).map((sku) => ({
      id: toNumber(read(sku as RawRecord, "id", "ID")),
      skuName: String(read(sku as RawRecord, "skuName", "name", "Name") || ""),
      price: toNumber(read(sku as RawRecord, "price", "Price"), summary.price),
      stock: toNumber(read(sku as RawRecord, "stock", "Stock"), 0),
    })),
  };
};

const normalizePost = (item: RawRecord): PostSummary => {
  const id = toNumber(read(item, "id", "ID"));
  const userId = toNumber(read(item, "userId", "userID", "UserID"), 0);
  const buildingId = toNumber(read(item, "buildingId", "buildingID", "BuildingID"), 0);
  const content = String(read(item, "content", "Content") || "");
  return {
    id,
    title: String(read(item, "title", "Title") || `社区留言 #${id}`),
    content,
    mediaUrls: asList(read(item, "mediaUrls", "MediaURLs")).map(String),
    user: read(item, "user", "User") || { id: userId, nickname: userId ? `用户 ${userId}` : "社区用户", avatar: "" },
    createdAt: toDateString(read(item, "createdAt", "CreatedAt")),
    status: (read(item, "status", "Status") || "pending") as PostSummary["status"],
    likeCount: toNumber(read(item, "likeCount", "LikeCount"), 0),
    replyCount: toNumber(read(item, "replyCount", "ReplyCount"), 0),
    isLiked: Boolean(read(item, "isLiked", "IsLiked")),
    isFavorited: Boolean(read(item, "isFavorited", "IsFavorited")),
    building: read(item, "building", "Building") || (buildingId ? { id: buildingId, name: `建筑 ${buildingId}` } : undefined),
  };
};

const normalizeReply = (item: RawRecord): Reply => {
  const id = toNumber(read(item, "id", "ID"));
  const userId = toNumber(read(item, "userId", "userID", "UserID"), 0);
  return {
    id,
    user: read(item, "user", "User") || { id: userId, nickname: userId ? `用户 ${userId}` : "社区用户", avatar: "" },
    replyTo: read(item, "replyTo", "ReplyTo"),
    content: String(read(item, "content", "Content") || ""),
    mediaUrls: asList(read(item, "mediaUrls", "MediaURLs")).map(String),
    createdAt: toDateString(read(item, "createdAt", "CreatedAt")),
    likeCount: toNumber(read(item, "likeCount", "LikeCount"), 0),
    childrenCount: toNumber(read(item, "childrenCount", "ChildrenCount"), 0),
    previewChildren: asList(read(item, "previewChildren", "PreviewChildren")).map((child) => normalizeReply(child as RawRecord)),
  };
};

const normalizeHome = (payload: RawRecord): HomePayload => ({
  banners: asList(read(payload, "banners", "Banners")),
  entries: asList(read(payload, "entries", "Entries")),
  recommendBuildings: asList(read(payload, "recommendBuildings", "RecommendBuildings")).map((item) => normalizeBuilding(item as RawRecord)),
  recommendProducts: asList(read(payload, "recommendProducts", "RecommendProducts")).map((item) => normalizeProduct(item as RawRecord)),
});

const normalizeAgreement = (payload: RawRecord | null): Agreement => ({
  version: String(read(payload || {}, "version", "Version") || "1.0.0"),
  effectiveAt: toDateString(read(payload || {}, "effectiveAt", "createdAt", "CreatedAt")),
  content: String(read(payload || {}, "content", "Content") || ""),
  summary: String(read(payload || {}, "summary", "Summary") || ""),
});

const normalizeRichText = (payload: RawRecord | null, section: BuildingSection) => ({
  section,
  content: String(read(payload || {}, "content", "Content") || ""),
  updatedAt: toDateString(read(payload || {}, "updatedAt", "UpdatedAt")),
});

const normalizeHistory = (item: RawRecord): BuildingHistory => ({
  id: toNumber(read(item, "id", "ID")),
  recordType: (read(item, "recordType", "RecordType") || "ownership") as BuildingHistory["recordType"],
  recordDate: toDateString(read(item, "recordDate", "occurredAt", "OccurredAt")),
  title: String(read(item, "title", "Title") || ""),
  content: String(read(item, "content", "Content") || ""),
});

async function withMock<T>(apiCall: () => Promise<T>, fallback: T): Promise<T> {
  if (USE_MOCK) return fallback;
  return apiCall();
}

export const cultureApi = {
  getHome: () => withMock<HomePayload>(async () => normalizeHome(await request<RawRecord>({ url: "/home", method: "GET" })), homeWithRuntimeState()),
  getAgreement: () => withMock<Agreement>(async () => normalizeAgreement(await request<RawRecord | null>({ url: "/agreement/current", method: "GET" })), mockAgreement),
  getFeatures: () => withMock<FeatureFlags>(() => request({ url: "/config/features", method: "GET" }), mockFlags),
  getBuildings: (params: { keyword?: string; types?: string; protectionLevel?: string; eraTag?: string; page?: number; pageSize?: number }) => {
    const keyword = params.keyword?.trim();
    const filtered = buildings.filter((item) => {
      const keywordOk = !keyword || item.name.includes(keyword) || item.address.includes(keyword);
      const typeOk = !params.types || item.types.includes(params.types);
      const levelOk = !params.protectionLevel || item.protectionLevel === params.protectionLevel;
      const eraOk = !params.eraTag || item.eraTag === params.eraTag;
      return keywordOk && typeOk && levelOk && eraOk;
    });
    return withMock<PageResult<BuildingSummary>>(
      async () => normalizePage(await request<RawRecord>({ url: "/buildings", method: "GET", data: params }), normalizeBuilding),
      pageOf(filtered.map(withBuildingFavorite), params.page, params.pageSize),
    );
  },
  getBuildingDetail: (id: number) =>
    withMock<BuildingDetail>(
      async () => normalizeBuilding<BuildingDetail>(await request<RawRecord>({ url: `/buildings/${id}`, method: "GET" })),
      withBuildingFavorite(buildings.find((item) => item.id === id) || buildings[0]),
    ),
  getBuildingMedia: (id: number, section: BuildingSection) =>
    withMock<BuildingMedia[]>(
      () => request({ url: `/buildings/${id}/media`, method: "GET", data: { section } }),
      (mediaByBuilding[id] || mediaByBuilding[1]).filter((item) => item.section === section),
    ),
  getBuildingRichText: (id: number, section: BuildingSection) =>
    withMock<{ section: BuildingSection; content: string; updatedAt: string }>(
      async () => normalizeRichText(await request<RawRecord | null>({ url: `/buildings/${id}/richtext`, method: "GET", data: { section } }), section),
      {
        section,
        content:
          section === "archive"
            ? "历史权属、修缮档案与图纸资料在此集中展示。一期仅支持平台内在线预览，不提供下载。"
            : section === "restoration"
              ? "展示修复前后对比、材料工艺与施工记录，帮助公众理解文保修缮过程。"
              : "通过图片、视频与文字介绍建筑历史沿革、建筑特色与文化价值。",
        updatedAt: "2026-05-01T00:00:00+08:00",
      },
    ),
  getBuildingHistory: (id: number) =>
    withMock<BuildingHistory[]>(async () => asList(await request<RawRecord[]>({ url: `/buildings/${id}/history`, method: "GET" })).map((item) => normalizeHistory(item as RawRecord)), historyRecords),
  getBuildingResources: (id: number) =>
    withMock<BuildingResource[]>(
      async () => {
        try {
          return await request({ url: `/buildings/${id}/resources`, method: "GET" });
        } catch {
          return [];
        }
      },
      resourcesByBuilding[id] || resourcesByBuilding[1],
    ),
  getProducts: (type: "physical" | "service") =>
    withMock<PageResult<ProductSummary>>(
      async () => normalizePage(await request<RawRecord>({ url: "/products", method: "GET", data: { type } }), normalizeProduct),
      pageOf(products.filter((item) => item.type === type).map(withProductFavorite)),
    ),
  getProductDetail: (id: number) =>
    withMock<ProductDetail>(
      async () => normalizeProductDetail(await request<RawRecord>({ url: `/products/${id}`, method: "GET" })),
      withProductFavorite(products.find((item) => item.id === id) || products[0]),
    ),
  getServiceSlots: (id: number) =>
    withMock<ServiceSlot[]>(async () => normalizePage(await request<RawRecord>({ url: `/products/${id}/slots`, method: "GET" }), (item) => item as ServiceSlot).list, serviceSlots),
  getOrders: (status?: string) => {
    const list = [...readMockOrders(), ...orders].map(withMockOrderState);
    const filtered = status && status !== "all" ? list.filter((item) => item.status === status) : list;
    return withMock<PageResult<OrderItem>>(() => request({ url: "/orders", method: "GET", data: { status } }), pageOf(filtered));
  },
  getPosts: (sort: "latest" | "hot") =>
    withMock<PageResult<PostSummary>>(
      async () => normalizePage(await request<RawRecord>({ url: "/posts", method: "GET", data: { sort } }), normalizePost),
      pageOf(
        [...readMockPosts(), ...posts]
          .map(withPostFavorite)
          .sort((a, b) => (sort === "hot" ? b.likeCount - a.likeCount : Date.parse(b.createdAt) - Date.parse(a.createdAt))),
      ),
    ),
  getPostDetail: (id: number) =>
    withMock<PostSummary>(
      async () => normalizePost(await request<RawRecord>({ url: `/posts/${id}`, method: "GET" })),
      withPostFavorite([...readMockPosts(), ...posts].find((item) => item.id === id) || posts[0]),
    ),
  getReplies: (postId: number) =>
    withMock<PageResult<Reply>>(
      async () => normalizePage(await request<RawRecord>({ url: `/posts/${postId}/replies`, method: "GET" }), normalizeReply),
      pageOf([...readMockReplies(postId), ...replies].map((item) => withMockReplyChildren(postId, item))),
    ),
  getMessages: () =>
    withMock<PageResult<MessageItem>>(
      () => request({ url: "/messages", method: "GET" }),
      pageOf([...readMockMessages(), ...messages].map(withMockMessageReadState)),
    ),
};
