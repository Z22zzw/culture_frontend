export type BuildingSection = "display" | "archive" | "restoration";
export type ProductType = "physical" | "service";
export type FavoriteTargetType = "building" | "post" | "product";

export interface ApiEnvelope<T> {
  code: number;
  msg?: string;
  data: T;
  traceId?: string;
}

export interface PageResult<T> {
  list: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface Agreement {
  version: string;
  effectiveAt: string;
  content: string;
  summary: string;
}

export interface FeatureFlags {
  panorama: boolean;
  resourceDownload: boolean;
  shopPurchasable: boolean;
  shopDigitalGoods: boolean;
  bimCadPreview: boolean;
  subscriptionMsg: boolean;
  agreementVersion: string;
}

export interface UserProfile {
  id: number;
  nickname: string;
  avatar: string;
  status: number;
}

export interface BuildingSummary {
  id: number;
  name: string;
  types: string[];
  era: string;
  year?: number;
  eraTag?: string;
  protectionLevel: string;
  address: string;
  coverImage: string;
  sortWeight?: number;
  isFavorited?: boolean;
}

export interface BuildingDetail extends BuildingSummary {
  panorama?: {
    thumbnail: string;
    url: string;
    available: boolean;
  };
  stats?: {
    viewCount: number;
    favoriteCount: number;
  };
}

export interface BuildingMedia {
  id: number;
  section: BuildingSection;
  type: "image" | "video" | "panorama";
  url: string;
  thumbnail: string;
  isDownloadable: boolean;
  sortOrder: number;
}

export interface BuildingHistory {
  id: number;
  recordType: "ownership" | "restoration";
  recordDate: string;
  title: string;
  content: string;
}

export interface HomeEntry {
  key: string;
  title: string;
  icon: string;
  target: string;
}

export interface HomeBanner {
  id: number;
  image: string;
  linkType: "building" | "product" | "external" | "none";
  linkValue: string;
  title: string;
  sortOrder: number;
}

export interface HomePayload {
  banners: HomeBanner[];
  entries: HomeEntry[];
  recommendBuildings: BuildingSummary[];
}

export interface ProductSummary {
  id: number;
  type: ProductType;
  name: string;
  price: number;
  coverImage: string;
  status: "on_sale" | "off_sale";
  purchasable: boolean;
  purchasableHint?: string;
  building?: Pick<BuildingSummary, "id" | "name">;
}

export interface ProductDetail extends ProductSummary {
  images: string[];
  description: string;
  skus?: Array<{ id: number; skuName: string; price: number; stock: number }>;
}

export interface ServiceSlot {
  id: number;
  slotStart: string;
  capacity: number;
  remaining: number;
}

export interface PostSummary {
  id: number;
  title: string;
  content: string;
  mediaUrls: string[];
  user: { id: number; nickname: string; avatar: string };
  createdAt: string;
  status: "pending" | "published" | "rejected";
  likeCount: number;
  replyCount: number;
  isLiked?: boolean;
  isFavorited?: boolean;
  building?: Pick<BuildingSummary, "id" | "name">;
}

export interface Reply {
  id: number;
  user: { id: number; nickname: string; avatar: string };
  content: string;
  mediaUrls: string[];
  createdAt: string;
  likeCount: number;
  childrenCount: number;
  previewChildren?: Reply[];
}

export interface MessageItem {
  id: number;
  type: "reply" | "like" | "system" | "order";
  title: string;
  content: string;
  source: { type: "post" | "order"; id: number; replyId?: number };
  isRead: boolean;
  createdAt: string;
}
