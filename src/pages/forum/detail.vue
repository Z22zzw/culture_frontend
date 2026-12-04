<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { onLoad, onShareAppMessage, onShareTimeline } from "@dcloudio/uni-app";
import HeritageAvatar from "@/components/ui/HeritageAvatar.vue";
import HeritageButton from "@/components/ui/HeritageButton.vue";
import HeritageIcon from "@/components/ui/HeritageIcon.vue";
import HeritageState from "@/components/ui/HeritageState.vue";
import HeritageShell from "@/components/ui/HeritageShell.vue";
import { cultureApi } from "@/api/culture";
import type { PostSummary, Reply } from "@/types/domain";
import { useAppStore } from "@/stores/app";
import { formatDateTime } from "@/utils/format";
import { openPage } from "@/utils/navigation";
import { APP_SHARE_TITLE, SHARE_COVER_IMAGE } from "@/utils/share";

const appStore = useAppStore();
const id = ref(1001);
const post = ref<PostSummary>();
const replies = ref<Reply[]>([]);
const comment = ref("");
const liked = ref(false);
const favorited = ref(false);
const replyTarget = ref<{ kind: "post" | "reply"; id: number; nickname: string; parentReplyId?: number } | null>(null);
const replySort = ref<"earliest" | "latest">("earliest");
const replySortOptions = [
  { label: "最早回复", value: "earliest" },
  { label: "最新回复", value: "latest" },
] as const;

const replyTargetLabel = computed(() => {
  if (!replyTarget.value) return "";
  return replyTarget.value.kind === "post" ? `${replyTarget.value.nickname}（楼主）` : replyTarget.value.nickname;
});
const commentPlaceholder = computed(() => (replyTarget.value ? `回复 @${replyTargetLabel.value}` : "写下你的看法……"));
const replySortIndex = computed(() => replySortOptions.findIndex((item) => item.value === replySort.value));
const replySortLabel = computed(() => replySortOptions.find((item) => item.value === replySort.value)?.label || "最早回复");

const sortReplies = (items: Reply[]) => {
  return [...items].sort((a, b) => {
    const aTime = new Date(a.createdAt).getTime();
    const bTime = new Date(b.createdAt).getTime();
    return replySort.value === "latest" ? bTime - aTime : aTime - bTime;
  });
};

onLoad((query) => {
  id.value = Number(query?.id || 1001);
});

const shareTitle = () => post.value?.title || APP_SHARE_TITLE;
const shareQuery = () => `id=${id.value}`;
onShareAppMessage(() => ({ title: shareTitle(), path: `/pages/forum/detail?${shareQuery()}`, imageUrl: SHARE_COVER_IMAGE }));
onShareTimeline(() => ({ title: shareTitle(), query: shareQuery(), imageUrl: SHARE_COVER_IMAGE }));

const loading = ref(false);
const loadError = ref("");
const load = async () => {
  loading.value = true;
  loadError.value = "";
  try {
    post.value = await cultureApi.getPostDetail(id.value);
    liked.value = Boolean(post.value.isLiked);
    favorited.value = Boolean(post.value.isFavorited);
    replies.value = sortReplies((await cultureApi.getReplies(id.value)).list);
  } catch (error) {
    loadError.value = error instanceof Error ? error.message : "网络开小差了";
  } finally {
    loading.value = false;
  }
};
onMounted(load);

const toggleLike = async () => {
  if (!appStore.ensureLogin()) return;
  try { if (liked.value) await cultureApi.unlikePost(id.value); else await cultureApi.likePost(id.value); liked.value = !liked.value; uni.showToast({ title: liked.value ? "已点赞" : "已取消点赞", icon: "none" }); } catch (error) { uni.showToast({ title: error instanceof Error ? error.message : "操作失败", icon: "none" }); }
};

const toggleFavorite = async () => {
  if (!appStore.ensureLogin()) return;
  try { if (favorited.value) await cultureApi.removeFavorite("post", id.value); else await cultureApi.addFavorite("post", id.value); favorited.value = !favorited.value; uni.showToast({ title: favorited.value ? "已收藏" : "已取消收藏", icon: "none" }); } catch (error) { uni.showToast({ title: error instanceof Error ? error.message : "操作失败", icon: "none" }); }
};

