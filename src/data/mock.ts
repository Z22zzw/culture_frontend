import type {
  Agreement,
  BuildingDetail,
  BuildingHistory,
  BuildingMedia,
  BuildingResource,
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

const localImage = (file: string) => `/static/mock/wuhan/${file}`;

const wuhanImages = {
  yellowCrane: localImage("yellow-crane-tower.jpg"),
  jianghan: localImage("jianghan-customs.jpg"),
  jianghanNight: localImage("jianghan-customs-night.jpg"),
  gude: localImage("gude-temple.jpg"),
  whuAdmin: localImage("wuhan-university-admin.jpg"),
};

const gallery = (...images: string[]) => images.filter(Boolean);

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
  bimCadPreview: true,
  subscriptionMsg: true,
  agreementVersion: "1.0.0",
};

export const buildings: BuildingDetail[] = [
  {
    id: 1,
    name: "江汉关大楼",
    types: ["cultural", "historic"],
    era: "民国",
    year: 1924,
    eraTag: "republic",
    protectionLevel: "全国重点",
    address: "武汉市江汉区沿江大道95号",
    coverImage: wuhanImages.jianghan,
    galleryImages: gallery(wuhanImages.jianghan, wuhanImages.jianghanNight, wuhanImages.yellowCrane),
    sortWeight: 100,
    isFavorited: false,
    panorama: {
      thumbnail: wuhanImages.jianghanNight,
      url: "",
      available: false,
    },
    stats: { viewCount: 16890, favoriteCount: 638 },
  },
  {
    id: 2,
    name: "黄鹤楼",
    types: ["cultural"],
    era: "当代重建",
    year: 1985,
    eraTag: "modern",
    protectionLevel: "重点文旅地标",
    address: "武汉市武昌区蛇山西山坡特1号",
    coverImage: wuhanImages.yellowCrane,
    galleryImages: gallery(wuhanImages.yellowCrane, wuhanImages.jianghanNight, wuhanImages.whuAdmin),
    sortWeight: 96,
    isFavorited: false,
    panorama: {
      thumbnail: wuhanImages.yellowCrane,
      url: "",
      available: false,
    },
    stats: { viewCount: 24100, favoriteCount: 1188 },
  },
  {
    id: 3,
    name: "古德寺",
    types: ["cultural"],
    era: "清末民初",
    year: 1877,
    eraTag: "qing",
    protectionLevel: "市级",
    address: "武汉市江岸区黄浦大街上滑坡路74号",
    coverImage: wuhanImages.gude,
    galleryImages: gallery(wuhanImages.gude, wuhanImages.jianghan, wuhanImages.whuAdmin),
    sortWeight: 92,
    isFavorited: false,
    panorama: {
      thumbnail: wuhanImages.gude,
      url: "",
      available: false,
    },
    stats: { viewCount: 13200, favoriteCount: 526 },
  },
  {
    id: 4,
    name: "武汉大学早期建筑群",
    types: ["cultural", "historic"],
    era: "民国",
    year: 1930,
    eraTag: "republic",
    protectionLevel: "全国重点",
    address: "武汉市武昌区八一路299号珞珈山",
    coverImage: wuhanImages.whuAdmin,
    galleryImages: gallery(wuhanImages.whuAdmin, wuhanImages.gude, wuhanImages.yellowCrane),
    sortWeight: 90,
    isFavorited: true,
    panorama: {
      thumbnail: wuhanImages.whuAdmin,
      url: "",
      available: false,
    },
    stats: { viewCount: 19680, favoriteCount: 842 },
  },
];

