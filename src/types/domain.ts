export type BuildingSection = "display" | "archive" | "restoration";
export type BuildingResourceKind = "cad" | "bim" | "image" | "report";
export type BuildingResourcePermission = "preview" | "locked";
export type ProductType = "physical" | "virtual";
export type FavoriteTargetType = "building" | "post" | "product";
export type OrderStatus = "reserved" | "pending" | "cancelled";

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

export interface LanternFestivalArticle {
  id: number;
  title: string;
  summary: string;
  coverURL: string;
  content: string;
  isPinned: boolean;
  publishedAt: number;
}

export interface Agreement {
  version: string;
  effectiveAt: string;
  content: string;
  summary: string;
  privacyPolicy?: {
    version: string;
    content: string;
    createdAt?: number;
  } | null;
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
  phone?: string;
  phoneAuthorized?: boolean;
}

export interface BuildingSummary {
  id: number;
  name: string;
  types: string[];
  era: string;
  year?: number;
  eraTag?: string;
  protectionLevel: string;
  province: string;
  city: string;
  district: string;
  address: string;
  coverImage: string;
  description?: string;
  galleryImages?: string[];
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
  title?: string;
  width?: number;
  height?: number;
  orientation?: "portrait" | "landscape" | "square" | "unknown";
  duration?: number;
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

export interface BuildingResource {
  id: number;
  buildingId: number;
  name: string;
  kind: BuildingResourceKind;
  format: string;
  size: string;
  permission: BuildingResourcePermission;
  updatedAt: string;
  thumbnail?: string;
  description: string;
}

export interface ResourceAccessRequest {
  id: number;
  resourceId: number;
  buildingId: number;
  resourceName: string;
  status: "submitted";
  createdAt: string;
}

export interface FeedbackItem {
  id: number;
  category: string;
  content: string;
  imageCount: number;
  status: "received" | "processing" | "closed";
  createdAt: string;
}

export interface AuthorizationConsultation {
  id: number;
  topic: string;
  content: string;
  status: "submitted" | "reviewing" | "closed";
  createdAt: string;
}

export interface AuditRecord {
  id: string;
  module: "内容" | "订单" | "反馈" | "资源" | "消息";
  title: string;
  desc: string;
  status: "待处理" | "已记录" | "已取消" | "已读";
  createdAt: string;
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
  recommendProducts: ProductSummary[];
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
  isFavorited?: boolean;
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

export interface OrderItem {
  id: number;
  orderNo: string;
  product: Pick<ProductSummary, "id" | "type" | "name" | "price" | "coverImage" | "purchasableHint">;
  quantity: number;
  amount: number;
  status: OrderStatus;
  statusText: string;
  createdAt: string;
  skuName?: string;
  serviceTime?: string;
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
  replyTo?: { id: number; nickname: string };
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
  source: { type: "post" | "order" | "building" | "feedback" | "consult"; id: number; replyId?: number };
  isRead: boolean;
  createdAt: string;
}
