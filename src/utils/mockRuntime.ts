import type {
  AuditRecord,
  AuthorizationConsultation,
  BuildingResource,
  BuildingSummary,
  FavoriteTargetType,
  FeedbackItem,
  MessageItem,
  OrderItem,
  ProductDetail,
  Reply,
  ResourceAccessRequest,
  ServiceSlot,
  UserProfile,
  PostSummary,
} from "@/types/domain";

const POST_KEY = "mockPosts";
const REPLY_KEY = "mockReplies";
const REPLY_CHILD_KEY = "mockReplyChildren";
const FEEDBACK_KEY = "mockFeedbacks";
const MESSAGE_KEY = "mockMessages";
const MESSAGE_READ_KEY = "mockMessageReadIds";
const ORDER_KEY = "mockOrders";
const ORDER_STATUS_KEY = "mockOrderStatusOverrides";
const RESOURCE_ACCESS_KEY = "mockResourceAccessRequests";
const FAVORITE_KEY = "mockFavoriteOverrides";
const DATA_CONSULT_KEY = "mockDataConsultations";

interface FavoriteOverride {
  type: FavoriteTargetType;
  id: number;
  favorited: boolean;
  updatedAt: string;
}

interface OrderStatusOverride {
  id: number;
  status: OrderItem["status"];
  statusText: string;
  updatedAt: string;
}

interface ReplyChildBucket {
  postId: number;
  parentReplyId: number;
  replies: Reply[];
}

type ReplyTarget = Reply["replyTo"];

function readList<T>(key: string): T[] {
  try {
    const raw = uni.getStorageSync(key);
    return raw ? (JSON.parse(raw) as T[]) : [];
  } catch {
    return [];
  }
}

function writeList<T>(key: string, value: T[]) {
  uni.setStorageSync(key, JSON.stringify(value));
}

const now = () => new Date().toISOString();

const mockUser = (user?: UserProfile | null) => ({
  id: user?.id || 10086,
  nickname: user?.nickname || "建筑爱好者",
  avatar: user?.avatar || "",
});

export const readMockPosts = () => readList<PostSummary>(POST_KEY);

export const addMockPost = (input: {
  title: string;
  content: string;
  mediaUrls: string[];
  user?: UserProfile | null;
  building?: Pick<BuildingSummary, "id" | "name">;
}) => {
  const post: PostSummary = {
    id: Date.now(),
    title: input.title,
    content: input.content,
    mediaUrls: input.mediaUrls,
    user: mockUser(input.user),
    createdAt: now(),
    status: "pending",
    likeCount: 0,
    replyCount: 0,
    isLiked: false,
    isFavorited: false,
    building: input.building,
  };
  writeList(POST_KEY, [post, ...readMockPosts()]);
  addMockMessage({
    type: "system",
    title: "帖子已提交审核",
    content: "你的内容已进入审核队列，可在社区待审核中查看。",
    source: { type: "post", id: post.id },
  });
  return post;
};

export const readMockReplies = (postId: number) => readList<Reply>(`${REPLY_KEY}:${postId}`);

const readMockReplyChildBuckets = () => readList<ReplyChildBucket>(REPLY_CHILD_KEY);

export const readMockReplyChildren = (postId: number, parentReplyId: number) => {
  return readMockReplyChildBuckets().find((item) => item.postId === postId && item.parentReplyId === parentReplyId)?.replies || [];
};

export const withMockReplyChildren = <T extends Reply>(postId: number, reply: T): T => {
  const runtimeChildren = readMockReplyChildren(postId, reply.id);
  if (!runtimeChildren.length) return reply;

  const baseChildren = reply.previewChildren || [];
  const runtimeIds = new Set(runtimeChildren.map((item) => item.id));
  const previewChildren = [...runtimeChildren, ...baseChildren.filter((item) => !runtimeIds.has(item.id))];

  return {
    ...reply,
    previewChildren,
    childrenCount: Math.max(reply.childrenCount, baseChildren.length) + runtimeChildren.length,
  };
};

export const addMockReply = (postId: number, content: string, user?: UserProfile | null, mediaUrls: string[] = [], replyTo?: ReplyTarget) => {
  const reply: Reply = {
    id: Date.now(),
    user: mockUser(user),
    replyTo,
    content,
    mediaUrls,
    createdAt: now(),
    likeCount: 0,
    childrenCount: 0,
    previewChildren: [],
  };
  writeList(`${REPLY_KEY}:${postId}`, [reply, ...readMockReplies(postId)]);
  addMockMessage({
    type: "reply",
    title: "你发布了一条回复",
    content,
    source: { type: "post", id: postId, replyId: reply.id },
  });
  return reply;
};