export const mediaByBuilding: Record<number, BuildingMedia[]> = {
  1: [
    { id: 11, section: "display", type: "image", url: buildings[0].coverImage, thumbnail: buildings[0].coverImage, isDownloadable: false, sortOrder: 1 },
    { id: 12, section: "display", type: "image", url: buildings[0].galleryImages?.[1] || buildings[0].coverImage, thumbnail: buildings[0].galleryImages?.[1] || buildings[0].coverImage, isDownloadable: false, sortOrder: 2 },
    { id: 13, section: "display", type: "image", url: buildings[0].galleryImages?.[2] || buildings[0].coverImage, thumbnail: buildings[0].galleryImages?.[2] || buildings[0].coverImage, isDownloadable: false, sortOrder: 3 },
    { id: 14, section: "archive", type: "image", url: buildings[0].galleryImages?.[1] || buildings[0].coverImage, thumbnail: buildings[0].galleryImages?.[1] || buildings[0].coverImage, isDownloadable: false, sortOrder: 1 },
    { id: 15, section: "archive", type: "image", url: buildings[0].galleryImages?.[1] || buildings[0].coverImage, thumbnail: buildings[0].galleryImages?.[1] || buildings[0].coverImage, isDownloadable: false, sortOrder: 2 },
    { id: 16, section: "restoration", type: "image", url: buildings[0].coverImage, thumbnail: buildings[0].coverImage, isDownloadable: false, sortOrder: 1 },
    { id: 17, section: "restoration", type: "image", url: buildings[0].galleryImages?.[2] || buildings[0].coverImage, thumbnail: buildings[0].galleryImages?.[2] || buildings[0].coverImage, isDownloadable: false, sortOrder: 2 },
  ],
  2: [
    { id: 21, section: "display", type: "image", url: buildings[1].coverImage, thumbnail: buildings[1].coverImage, isDownloadable: false, sortOrder: 1 },
    { id: 22, section: "display", type: "image", url: buildings[1].galleryImages?.[1] || buildings[1].coverImage, thumbnail: buildings[1].galleryImages?.[1] || buildings[1].coverImage, isDownloadable: false, sortOrder: 2 },
    { id: 23, section: "archive", type: "image", url: buildings[1].galleryImages?.[2] || buildings[1].coverImage, thumbnail: buildings[1].galleryImages?.[2] || buildings[1].coverImage, isDownloadable: false, sortOrder: 1 },
    { id: 24, section: "restoration", type: "image", url: buildings[1].coverImage, thumbnail: buildings[1].coverImage, isDownloadable: false, sortOrder: 1 },
  ],
  3: [
    { id: 31, section: "display", type: "image", url: buildings[2].coverImage, thumbnail: buildings[2].coverImage, isDownloadable: false, sortOrder: 1 },
    { id: 32, section: "archive", type: "image", url: buildings[2].galleryImages?.[1] || buildings[2].coverImage, thumbnail: buildings[2].galleryImages?.[1] || buildings[2].coverImage, isDownloadable: false, sortOrder: 1 },
    { id: 33, section: "restoration", type: "image", url: buildings[2].galleryImages?.[2] || buildings[2].coverImage, thumbnail: buildings[2].galleryImages?.[2] || buildings[2].coverImage, isDownloadable: false, sortOrder: 1 },
  ],
  4: [
    { id: 41, section: "display", type: "image", url: buildings[3].coverImage, thumbnail: buildings[3].coverImage, isDownloadable: false, sortOrder: 1 },
    { id: 42, section: "display", type: "image", url: buildings[3].galleryImages?.[1] || buildings[3].coverImage, thumbnail: buildings[3].galleryImages?.[1] || buildings[3].coverImage, isDownloadable: false, sortOrder: 2 },
    { id: 43, section: "archive", type: "image", url: buildings[3].galleryImages?.[2] || buildings[3].coverImage, thumbnail: buildings[3].galleryImages?.[2] || buildings[3].coverImage, isDownloadable: false, sortOrder: 1 },
    { id: 44, section: "restoration", type: "image", url: buildings[3].coverImage, thumbnail: buildings[3].coverImage, isDownloadable: false, sortOrder: 1 },
  ],
};

export const historyRecords: BuildingHistory[] = [
  { id: 1, recordType: "ownership", recordDate: "1924-01-01", title: "城市地标形成", content: "建筑成为武汉近现代城市记忆的重要节点，承载交通、金融、教育或公共游览功能。" },
  { id: 2, recordType: "restoration", recordDate: "2024-09-01", title: "数字化采集", content: "完成外立面影像、重点构件和公众导览动线的数字化整理。" },
];

