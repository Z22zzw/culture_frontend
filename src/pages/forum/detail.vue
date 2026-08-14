<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { onLoad, onShareAppMessage, onShareTimeline } from "@dcloudio/uni-app";
import HeritageAvatar from "@/components/ui/HeritageAvatar.vue";
import HeritageShell from "@/components/ui/HeritageShell.vue";
import { cultureApi } from "@/api/culture";
import type { PostSummary, Reply } from "@/types/domain";
import { useAppStore } from "@/stores/app";
import { uploadCommunityMedia, type SelectedMedia } from "@/utils/mediaUpload";
import { formatDateTime } from "@/utils/format";
import { openPage } from "@/utils/navigation";
import { APP_SHARE_TITLE, SHARE_COVER_IMAGE } from "@/utils/share";

const appStore = useAppStore();
const id = ref(1001);
const post = ref<PostSummary>();
const replies = ref<Reply[]>([]);
const comment = ref("");
const commentMedia = ref<SelectedMedia[]>([]);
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

onMounted(async () => {
  post.value = await cultureApi.getPostDetail(id.value);
  liked.value = Boolean(post.value.isLiked);
  favorited.value = Boolean(post.value.isFavorited);
  replies.value = sortReplies((await cultureApi.getReplies(id.value)).list);
});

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
  if (!value && !commentMedia.value.length) {
    uni.showToast({ title: "请先写下回复内容或添加图片", icon: "none" });
    return;
  }
  const content = value || "分享图片记录";
  try {
    uni.showLoading({ title: commentMedia.value.length ? "正在上传素材" : "正在发送" });
    const mediaUrls = await uploadCommunityMedia(commentMedia.value, "reply");
    const created = await cultureApi.createReply(id.value, { content, mediaUrls, parentReplyId: replyTarget.value?.kind === "reply" ? replyTarget.value.parentReplyId : undefined });
    if (replyTarget.value?.kind === "reply" && replyTarget.value.parentReplyId) appendChildReply(replyTarget.value.parentReplyId, created); else replies.value = sortReplies([created, ...replies.value]);
    if (post.value) post.value.replyCount += 1;
    comment.value = ""; commentMedia.value = []; clearReplyTarget();
    uni.showToast({ title: "回复已发布", icon: "success" });
  } catch (error) { uni.showToast({ title: error instanceof Error ? error.message : "回复失败", icon: "none" }); } finally { uni.hideLoading(); }
};

const addCommentImage = async () => {
  uni.showToast({ title: "图片审核升级中，暂不支持回复图片", icon: "none" });
};

const removeCommentImage = (index: number) => {
  commentMedia.value.splice(index, 1);
};
</script>