const startReplyToPost = () => {
  if (!post.value) return;
  replyTarget.value = {
    kind: "post",
    id: post.value.user.id,
    nickname: post.value.user.nickname,
  };
};

const startReply = (target: Reply, parent?: Reply) => {
  replyTarget.value = {
    kind: "reply",
    id: target.user.id,
    parentReplyId: parent?.id || target.id,
    nickname: target.user.nickname,
  };
};

const clearReplyTarget = () => {
  replyTarget.value = null;
};

const appendChildReply = (parentReplyId: number, child: Reply) => {
  replies.value = replies.value.map((reply) => {
    if (reply.id !== parentReplyId) return reply;

    return {
      ...reply,
      previewChildren: [child, ...(reply.previewChildren || [])],
      childrenCount: Math.max(reply.childrenCount, reply.previewChildren?.length || 0) + 1,
    };
  });
};

const changeReplySort = (event: { detail?: { value?: number | string } }) => {
  const index = Number(event.detail?.value || 0);
  replySort.value = replySortOptions[index]?.value || "earliest";
  replies.value = sortReplies(replies.value);
};

const displayReplyContent = (reply: Reply) => {
  return reply.replyTo ? `回复@${reply.replyTo.nickname}：${reply.content}` : reply.content;
};

const displayChildContent = (child: Reply, parent: Reply) => {
  return `回复@${child.replyTo?.nickname || parent.user.nickname}：${child.content}`;
};

const sendComment = async () => {
  if (!appStore.ensureLogin()) return;
  const value = comment.value.trim();
  if (!value) {
    uni.showToast({ title: "请先写下回复内容", icon: "none" });
    return;
  }
  try {
    uni.showLoading({ title: "正在发送" });
    const created = await cultureApi.createReply(id.value, { content: value, parentReplyId: replyTarget.value?.kind === "reply" ? replyTarget.value.parentReplyId : undefined });
    if (replyTarget.value?.kind === "reply" && replyTarget.value.parentReplyId) appendChildReply(replyTarget.value.parentReplyId, created); else replies.value = sortReplies([created, ...replies.value]);
    if (post.value) post.value.replyCount += 1;
    comment.value = ""; clearReplyTarget();
    uni.showToast({ title: "回复已发布", icon: "success" });
  } catch (error) { uni.showToast({ title: error instanceof Error ? error.message : "回复失败", icon: "none" }); } finally { uni.hideLoading(); }
};

</script>