export const resourcesByBuilding: Record<number, BuildingResource[]> = {
  1: [
    {
      id: 101,
      buildingId: 1,
      name: "江汉关钟楼立面测绘图",
      kind: "cad",
      format: "CAD",
      size: "31.6 MB",
      permission: "preview",
      updatedAt: "2026-05-03",
      thumbnail: buildings[0].galleryImages?.[0] || buildings[0].coverImage,
      description: "含钟楼立面、入口界面和沿江视线关系标注，支持平台内只读预览。",
    },
    {
      id: 102,
      buildingId: 1,
      name: "汉口近代建筑群影像包",
      kind: "image",
      format: "JPG",
      size: "96 张",
      permission: "locked",
      updatedAt: "2026-04-18",
      thumbnail: buildings[0].galleryImages?.[1] || buildings[0].coverImage,
      description: "用于展陈、研究和宣传的高清影像，下载与传播需单独授权。",
    },
    {
      id: 103,
      buildingId: 1,
      name: "江汉关数字导览脚本",
      kind: "report",
      format: "PDF",
      size: "12.7 MB",
      permission: "preview",
      updatedAt: "2026-03-22",
      thumbnail: buildings[0].galleryImages?.[2] || buildings[0].coverImage,
      description: "记录钟声、海关历史、沿江城市界面和公众开放建议。",
    },
  ],
  2: [
    {
      id: 201,
      buildingId: 2,
      name: "黄鹤楼游线视点图集",
      kind: "image",
      format: "JPG",
      size: "58 张",
      permission: "preview",
      updatedAt: "2026-04-28",
      thumbnail: buildings[1].galleryImages?.[0] || buildings[1].coverImage,
      description: "蛇山、长江、楼台空间和夜游节点的影像记录。",
    },
    {
      id: 202,
      buildingId: 2,
      name: "黄鹤楼文旅活动策划摘录",
      kind: "report",
      format: "PDF",
      size: "10.8 MB",
      permission: "preview",
      updatedAt: "2026-03-15",
      thumbnail: buildings[1].galleryImages?.[1] || buildings[1].coverImage,
      description: "面向公众开放的诗词导览、亲子研学和夜游活动说明。",
    },
  ],
  3: [
    {
      id: 301,
      buildingId: 3,
      name: "古德寺圆窗与立面构件图集",
      kind: "image",
      format: "JPG",
      size: "42 张",
      permission: "preview",
      updatedAt: "2026-05-01",
      thumbnail: buildings[2].galleryImages?.[0] || buildings[2].coverImage,
      description: "记录圆窗、廊柱、入口界面和院落空间，支持平台内预览。",
    },
    {
      id: 302,
      buildingId: 3,
      name: "古德寺保护利用研究报告",
      kind: "report",
      format: "PDF",
      size: "16.5 MB",
      permission: "locked",
      updatedAt: "2026-04-06",
      thumbnail: buildings[2].galleryImages?.[1] || buildings[2].coverImage,
      description: "涉及保护利用策略和公众活动建议，需登记研究用途后授权查看。",
    },
  ],
  4: [
    {
      id: 401,
      buildingId: 4,
      name: "武汉大学早期建筑群测绘索引",
      kind: "cad",
      format: "CAD",
      size: "38.4 MB",
      permission: "preview",
      updatedAt: "2026-05-05",
      thumbnail: buildings[3].galleryImages?.[0] || buildings[3].coverImage,
      description: "行政楼、老图书馆和珞珈山轴线的基础测绘索引。",
    },
    {
      id: 402,
      buildingId: 4,
      name: "珞珈山建筑研学资料包",
      kind: "report",
      format: "PDF",
      size: "18.2 MB",
      permission: "locked",
      updatedAt: "2026-04-12",
      thumbnail: buildings[3].galleryImages?.[1] || buildings[3].coverImage,
      description: "用于研学路线、建筑史课程和公众讲解，需登记用途后授权查看。",
    },
  ],
};

