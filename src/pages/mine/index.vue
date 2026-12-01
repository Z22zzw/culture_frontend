<script setup lang="ts">
import { onShareAppMessage, onShareTimeline } from "@dcloudio/uni-app";
import { APP_SHARE_TITLE, SHARE_COVER_IMAGE } from "@/utils/share";
import { computed, ref } from "vue";
import { onShow } from "@dcloudio/uni-app";
import HeritageAvatar from "@/components/ui/HeritageAvatar.vue";
import HeritageShell from "@/components/ui/HeritageShell.vue";
import { cultureApi } from "@/api/culture";
import { useAppStore } from "@/stores/app";
import { openPage } from "@/utils/navigation";
import { onLoad } from "@dcloudio/uni-app";

const appStore = useAppStore();
const from = ref("");
onLoad((query) => { from.value = String(query?.from || ""); });
const agreementVersion = computed(() => (appStore.agreement?.version || "1.0.0").replace(/^v/i, ""));
const isH5Development = import.meta.env.DEV && uni.getSystemInfoSync().uniPlatform !== "mp-weixin";
const loginStateText = computed(() => {
  if (appStore.isLoggedIn) return isH5Development ? "已登录（H5 测试环境）" : "已登录";
  return isH5Development ? "未登录（H5 可使用测试登录）" : "未登录";
});

const stats = ref([
  { label: "收藏", value: 0, target: "/pages/favorites/index", icon: "☆" },
  { label: "订单", value: 0, target: "/pages/orders/index", icon: "▣" },
  { label: "消息", value: 0, target: "/pages/messages/index", icon: "◔" },
]);

const menu = [
  { title: "我的订单", icon: "▤", url: "/pages/orders/index" },
  { title: "我的收藏", icon: "☆", url: "/pages/favorites/index" },
  { title: "消息中心", icon: "◔", url: "/pages/messages/index" },
  { title: "意见反馈", icon: "✎", url: "/pages/feedback/index" },
  { title: "用户协议", icon: "▧", url: "/pages/privacy/index" },
  { title: "退出登录", icon: "↩", action: "logout" },
];

async function refreshStats() {
  if (!appStore.isLoggedIn) {
    stats.value = stats.value.map((item) => ({ ...item, value: 0 }));
    return;
  }
  try {
    const [buildingFavorites, postFavorites, unread] = await Promise.all([cultureApi.getFavorites("building"), cultureApi.getFavorites("post"), cultureApi.getUnreadCount()]);
    const favoriteCount = buildingFavorites.total + postFavorites.total;

    stats.value = [
      { label: "收藏", value: favoriteCount, target: "/pages/favorites/index", icon: "☆" },
      { label: "订单", value: 0, target: "/pages/orders/index", icon: "▣" },
      { label: "消息", value: unread.unread || 0, target: "/pages/messages/index", icon: "◔" },
    ];
  } catch {
    stats.value = stats.value.map((item) => ({ ...item, value: 0 }));
  }
}

const login = async () => {
  try {
    if (await appStore.loginWithWeChat()) {
      await refreshStats();
      uni.showToast({ title: "登录成功", icon: "success" });
    }
  } catch {
    uni.showToast({ title: "登录失败，请重试", icon: "none" });
  }
};

const openMenu = (item: (typeof menu)[number]) => {
  if (item.action === "logout") {
    appStore.logout();
    refreshStats();
    uni.showToast({ title: "已退出登录", icon: "none" });
    return;
  }
  if (item.url) openPage(item.url);
};

onShow(refreshStats);
onShareAppMessage(() => ({ title: APP_SHARE_TITLE, path: "/pages/home/index", imageUrl: SHARE_COVER_IMAGE }));
onShareTimeline(() => ({ title: APP_SHARE_TITLE, query: "", imageUrl: SHARE_COVER_IMAGE }));
</script>