export const addMockChildReply = (
  postId: number,
  parentReplyId: number,
  content: string,
  user?: UserProfile | null,
  mediaUrls: string[] = [],
  replyTo?: ReplyTarget,
) => {
  const reply: Reply = {
    id: Date.now(),
    user: mockUser(user),
    replyTo,
    content,
    mediaUrls,
    createdAt: now(),
    likeCount: 0,
    childrenCount: 0,
    previewChildren: [],
  };

  const buckets = readMockReplyChildBuckets();
  const bucket = buckets.find((item) => item.postId === postId && item.parentReplyId === parentReplyId);
  const nextBucket: ReplyChildBucket = {
    postId,
    parentReplyId,
    replies: [reply, ...(bucket?.replies || [])],
  };
  const rest = buckets.filter((item) => !(item.postId === postId && item.parentReplyId === parentReplyId));
  writeList(REPLY_CHILD_KEY, [nextBucket, ...rest]);

  addMockMessage({
    type: "reply",
    title: "你发布了一条楼中楼回复",
    content,
    source: { type: "post", id: postId, replyId: parentReplyId },
  });
  return reply;
};

export const readMockFeedbacks = () => readList<FeedbackItem>(FEEDBACK_KEY);

export const addMockFeedback = (content: string, category: string, imageCount: number) => {
  const feedback: FeedbackItem = { id: Date.now(), content, category, imageCount, createdAt: now(), status: "received" };
  writeList(FEEDBACK_KEY, [feedback, ...readMockFeedbacks()]);
  addMockMessage({
    type: "system",
    title: "反馈已收到",
    content: `${category} 已进入处理队列。`,
    source: { type: "feedback", id: feedback.id },
  });
  return feedback;
};

export const readMockOrders = () => readList<OrderItem>(ORDER_KEY);

const readMockOrderStatusOverrides = () => readList<OrderStatusOverride>(ORDER_STATUS_KEY);

export const withMockOrderState = <T extends OrderItem>(order: T): T => {
  const override = readMockOrderStatusOverrides().find((item) => item.id === order.id);
  return override ? { ...order, status: override.status, statusText: override.statusText } : order;
};

export const addMockOrder = (input: { product: ProductDetail; skuName?: string; serviceSlot?: ServiceSlot; quantity?: number }) => {
  const quantity = input.quantity || 1;
  const order: OrderItem = {
    id: Date.now(),
    orderNo: `WB${Date.now()}`,
    product: {
      id: input.product.id,
      type: input.product.type,
      name: input.product.name,
      price: input.product.price,
      coverImage: input.product.coverImage,
      purchasableHint: input.product.purchasableHint,
    },
    quantity,
    amount: input.product.price * quantity,
    status: input.product.type === "virtual" ? "pending" : "reserved",
    statusText: input.product.type === "virtual" ? "已登记数字商品" : "已登记商品提醒",
    createdAt: now(),
    skuName: input.skuName,
    serviceTime: input.serviceSlot?.slotStart,
  };
  writeList(ORDER_KEY, [order, ...readMockOrders()]);
  addMockMessage({
    type: "order",
    title: input.product.type === "virtual" ? "数字商品已登记" : "商品提醒已登记",
    content: `${input.product.name} 已加入订单/预约列表。`,
    source: { type: "order", id: order.id },
  });
  return order;
};

export const cancelMockOrder = (id: number) => {
  const next = readMockOrders().map((item) => (item.id === id ? { ...item, status: "cancelled" as const, statusText: "已取消" } : item));
  writeList(ORDER_KEY, next);
  const override: OrderStatusOverride = { id, status: "cancelled", statusText: "已取消", updatedAt: now() };
  const rest = readMockOrderStatusOverrides().filter((item) => item.id !== id);
  writeList(ORDER_STATUS_KEY, [override, ...rest]);
  return withMockOrderState(next.find((item) => item.id === id) || ({ id, status: "cancelled", statusText: "已取消" } as OrderItem));
};

export const readMockMessages = () => readList<MessageItem>(MESSAGE_KEY);

const readMockMessageReadIds = () => readList<number>(MESSAGE_READ_KEY);

const writeMockMessageReadIds = (ids: number[]) => {
  writeList(MESSAGE_READ_KEY, [...new Set(ids)]);
};

export const withMockMessageReadState = <T extends MessageItem>(message: T): T => {
  const readIds = readMockMessageReadIds();
  return {
    ...message,
    isRead: message.isRead || readIds.includes(message.id),
  };
};

export const addMockMessage = (input: Omit<MessageItem, "id" | "isRead" | "createdAt">) => {
  const message: MessageItem = {
    ...input,
    id: Date.now(),
    isRead: false,
    createdAt: now(),
  };
  writeList(MESSAGE_KEY, [message, ...readMockMessages()]);
  return message;
};

export const markMockMessageRead = (id: number) => {
  const nextMessages = readMockMessages().map((item) => (item.id === id ? { ...item, isRead: true } : item));
  writeList(MESSAGE_KEY, nextMessages);
  writeMockMessageReadIds([...readMockMessageReadIds(), id]);
};