export const products: ProductDetail[] = [
  {
    id: 1,
    type: "physical",
    name: "江汉关钟楼明信片套装",
    price: 39,
    coverImage: wuhanImages.jianghanNight,
    images: gallery(wuhanImages.jianghanNight, wuhanImages.jianghan, wuhanImages.yellowCrane),
    description: "以江汉关钟楼、沿江立面和汉口近代街区为主题的影像明信片。一期仅展示，暂不开放购买。",
    status: "on_sale",
    purchasable: false,
    purchasableHint: "可登记提醒",
    isFavorited: true,
    skus: [{ id: 11, skuName: "十张套装", price: 39, stock: 120 }],
    building: { id: 1, name: "江汉关大楼" },
  },
  {
    id: 2,
    type: "physical",
    name: "黄鹤楼鹤影金属冰箱贴",
    price: 49,
    coverImage: wuhanImages.yellowCrane,
    images: gallery(wuhanImages.yellowCrane, wuhanImages.jianghanNight, wuhanImages.gude),
    description: "围绕黄鹤楼轮廓、诗词意象和长江天际线设计的纪念冰箱贴，可登记到货提醒。",
    status: "on_sale",
    purchasable: false,
    purchasableHint: "可登记提醒",
    isFavorited: false,
    skus: [{ id: 21, skuName: "黄铜色", price: 49, stock: 80 }],
    building: { id: 2, name: "黄鹤楼" },
  },
  {
    id: 3,
    type: "physical",
    name: "古德寺圆窗书签",
    price: 29,
    coverImage: wuhanImages.gude,
    images: gallery(wuhanImages.gude, wuhanImages.jianghan, wuhanImages.whuAdmin),
    description: "提取古德寺圆窗、廊柱和砖色肌理，适合做建筑导览伴手礼。",
    status: "on_sale",
    purchasable: false,
    purchasableHint: "可登记提醒",
    isFavorited: false,
    skus: [{ id: 31, skuName: "单枚装", price: 29, stock: 160 }],
    building: { id: 3, name: "古德寺" },
  },
  {
    id: 4,
    type: "physical",
    name: "珞珈山建筑线稿帆布袋",
    price: 68,
    coverImage: wuhanImages.whuAdmin,
    images: gallery(wuhanImages.whuAdmin, wuhanImages.gude, wuhanImages.yellowCrane),
    description: "以武汉大学早期建筑群的屋顶、拱券和珞珈山轮廓为主题，适合研学活动纪念。",
    status: "on_sale",
    purchasable: false,
    purchasableHint: "可登记提醒",
    isFavorited: false,
    skus: [{ id: 41, skuName: "米白色", price: 68, stock: 60 }],
    building: { id: 4, name: "武汉大学早期建筑群" },
  },
  {
    id: 5,
    type: "service",
    name: "江汉关与汉口近代建筑导览",
    price: 128,
    coverImage: wuhanImages.jianghan,
    images: gallery(wuhanImages.jianghan, wuhanImages.jianghanNight, wuhanImages.gude),
    description: "从江汉关出发，串联沿江大道、近代建筑立面和城市商业记忆，适合半日城市漫步。",
    status: "on_sale",
    purchasable: false,
    purchasableHint: "可登记预约",
    isFavorited: false,
    building: { id: 1, name: "江汉关大楼" },
  },
  {
    id: 6,
    type: "service",
    name: "黄鹤楼夜色与长江文化导览",
    price: 168,
    coverImage: wuhanImages.yellowCrane,
    images: gallery(wuhanImages.yellowCrane, wuhanImages.jianghanNight, wuhanImages.whuAdmin),
    description: "结合黄鹤楼诗词、蛇山视野和长江两岸夜色，形成轻量化夜游预约服务。",
    status: "on_sale",
    purchasable: false,
    purchasableHint: "可登记预约",
    isFavorited: false,
    building: { id: 2, name: "黄鹤楼" },
  },
  {
    id: 7,
    type: "service",
    name: "珞珈山早期建筑研学预约",
    price: 198,
    coverImage: wuhanImages.whuAdmin,
    images: gallery(wuhanImages.whuAdmin, wuhanImages.gude, wuhanImages.yellowCrane),
    description: "围绕武汉大学早期建筑群、校园轴线和近代教育建筑史设计的研学导览。",
    status: "on_sale",
    purchasable: false,
    purchasableHint: "可登记预约",
    isFavorited: false,
    building: { id: 4, name: "武汉大学早期建筑群" },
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
    { key: "display", title: "数字展示", icon: "展", target: "/pages/building/list?section=display&from=feature" },
    { key: "archive", title: "数字档案", icon: "档", target: "/pages/building/list?section=archive&from=feature" },
    { key: "restore", title: "数智修复", icon: "修", target: "/pages/building/list?section=restoration&from=feature" },
    { key: "trade", title: "数据交易", icon: "数", target: "/pages/info/data-trade" },
    { key: "scene", title: "场景活用", icon: "景", target: "/pages/panorama/index?id=1" },
    { key: "tourism", title: "文旅融合", icon: "旅", target: "/pages/mall/index" },
    { key: "feedback", title: "社区反馈", icon: "言", target: "/pages/forum/index" },
    { key: "regulate", title: "数字监管", icon: "规", target: "/pages/info/regulation" },
  ],
  recommendBuildings: buildings,
  recommendProducts: products,
};

