import type {
  Agreement,
  BuildingDetail,
  BuildingHistory,
  BuildingMedia,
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

const photo = (id: string, size = "800x600") =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${size.split("x")[0]}&h=${size.split("x")[1]}`;

export const mockAgreement: Agreement = {
  version: "1.0.0",
  effectiveAt: "2026-04-29T00:00:00+08:00",
  summary: "本协议说明小程序的服务范围、用户内容规范、个人信息保护与数字资源合规边界。",
  content:
    "欢迎使用文保建筑小程序。我们仅在提供服务所必需的范围内处理你的信息；用户发布内容需遵守法律法规并接受内容安全审核；BIM/CAD 等数字资源一期仅支持平台内预览，不提供下载或转售。",
};

export const mockFlags: FeatureFlags = {
  panorama: true,
  resourceDownload: false,
  shopPurchasable: false,
  shopDigitalGoods: false,
  bimCadPreview: false,
  subscriptionMsg: true,
  agreementVersion: "1.0.0",
};

export const buildings: BuildingDetail[] = [
  {
    id: 1,
    name: "武康大楼",
    types: ["cultural", "historic"],
    era: "民国",
    year: 1924,
    eraTag: "republic",
    protectionLevel: "市级",
    address: "上海市徐汇区淮海中路1850号",
    coverImage: photo("photo-1518005020951-eccb494ad742"),
    sortWeight: 100,
    isFavorited: false,
    panorama: {
      thumbnail: photo("photo-1523731407965-2430cd12f5e4", "800x450"),
      url: "https://h5.example.com/panorama/1",
      available: true,
    },
    stats: { viewCount: 12890, favoriteCount: 438 },
  },
  {
    id: 2,
    name: "永庆坊骑楼群",
    types: ["historic"],
    era: "清末民初",
    year: 1910,
    eraTag: "republic",
    protectionLevel: "市级",
    address: "广州市荔湾区恩宁路",
    coverImage: photo("photo-1513635269975-59663e0ac1ad742"),
    sortWeight: 96,
    isFavorited: true,
    panorama: {
      thumbnail: photo("photo-1555217851-6141535bd771", "800x450"),
      url: "",
      available: false,
    },
    stats: { viewCount: 9410, favoriteCount: 291 },
  },
  {
    id: 3,
    name: "沙面建筑群",
    types: ["cultural"],
    era: "近代",
    year: 1880,
    eraTag: "modern",
    protectionLevel: "全国重点",
    address: "广州市荔湾区沙面岛",
    coverImage: photo("photo-1555217851-6141535bd771"),
    sortWeight: 92,
    isFavorited: false,
    stats: { viewCount: 17120, favoriteCount: 612 },
  },
];

export const homePayload: HomePayload = {
  banners: [
    {
      id: 1,
      image: buildings[0].coverImage,
      linkType: "building",
      linkValue: "1",
      title: "守护历史瑰宝 传承城市文脉",
      sortOrder: 1,
    },
    {
      id: 2,
      image: buildings[1].coverImage,
      linkType: "building",
      linkValue: "2",
      title: "走进历史街区 看见城市肌理",
      sortOrder: 2,
    },
  ],
  entries: [
    { key: "display", title: "数字展示", icon: "展", target: "/pages/building/detail?id=1&tab=display&from=home" },
    { key: "archive", title: "数字档案", icon: "档", target: "/pages/building/detail?id=1&tab=archive&from=home" },
    { key: "restore", title: "数智修复", icon: "修", target: "/pages/building/detail?id=1&tab=restoration&from=home" },
    { key: "scene", title: "场景活用", icon: "景", target: "/pages/panorama/index?id=1" },
    { key: "trade", title: "数据交易", icon: "数", target: "/pages/info/data-trade" },
    { key: "tourism", title: "文旅融合", icon: "旅", target: "/pages/mall/index" },
    { key: "feedback", title: "公众反馈", icon: "言", target: "/pages/forum/index" },
    { key: "regulate", title: "数字监管", icon: "规", target: "/pages/info/regulation" },
  ],
  recommendBuildings: buildings,
};

export const mediaByBuilding: Record<number, BuildingMedia[]> = {
  1: [
    { id: 11, section: "display", type: "image", url: buildings[0].coverImage, thumbnail: buildings[0].coverImage, isDownloadable: false, sortOrder: 1 },
    { id: 12, section: "archive", type: "image", url: photo("photo-1523731407965-2430cd12f5e4"), thumbnail: photo("photo-1523731407965-2430cd12f5e4"), isDownloadable: false, sortOrder: 1 },
    { id: 13, section: "restoration", type: "image", url: photo("photo-1494526585095-c41746248156"), thumbnail: photo("photo-1494526585095-c41746248156"), isDownloadable: false, sortOrder: 1 },
  ],
};

export const historyRecords: BuildingHistory[] = [
  { id: 1, recordType: "ownership", recordDate: "1924-01-01", title: "建成启用", content: "建筑作为城市近代居住样本投入使用。" },
  { id: 2, recordType: "restoration", recordDate: "2019-09-01", title: "外立面修缮", content: "完成立面清洗、局部构件加固与屋面维护。" },
];

export const products: ProductDetail[] = [
  {
    id: 1,
    type: "physical",
    name: "历史建筑明信片套装",
    price: 38,
    coverImage: photo("photo-1606567595334-d39972c85dfd", "800x800"),
    images: [photo("photo-1606567595334-d39972c85dfd", "800x800")],
    description: "精选优秀历史建筑影像，适合收藏与赠礼。一期仅展示，暂不开放购买。",
    status: "on_sale",
    purchasable: false,
    purchasableHint: "即将开放购买",
    skus: [{ id: 11, skuName: "十张套装", price: 38, stock: 120 }],
    building: { id: 1, name: "武康大楼" },
  },
  {
    id: 2,
    type: "service",
    name: "历史街区研学导览",
    price: 198,
    coverImage: photo("photo-1503220317375-aaad61436b1b", "800x800"),
    images: [photo("photo-1503220317375-aaad61436b1b", "800x800")],
    description: "由专业讲解员带队，结合建筑故事、保护工艺和街区更新案例进行半日导览。",
    status: "on_sale",
    purchasable: false,
    purchasableHint: "即将开放预约",
  },
];

export const serviceSlots: ServiceSlot[] = [
  { id: 21, slotStart: "2026-06-20T09:00:00+08:00", capacity: 20, remaining: 20 },
  { id: 22, slotStart: "2026-06-20T14:00:00+08:00", capacity: 20, remaining: 20 },
];

export const posts: PostSummary[] = [
  {
    id: 1001,
    title: "周末去了武康大楼，立面细节很值得看",
    content: "从街角看过去，转角弧面和连续阳台非常有辨识度。希望后续能补充更多修缮前后的对比资料。",
    mediaUrls: [buildings[0].coverImage],
    user: { id: 1, nickname: "建筑爱好者", avatar: "https://api.dicebear.com/7.x/initials/svg?seed=W" },
    createdAt: "2026-05-18T10:30:00+08:00",
    status: "published",
    likeCount: 128,
    replyCount: 23,
    isLiked: false,
    isFavorited: true,
    building: { id: 1, name: "武康大楼" },
  },
  {
    id: 1002,
    title: "永庆坊骑楼下的街巷尺度很舒服",
    content: "骑楼遮阴、街面开口和老字号的关系很自然，适合做公众导览路线。",
    mediaUrls: [buildings[1].coverImage],
    user: { id: 2, nickname: "文旅观察", avatar: "https://api.dicebear.com/7.x/initials/svg?seed=L" },
    createdAt: "2026-05-17T16:12:00+08:00",
    status: "published",
    likeCount: 89,
    replyCount: 12,
  },
];

export const replies: Reply[] = [
  {
    id: 1,
    user: { id: 3, nickname: "修缮记录员", avatar: "https://api.dicebear.com/7.x/initials/svg?seed=R" },
    content: "可以关注入口构件的修复痕迹，很多地方保留了原材料肌理。",
    mediaUrls: [],
    createdAt: "2026-05-18T11:00:00+08:00",
    likeCount: 12,
    childrenCount: 1,
    previewChildren: [
      {
        id: 2,
        user: { id: 1, nickname: "建筑爱好者", avatar: "https://api.dicebear.com/7.x/initials/svg?seed=W" },
        content: "收到，下次会重点拍这里。",
        mediaUrls: [],
        createdAt: "2026-05-18T11:15:00+08:00",
        likeCount: 3,
        childrenCount: 0,
      },
    ],
  },
];

export const messages: MessageItem[] = [
  { id: 1, type: "reply", title: "有人回复了你的帖子", content: "可以关注入口构件的修复痕迹。", source: { type: "post", id: 1001, replyId: 1 }, isRead: false, createdAt: "2026-05-18T11:00:00+08:00" },
  { id: 2, type: "system", title: "帖子审核通过", content: "你的帖子已通过审核并公开展示。", source: { type: "post", id: 1001 }, isRead: true, createdAt: "2026-05-18T10:35:00+08:00" },
];

export const pageOf = <T>(list: T[], page = 1, pageSize = 20): PageResult<T> => ({
  list: list.slice((page - 1) * pageSize, page * pageSize),
  total: list.length,
  page,
  pageSize,
});

export const displayProtectionLevel = (value: string) => {
  const map: Record<string, string> = { national: "全国重点", provincial: "省级", municipal: "市级", district: "区级" };
  return map[value] || value;
};

export const displayType = (value: string) => {
  const map: Record<string, string> = { cultural: "文保建筑", historic: "优秀历史建筑" };
  return map[value] || value;
};