export const markAllMockMessagesRead = (ids: number[]) => {
  const idSet = new Set(ids);
  const nextMessages = readMockMessages().map((item) => (idSet.has(item.id) ? { ...item, isRead: true } : item));
  writeList(MESSAGE_KEY, nextMessages);
  writeMockMessageReadIds([...readMockMessageReadIds(), ...ids]);
};

export const readMockFavoriteOverrides = () => readList<FavoriteOverride>(FAVORITE_KEY);

export const isMockFavorited = (type: FavoriteTargetType, id: number, fallback = false) => {
  const override = readMockFavoriteOverrides().find((item) => item.type === type && item.id === id);
  return override ? override.favorited : fallback;
};

export const setMockFavorite = (type: FavoriteTargetType, id: number, favorited: boolean) => {
  const next: FavoriteOverride = { type, id, favorited, updatedAt: now() };
  const rest = readMockFavoriteOverrides().filter((item) => !(item.type === type && item.id === id));
  writeList(FAVORITE_KEY, [next, ...rest]);
  return next;
};

export const readMockResourceAccessRequests = () => readList<ResourceAccessRequest>(RESOURCE_ACCESS_KEY);

export const addMockResourceAccessRequest = (resource: BuildingResource) => {
  const exists = readMockResourceAccessRequests().find((item) => item.resourceId === resource.id);
  if (exists) return exists;

  const request: ResourceAccessRequest = {
    id: Date.now(),
    resourceId: resource.id,
    buildingId: resource.buildingId,
    resourceName: resource.name,
    status: "submitted",
    createdAt: now(),
  };
  writeList(RESOURCE_ACCESS_KEY, [request, ...readMockResourceAccessRequests()]);
  addMockMessage({
    type: "system",
    title: "数字资源授权申请已提交",
    content: `${resource.name} 的授权申请已进入审核队列。`,
    source: { type: "building", id: resource.buildingId },
  });
  return request;
};

export const readMockDataConsultations = () => readList<AuthorizationConsultation>(DATA_CONSULT_KEY);

export const addMockDataConsultation = (content = "希望了解 BIM/CAD 等数字资源授权边界和后续开放流程。") => {
  const consultation: AuthorizationConsultation = {
    id: Date.now(),
    topic: "数字资源授权咨询",
    content,
    status: "submitted",
    createdAt: now(),
  };
  writeList(DATA_CONSULT_KEY, [consultation, ...readMockDataConsultations()]);
  addMockMessage({
    type: "system",
    title: "授权咨询已记录",
    content: "数据交易授权咨询已进入处理队列。",
    source: { type: "consult", id: consultation.id },
  });
  return consultation;
};

export const readMockAuditRecords = (baseOrders: OrderItem[] = []): AuditRecord[] => {
  const postRecords: AuditRecord[] = readMockPosts().map((item) => ({
    id: `post-${item.id}`,
    module: "内容",
    title: item.title,
    desc: item.status === "pending" ? "社区内容已提交审核" : "社区内容已发布",
    status: item.status === "pending" ? "待处理" : "已记录",
    createdAt: item.createdAt,
  }));

  const orderRecords: AuditRecord[] = [...readMockOrders(), ...baseOrders].map(withMockOrderState).map((item) => ({
    id: `order-${item.id}`,
    module: "订单",
    title: item.product.name,
    desc: `${item.statusText} · ${item.orderNo}`,
    status: item.status === "cancelled" ? "已取消" : "已记录",
    createdAt: item.createdAt,
  }));

  const feedbackRecords: AuditRecord[] = readMockFeedbacks().map((item) => ({
    id: `feedback-${item.id}`,
    module: "反馈",
    title: item.category,
    desc: item.content,
    status: item.status === "closed" ? "已记录" : "待处理",
    createdAt: item.createdAt,
  }));

  const resourceRecords: AuditRecord[] = readMockResourceAccessRequests().map((item) => ({
    id: `resource-${item.id}`,
    module: "资源",
    title: item.resourceName,
    desc: "数字档案授权申请已登记",
    status: "待处理",
    createdAt: item.createdAt,
  }));

  const consultRecords: AuditRecord[] = readMockDataConsultations().map((item) => ({
    id: `consult-${item.id}`,
    module: "资源",
    title: item.topic,
    desc: item.content,
    status: item.status === "closed" ? "已记录" : "待处理",
    createdAt: item.createdAt,
  }));

  const messageRecords: AuditRecord[] = readMockMessages().slice(0, 8).map(withMockMessageReadState).map((item) => ({
    id: `message-${item.id}`,
    module: "消息",
    title: item.title,
    desc: item.content,
    status: item.isRead ? "已读" : "待处理",
    createdAt: item.createdAt,
  }));

  return [...postRecords, ...orderRecords, ...feedbackRecords, ...resourceRecords, ...consultRecords, ...messageRecords].sort(
    (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt),
  );
};