export const serviceSlots: ServiceSlot[] = [
  { id: 21, slotStart: "2026-06-20T09:00:00+08:00", capacity: 20, remaining: 14 },
  { id: 22, slotStart: "2026-06-20T14:00:00+08:00", capacity: 20, remaining: 9 },
  { id: 23, slotStart: "2026-06-21T19:30:00+08:00", capacity: 16, remaining: 6 },
];

export const orders: OrderItem[] = [
  {
    id: 9001,
    orderNo: "WB202605280001",
    product: products[0],
    quantity: 1,
    amount: products[0].price,
    status: "reserved",
    statusText: "已登记提醒",
    createdAt: "2026-05-28T09:20:00+08:00",
    skuName: products[0].skus?.[0]?.skuName,
  },
  {
    id: 9002,
    orderNo: "WB202605280002",
    product: products[4],
    quantity: 1,
    amount: products[4].price,
    status: "pending",
    statusText: "已登记预约",
    createdAt: "2026-05-28T10:15:00+08:00",
    serviceTime: serviceSlots[0].slotStart,
  },
];

export const posts: PostSummary[] = [
  {
    id: 1001,
    title: "周末去了江汉关，钟楼和沿江界面很值得看",
    content: "从江滩方向看过去，钟楼、柱廊和沿江道路关系很清晰。希望后续能补充更多夜景导览和修缮资料。",
    mediaUrls: [buildings[0].coverImage],
    user: { id: 1, nickname: "建筑爱好者", avatar: "" },
    createdAt: "2026-05-18T10:30:00+08:00",
    status: "published",
    likeCount: 128,
    replyCount: 23,
    isLiked: false,
    isFavorited: true,
    building: { id: 1, name: "江汉关大楼" },
  },
  {
    id: 1002,
    title: "古德寺圆窗和立面色彩很适合做文创",
    content: "圆窗、廊柱和红砖肌理非常有识别度，做书签、明信片或导览章都会很出片。",
    mediaUrls: [buildings[2].coverImage],
    user: { id: 2, nickname: "文旅观察", avatar: "" },
    createdAt: "2026-05-17T16:12:00+08:00",
    status: "published",
    likeCount: 89,
    replyCount: 12,
    building: { id: 3, name: "古德寺" },
  },
];

export const replies: Reply[] = [
  {
    id: 1,
    user: { id: 3, nickname: "修缮记录员", avatar: "" },
    content: "可以关注钟楼基座和入口构件的修复痕迹，很多地方保留了原材料肌理。",
    mediaUrls: [],
    createdAt: "2026-05-18T11:00:00+08:00",
    likeCount: 12,
    childrenCount: 1,
    previewChildren: [
      {
        id: 2,
        user: { id: 1, nickname: "建筑爱好者", avatar: "" },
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