<template>
  <HeritageShell title="我的" active-tab="mine">
    <view class="profile-card heritage-card">
      <view class="profile-row">
        <HeritageAvatar :src="appStore.user?.avatar" :name="appStore.user?.nickname || '游客'" size="profile" />
        <view class="profile-copy">
          <view class="name-row">
            <text class="nickname">{{ appStore.user?.nickname || '游客' }}</text>
            <text v-if="appStore.isLoggedIn" class="heritage-tag">普通用户</text>
          </view>
          <text class="login-state">{{ loginStateText }}</text>
        </view>
        <button class="edit" @tap="appStore.isLoggedIn ? openPage('/pages/profile/edit') : login()">{{ appStore.isLoggedIn ? '编辑资料 ›' : '登录 ›' }}</button>
      </view>

      <view class="stat-grid">
        <view v-for="item in stats" :key="item.label" class="stat" @tap="openPage(item.target)">
          <view class="stat-icon">{{ item.icon }}</view>
          <view>
            <text class="stat-label">{{ item.label }}</text>
            <text class="stat-value">{{ item.value }}</text>
          </view>
        </view>
      </view>
    </view>

    <view class="menu-card heritage-card">
      <view v-for="item in menu" :key="item.title" class="menu-item" @tap="openMenu(item)">
        <text class="menu-icon">{{ item.icon }}</text>
        <text class="menu-title">{{ item.title }}</text>
        <text class="menu-arrow">›</text>
      </view>
    </view>

    <view class="privacy-card heritage-card" hover-class="is-pressed" :hover-stay-time="60" @tap="openPage('/pages/privacy/index')">
      <text class="privacy-icon">盾</text>
      <view class="privacy-copy">
        <text class="privacy-title">服务与隐私保护</text>
        <text class="privacy-text">合规说明与保障，守护文化遗产数字安全</text>
      </view>
      <text class="privacy-version">协议版本 {{ agreementVersion }} ›</text>
    </view>
  </HeritageShell>
</template>

<style scoped lang="scss">
.profile-card {
  margin-top: 44rpx;
  padding: 26rpx 26rpx 22rpx;
}

.profile-row {
  display: flex;
  align-items: center;
  gap: 20rpx;
  padding-bottom: 24rpx;
  border-bottom: 1rpx solid rgba(95, 54, 38, 0.18);
}

.profile-copy {
  flex: 1;
  min-width: 0;
}

.name-row {
  display: flex;
  align-items: center;
  gap: 14rpx;
}

.nickname,
.stat-value,
.privacy-title {
  color: #5d160c;
  font-weight: 800;
}

.nickname {
  font-family: $heritage-font-display;
  font-size: 38rpx;
}

.login-state {
  display: block;
  margin-top: 8rpx;
  color: #7c695f;
  font-size: 25rpx;
}

.edit {
  color: #9c2f24;
  font-size: 24rpx;
  font-weight: 700;
}

.stat-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  padding-top: 20rpx;
}

.stat {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 14rpx;
}

.stat-icon,
.menu-icon {
  width: 54rpx;
  height: 54rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  border: 1rpx solid rgba(189, 51, 37, 0.18);
  color: #bd3325;
  background: #fff8ef;
  box-shadow: 0 4rpx 12rpx rgba(73, 42, 27, 0.08);
}

.stat-label,
.stat-value {
  display: block;
}

.stat-label {
  color: #5d160c;
  font-size: 24rpx;
}

.stat-value {
  font-family: $heritage-font-ui;
  font-size: 34rpx;
  line-height: 1;
}

.menu-card {
  margin-top: 18rpx;
  padding: 10rpx 26rpx;
}

.menu-item {
  display: flex;
  align-items: center;
  min-height: 80rpx;
  border-bottom: 1rpx solid rgba(95, 54, 38, 0.16);
}

.menu-item:last-child {
  border-bottom: 0;
}

.menu-title {
  flex: 1;
  margin-left: 22rpx;
  color: #5d160c;
  font-family: $heritage-font-display;
  font-size: 29rpx;
  font-weight: 800;
}

.menu-arrow {
  color: #766a60;
  font-size: 38rpx;
}

.privacy-card {
  display: flex;
  align-items: center;
  gap: 22rpx;
  margin-top: 20rpx;
  padding: 28rpx;
  @include heritage-pressable(0.99, 0.94);
}

.privacy-icon {
  width: 78rpx;
  height: 78rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #b9863f;
  font-size: 28rpx;
  font-weight: 800;
}

.privacy-copy {
  flex: 1;
  min-width: 0;
}

.privacy-version {
  flex: 0 0 auto;
  color: $heritage-text-muted;
  font-size: 22rpx;
  white-space: nowrap;
}

.privacy-title,
.privacy-text {
  display: block;
}

.privacy-title {
  font-family: $heritage-font-display;
  font-size: 28rpx;
}

.privacy-text {
  margin-top: 6rpx;
  color: #7c695f;
  font-size: 22rpx;
  text-wrap: pretty;
}
</style>