<template>
  <HeritageShell title="帖子详情" show-back no-tab-bar compact background-variant="plain">
    <HeritageState v-if="loading" type="loading" title="正在读取帖子" description="请稍候" />
    <HeritageState v-else-if="loadError" type="error" title="帖子加载失败" :description="loadError" action-text="重试" @action="load" />
    <template v-else>
    <view class="post-detail heritage-card">
      <view class="author">
        <HeritageAvatar :src="post?.user.avatar" :name="post?.user.nickname || '用户'" />
        <view>
          <text class="name">{{ post?.user.nickname }}</text>
          <text class="time">{{ formatDateTime(post?.createdAt) }}</text>
        </view>
      </view>
      <text class="title">{{ post?.title }}</text>
      <text class="content">{{ post?.content }}</text>
      <scroll-view v-if="post?.mediaUrls?.length" class="image-row" scroll-x :show-scrollbar="false">
        <view class="image-track">
          <image v-for="(url, index) in post.mediaUrls" :key="`${url}-${index}`" :src="url" mode="aspectFill" class="post-image" />
        </view>
      </scroll-view>
      <view v-if="post?.building?.id" class="location" role="button" hover-class="is-pressed" :hover-stay-time="60" @tap="openPage(`/pages/building/detail?id=${post.building.id}`)">
        <HeritageIcon name="pin" :size="32" /><text class="location__name">{{ post.building.name }}</text><HeritageIcon name="chevron" :size="28" />
      </view>
      <view v-else class="location is-muted"><HeritageIcon name="pin" :size="32" /><text class="location__name">社区主题分享</text></view>
      <view class="actions">
        <view :class="['action', liked && 'is-on']" role="button" hover-class="is-pressed" :hover-stay-time="60" @tap.stop="toggleLike">
          <HeritageIcon :name="liked ? 'heart-fill' : 'heart'" :size="40" /><text>{{ (post?.likeCount || 0) + (liked ? 1 : 0) }}</text>
        </view>
        <view :class="['action', favorited && 'is-on']" role="button" hover-class="is-pressed" :hover-stay-time="60" @tap.stop="toggleFavorite">
          <HeritageIcon :name="favorited ? 'star-fill' : 'star'" :size="40" /><text>{{ favorited ? '已收藏' : '收藏' }}</text>
        </view>
        <view class="action" role="button" hover-class="is-pressed" :hover-stay-time="60" @tap.stop="startReplyToPost">
          <HeritageIcon name="message" :size="40" /><text>{{ post?.replyCount || replies.length }} 评论</text>
        </view>
      </view>
    </view>

    <view class="reply-head">
      <text>全部回复 {{ replies.length }}</text>
      <picker mode="selector" :range="replySortOptions" range-key="label" :value="replySortIndex" @change="changeReplySort">
        <view class="reply-sort">
          <text>{{ replySortLabel }}</text>
          <HeritageIcon class="reply-sort__arrow" name="chevron-down" :size="28" />
        </view>
      </picker>
    </view>

    <view class="reply-list">
      <view v-for="reply in replies" :key="reply.id" class="reply heritage-card">
        <view class="author">
          <HeritageAvatar :src="reply.user.avatar" :name="reply.user.nickname" size="small" />
          <view>
            <text class="name">{{ reply.user.nickname }}</text>
            <text class="time">{{ formatDateTime(reply.createdAt) }}</text>
          </view>
        </view>
        <text class="content">{{ displayReplyContent(reply) }}</text>
        <view class="reply-actions">
          <HeritageButton variant="text" size="sm" @click="startReply(reply)">回复</HeritageButton>
        </view>
        <view v-for="child in reply.previewChildren || []" :key="child.id" class="child">
          <HeritageAvatar :src="child.user.avatar" :name="child.user.nickname" size="mini" />
          <view class="child-main">
            <text class="name child-name">{{ child.user.nickname }}</text>
            <text class="content child-content">{{ displayChildContent(child, reply) }}</text>
            <HeritageButton class="child-reply" variant="text" size="sm" @click="startReply(child, reply)">回复</HeritageButton>
          </view>
        </view>
        <text v-if="reply.childrenCount > (reply.previewChildren?.length || 0)" class="reply-more">另有 {{ reply.childrenCount - (reply.previewChildren?.length || 0) }} 条回复</text>
      </view>
    </view>

    <view class="comment-bar">
      <view v-if="replyTarget" class="reply-target">
        <text>正在回复 @{{ replyTargetLabel }}</text>
        <view class="reply-target__cancel" role="button" hover-class="is-pressed" :hover-stay-time="60" @tap="clearReplyTarget">取消</view>
      </view>
      <input v-model="comment" class="comment-input" :placeholder="commentPlaceholder" confirm-type="send" @confirm="sendComment" />
      <HeritageButton class="send-btn" size="md" @click="sendComment">{{ replyTarget ? '回复' : '发送' }}</HeritageButton>
    </view>
    </template>
  </HeritageShell>
</template>

<style scoped lang="scss">
.post-detail,
.reply {
  padding: 26rpx;
}