<template>
  <HeritageShell title="帖子详情" show-back no-tab-bar compact background-variant="plain">
    <view class="post-detail heritage-card">
      <view class="author">
        <HeritageAvatar :src="post?.user.avatar" :name="post?.user.nickname || '用户'" />
        <view>
          <text class="name">{{ post?.user.nickname }}</text>
          <text class="time">{{ formatDateTime(post?.createdAt) }}</text>
        </view>
        <text class="heritage-tag topic">探访分享</text>
      </view>
      <text class="title">{{ post?.title }}</text>
      <text class="content">{{ post?.content }}</text>
      <scroll-view v-if="post?.mediaUrls?.length" class="image-row" scroll-x :show-scrollbar="false">
        <view class="image-track">
          <image v-for="(url, index) in post.mediaUrls" :key="`${url}-${index}`" :src="url" mode="aspectFill" class="post-image" />
        </view>
      </scroll-view>
      <view class="location" @tap="openPage(`/pages/building/detail?id=${post?.building?.id || 1}`)">⌖ {{ post?.building?.name || '未关联建筑' }} ›</view>
      <view class="actions">
        <text :class="liked && 'is-on'" @tap.stop="toggleLike">{{ liked ? '♥' : '♡' }} {{ (post?.likeCount || 0) + (liked ? 1 : 0) }}</text>
        <text :class="favorited && 'is-on'" @tap.stop="toggleFavorite">{{ favorited ? '★' : '☆' }} 收藏</text>
        <text>☵ {{ post?.replyCount || replies.length }}</text>
        <text @tap.stop="startReplyToPost">↩ 楼主</text>
      </view>
    </view>

    <view class="reply-head">
      <text>全部回复 {{ replies.length }}</text>
      <picker mode="selector" :range="replySortOptions" range-key="label" :value="replySortIndex" @change="changeReplySort">
        <view class="reply-sort">
          <text>{{ replySortLabel }}</text>
          <text class="reply-sort__arrow">⌄</text>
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
          <text class="more">•••</text>
        </view>
        <text class="content">{{ displayReplyContent(reply) }}</text>
        <scroll-view v-if="reply.mediaUrls.length" class="reply-images" scroll-x :show-scrollbar="false">
          <view class="reply-image-track">
            <image v-for="(url, index) in reply.mediaUrls" :key="`${reply.id}-${url}-${index}`" :src="url" mode="aspectFill" class="reply-image" />
          </view>
        </scroll-view>
        <view class="reply-actions">
          <text @tap.stop="startReply(reply)">回复</text>
        </view>
        <view v-for="child in reply.previewChildren || []" :key="child.id" class="child">
          <HeritageAvatar :src="child.user.avatar" :name="child.user.nickname" size="mini" />
          <view class="child-main">
            <text class="name child-name">{{ child.user.nickname }}</text>
            <text class="content child-content">{{ displayChildContent(child, reply) }}</text>
            <scroll-view v-if="child.mediaUrls.length" class="child-images" scroll-x :show-scrollbar="false">
              <view class="child-image-track">
                <image v-for="(url, index) in child.mediaUrls" :key="`${child.id}-${url}-${index}`" :src="url" mode="aspectFill" class="child-image" />
              </view>
            </scroll-view>
            <text class="child-reply" @tap.stop="startReply(child, reply)">回复</text>
          </view>
        </view>
        <view v-if="reply.childrenCount > (reply.previewChildren?.length || 0)" class="reply-more">
          查看更多回复（{{ reply.childrenCount - (reply.previewChildren?.length || 0) }}）
        </view>
      </view>
    </view>

    <view class="comment-bar">
      <view v-if="replyTarget" class="reply-target">
        <text>正在回复 @{{ replyTargetLabel }}</text>
        <text class="reply-target__cancel" @tap="clearReplyTarget">取消</text>
      </view>
      <scroll-view v-if="commentMedia.length" class="comment-image-strip" scroll-x :show-scrollbar="false">
        <view class="comment-image-track">
          <view v-for="(item, index) in commentMedia" :key="`${item.preview}-${index}`" class="comment-image">
            <video v-if="item.type === 'video'" :src="item.preview" muted />
            <image v-else :src="item.preview" mode="aspectFill" />
            <text @tap.stop="removeCommentImage(index)">×</text>
          </view>
        </view>
      </scroll-view>
      <input v-model="comment" class="comment-input" :placeholder="commentPlaceholder" confirm-type="send" @confirm="sendComment" />
      <button class="media-btn" @tap="addCommentImage">
        <view class="image-icon">
          <view class="image-icon__sun" />
          <view class="image-icon__ridge" />
        </view>
      </button>
      <button class="send-btn" @tap="sendComment">{{ replyTarget ? '回复' : '发送' }}</button>
    </view>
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
  color: #5d160c;
  font-family: "FengYaSong", "STKaiti", "KaiTi", "Songti SC", serif;
  font-size: 28rpx;
  font-weight: 800;
}

.time {
  margin-top: 2rpx;
  color: #827268;
  font-size: 23rpx;
}

.topic,
.more {
  margin-left: auto;
}

.title {
  margin-top: 22rpx;
  color: #5d160c;
  font-family: "FengYaSong", "STKaiti", "KaiTi", "Songti SC", serif;
  font-size: 36rpx;
  font-weight: 800;
}

.content {
  margin-top: 16rpx;
  color: #43352e;
  font-family: "PingFang SC", "Microsoft YaHei", "Helvetica Neue", Arial, system-ui, sans-serif;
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
  border-radius: 6rpx;
  background: #69170d;
}

.location {
  margin-top: 16rpx;
  padding-bottom: 18rpx;
  border-bottom: 1rpx solid rgba(189, 51, 37, 0.45);
  color: #76695f;
  font-size: 24rpx;
}

.actions {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  padding-top: 18rpx;
  color: #4c433c;
  text-align: center;
  font-size: 25rpx;
}

.actions .is-on {
  color: #bd3325;
  font-weight: 800;
}

.reply-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 30rpx 2rpx 18rpx;
  color: #5d160c;
  font-family: "FengYaSong", "STKaiti", "KaiTi", "Songti SC", serif;
  font-size: 26rpx;
  font-weight: 800;
}

.reply-sort {
  display: flex;
  align-items: center;
  gap: 8rpx;
  height: 52rpx;
  padding: 0 18rpx;
  border: 1rpx solid rgba(126, 79, 52, 0.18);
  border-radius: 999rpx;
  background: rgba(255, 250, 242, 0.76);
  color: #5d160c;
  font-size: 24rpx;
}

