import { request } from "@/api/request";
import {
  buildings,
  historyRecords,
  homePayload,
  mediaByBuilding,
  messages,
  mockAgreement,
  mockFlags,
  pageOf,
  posts,
  products,
  replies,
  serviceSlots,
} from "@/data/mock";
import type {
  Agreement,
  BuildingDetail,
  BuildingHistory,
  BuildingMedia,
  BuildingSection,
  BuildingSummary,
  FeatureFlags,
  HomePayload,
  MessageItem,
  PageResult,
  PostSummary,
  ProductDetail,
  ProductSummary,
  Reply,
  ServiceSlot,
} from "@/types/domain";

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== "false";

async function withMock<T>(apiCall: () => Promise<T>, fallback: T): Promise<T> {
  if (USE_MOCK) return fallback;
  try {
    return await apiCall();
  } catch (error) {
    console.warn(error);
    return fallback;
  }
}

export const cultureApi = {
  getHome: () => withMock<HomePayload>(() => request({ url: "/home", method: "GET" }), homePayload),
  getAgreement: () => withMock<Agreement>(() => request({ url: "/agreement/current", method: "GET" }), mockAgreement),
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
      () => request({ url: "/buildings", method: "GET", data: params }),
      pageOf(filtered, params.page, params.pageSize),
    );
  },
  getBuildingDetail: (id: number) =>
    withMock<BuildingDetail>(() => request({ url: `/buildings/${id}`, method: "GET" }), buildings.find((item) => item.id === id) || buildings[0]),
  getBuildingMedia: (id: number, section: BuildingSection) =>
    withMock<BuildingMedia[]>(
      () => request({ url: `/buildings/${id}/media`, method: "GET", data: { section } }),
      (mediaByBuilding[id] || mediaByBuilding[1]).filter((item) => item.section === section),
    ),
  getBuildingRichText: (id: number, section: BuildingSection) =>
    withMock<{ section: BuildingSection; content: string; updatedAt: string }>(
      () => request({ url: `/buildings/${id}/richtext`, method: "GET", data: { section } }),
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
    withMock<BuildingHistory[]>(() => request({ url: `/buildings/${id}/history`, method: "GET" }), historyRecords),
  getProducts: (type: "physical" | "service") =>
    withMock<PageResult<ProductSummary>>(
      () => request({ url: "/products", method: "GET", data: { type } }),
      pageOf(products.filter((item) => item.type === type)),
    ),
  getProductDetail: (id: number) =>
    withMock<ProductDetail>(() => request({ url: `/products/${id}`, method: "GET" }), products.find((item) => item.id === id) || products[0]),
  getServiceSlots: (id: number) =>
    withMock<ServiceSlot[]>(() => request({ url: `/products/${id}/slots`, method: "GET" }), serviceSlots),
  getPosts: (sort: "latest" | "hot") =>
    withMock<PageResult<PostSummary>>(
      () => request({ url: "/posts", method: "GET", data: { sort } }),
      pageOf([...posts].sort((a, b) => (sort === "hot" ? b.likeCount - a.likeCount : Date.parse(b.createdAt) - Date.parse(a.createdAt)))),
    ),
  getPostDetail: (id: number) =>
    withMock<PostSummary>(() => request({ url: `/posts/${id}`, method: "GET" }), posts.find((item) => item.id === id) || posts[0]),
  getReplies: (postId: number) => withMock<PageResult<Reply>>(() => request({ url: `/posts/${postId}/replies`, method: "GET" }), pageOf(replies)),
  getMessages: () => withMock<PageResult<MessageItem>>(() => request({ url: "/messages", method: "GET" }), pageOf(messages)),
};