.author {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.name,
.time,
.title,
.content {
  display: block;
}

.name {
  color: $heritage-ink;
  font-family: $heritage-font-display;
  font-size: 28rpx;
  font-weight: 800;
}

.time {
  margin-top: 2rpx;
  color: $heritage-text-soft;
  font-size: 24rpx;
}

.topic,
.title {
  margin-top: 22rpx;
  text-wrap: pretty;
  color: $heritage-ink;
  font-family: $heritage-font-display;
  font-size: 36rpx;
  font-weight: 800;
}

.content {
  margin-top: 16rpx;
  color: $heritage-text-body;
  font-family: $heritage-font-ui;
  font-size: 26rpx;
  line-height: 1.58;
}

.image-row {
  width: 100%;
  margin-top: 22rpx;
  overflow: hidden;
  white-space: nowrap;
}

.image-track {
  display: inline-flex;
  gap: 12rpx;
  padding-right: 8rpx;
}

.post-image {
  width: 214rpx;
  height: 152rpx;
  border-radius: $heritage-radius-control;
  background: $heritage-media-placeholder;
}

.location {
  display: flex;
  align-items: center;
  gap: 10rpx;
  min-height: 80rpx;
  margin-top: $heritage-space-1;
  border-bottom: 1rpx dashed $heritage-line;
  color: $heritage-text-muted;
  font-size: 26rpx;
}

.location.is-pressed {
  background-color: rgba($heritage-red, 0.06);
}

.location__name {
  flex: 1;
  min-width: 0;
  @include heritage-ellipsis(1);
}

.location.is-muted {
  color: $heritage-text-muted;
}

.actions {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  padding-top: 8rpx;
}

.action {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10rpx;
  min-height: $heritage-tap-min;
  border-radius: $heritage-radius-control;
  color: $heritage-text;
  font-size: 26rpx;
  -webkit-tap-highlight-color: transparent;
}

.action.is-on {
  color: $heritage-red;
  font-weight: 800;
}

.action.is-pressed {
  background-color: rgba($heritage-red, 0.07);
}

.actions .is-on {
  color: $heritage-red;
  font-weight: 800;
}

.reply-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 30rpx 2rpx 18rpx;
  color: $heritage-ink;
  font-family: $heritage-font-display;
  font-size: 26rpx;
  font-weight: 800;
}

.reply-sort {
  display: flex;
  align-items: center;
  gap: 8rpx;
  min-height: 72rpx;
  padding: 0 $heritage-space-2;
  border: 1rpx solid rgba(126, 79, 52, 0.18);
  border-radius: 999rpx;
  background: rgba(255, 250, 242, 0.76);
  color: $heritage-ink;
  font-size: 24rpx;
}

.reply-sort__arrow {
  color: $heritage-red;
  font-size: 28rpx;
  line-height: 1;
}

.reply-list {
  display: grid;
  gap: 18rpx;
  padding-bottom: 250rpx;
}

.reply-actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 8rpx;
}

.child {
  display: flex;
  gap: 14rpx;
  margin-top: 18rpx;
  padding-left: 96rpx;
}

.child-main {
  flex: 1;
  min-width: 0;
}

.child-name {
  font-size: 24rpx;
}

.child-content {
  margin-top: 4rpx;
  font-size: 24rpx;
}


.reply-more {
  display: block;
  margin-top: $heritage-space-1;
  padding-top: $heritage-space-1;
  border-top: 1rpx dashed $heritage-line;
  color: $heritage-text-muted;
  font-size: 24rpx;
  text-align: center;
}

.comment-bar {
  position: fixed;
  left: 30rpx;
  right: 30rpx;
  bottom: calc(22rpx + env(safe-area-inset-bottom));
  z-index: 30;
  display: grid;
  grid-template-columns: 1fr auto;
  align-items: center;
  gap: 12rpx;
  padding: 14rpx;
  border-radius: $heritage-radius-card;
  background: rgba(255, 250, 242, 0.96);
  box-shadow: 0 8rpx 18rpx rgba(73, 42, 27, 0.08);
}

.reply-target {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 72rpx;
  padding: 0 8rpx;
  color: $heritage-ink;
  font-size: 24rpx;
  font-weight: 800;
}

.reply-target__cancel {
  display: flex;
  align-items: center;
  min-height: 72rpx;
  padding: 0 16rpx;
  color: $heritage-red;
}

.comment-input {
  height: 72rpx;
  border-radius: $heritage-radius-pill;
  padding: 0 26rpx;
  background: $heritage-paper-line;
  color: $heritage-text;
  font-family: $heritage-font-ui;
  font-size: 26rpx;
}
</style>