.reply-sort__arrow {
  color: #bd3325;
  font-size: 28rpx;
  line-height: 1;
}

.reply-list {
  display: grid;
  gap: 18rpx;
  padding-bottom: 250rpx;
}

.reply-images {
  width: 100%;
  margin-top: 16rpx;
  overflow: hidden;
  white-space: nowrap;
}

.reply-image-track {
  display: inline-flex;
  gap: 12rpx;
  padding-right: 8rpx;
}

.reply-image {
  width: 172rpx;
  height: 124rpx;
  border-radius: 6rpx;
  background: #69170d;
}

.reply-actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 14rpx;
  color: #bd3325;
  font-size: 24rpx;
  font-weight: 800;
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

.child-images {
  width: 100%;
  margin-top: 10rpx;
  overflow: hidden;
  white-space: nowrap;
}

.child-image-track {
  display: inline-flex;
  gap: 10rpx;
  padding-right: 8rpx;
}

.child-image {
  width: 132rpx;
  height: 94rpx;
  border-radius: 6rpx;
  background: #69170d;
}

.child-reply {
  display: inline-block;
  margin-top: 8rpx;
  color: #bd3325;
  font-size: 23rpx;
  font-weight: 800;
}

.reply-more {
  margin-top: 22rpx;
  padding-top: 18rpx;
  border-top: 1rpx solid rgba(189, 51, 37, 0.42);
  color: #5d160c;
  text-align: center;
  font-size: 26rpx;
  font-weight: 800;
}

.comment-bar {
  position: fixed;
  left: 30rpx;
  right: 30rpx;
  bottom: calc(22rpx + env(safe-area-inset-bottom));
  z-index: 30;
  display: grid;
  grid-template-columns: 1fr 74rpx 136rpx;
  gap: 12rpx;
  padding: 14rpx;
  border-radius: 10rpx;
  background: rgba(255, 250, 242, 0.96);
  box-shadow: 0 8rpx 18rpx rgba(73, 42, 27, 0.08);
}

.comment-image-strip {
  grid-column: 1 / -1;
  width: 100%;
  overflow: hidden;
  white-space: nowrap;
}

.comment-image-track {
  display: inline-flex;
  gap: 10rpx;
}

.comment-image {
  position: relative;
  width: 104rpx;
  height: 78rpx;
  overflow: hidden;
  border-radius: 6rpx;
  background: #69170d;
}

.comment-image image {
  width: 100%;
  height: 100%;
}

.comment-image text {
  position: absolute;
  right: 4rpx;
  top: 4rpx;
  width: 28rpx;
  height: 28rpx;
  border-radius: 50%;
  background: #fff8ef;
  color: #4a231a;
  text-align: center;
  font-size: 22rpx;
  line-height: 28rpx;
}

.reply-target {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 42rpx;
  padding: 0 8rpx 6rpx;
  color: #5d160c;
  font-size: 23rpx;
  font-weight: 800;
}

.reply-target__cancel {
  color: #bd3325;
}

.comment-input,
.media-btn,
.send-btn {
  height: 64rpx;
  border-radius: 999rpx;
}

.comment-input {
  padding: 0 26rpx;
  background: #efe5db;
  color: #4a231a;
  font-family: "PingFang SC", "Microsoft YaHei", "Helvetica Neue", Arial, system-ui, sans-serif;
  font-size: 26rpx;
}

.media-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  background: #efe5db;
}

.media-btn::after,
.send-btn::after {
  border: 0;
}

.image-icon {
  position: relative;
  width: 36rpx;
  height: 30rpx;
  border: 3rpx solid #8a3125;
  border-radius: 6rpx;
}

.image-icon__sun {
  position: absolute;
  right: 5rpx;
  top: 5rpx;
  width: 7rpx;
  height: 7rpx;
  border-radius: 50%;
  background: #8a3125;
}

.image-icon__ridge {
  position: absolute;
  left: 5rpx;
  right: 5rpx;
  bottom: 5rpx;
  height: 10rpx;
  border-radius: 2rpx;
  background: linear-gradient(135deg, transparent 0 28%, #8a3125 29% 52%, transparent 53%),
    linear-gradient(45deg, transparent 0 42%, #8a3125 43% 72%, transparent 73%);
}

.send-btn {
  width: 100%;
  margin: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  padding: 5rpx 0 0;
  background: #bd3325;
  color: #fff8ef;
  font-size: 27rpx;
  font-weight: 700;
  line-height: 1;
}
</style>
