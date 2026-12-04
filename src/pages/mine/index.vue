<script setup lang="ts">
import { onShareAppMessage, onShareTimeline } from "@dcloudio/uni-app";
import { APP_SHARE_TITLE, SHARE_COVER_IMAGE } from "@/utils/share";
import { computed, ref } from "vue";
import { onShow } from "@dcloudio/uni-app";
import HeritageAvatar from "@/components/ui/HeritageAvatar.vue";
import HeritageShell from "@/components/ui/HeritageShell.vue";
import HeritageButton from "@/components/ui/HeritageButton.vue";
import HeritageCell from "@/components/ui/HeritageCell.vue";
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
  return isH5Development ? "未登录（H5 可使用测试登录）" : "登录后同步收藏、订单和消息";
});

const stats = ref([
  { label: "收藏", value: 0, target: "/pages/favorites/index" },
  { label: "订单", value: 0, target: "/pages/orders/index" },
  { label: "消息", value: 0, target: "/pages/messages/index" },
]);

const menu = computed(() => [
  { title: "我的订单", icon: "order" as const, url: "/pages/orders/index", badge: 0 },
  { title: "我的收藏", icon: "star" as const, url: "/pages/favorites/index", badge: 0 },
  { title: "消息中心", icon: "message" as const, url: "/pages/messages/index", badge: stats.value[2]?.value || 0 },
  { title: "意见反馈", icon: "edit" as const, url: "/pages/feedback/index", badge: 0 },
  { title: "数字监管", icon: "doc" as const, url: "/pages/info/regulation", badge: 0 },
]);

async function refreshStats() {
  if (!appStore.isLoggedIn) {
    stats.value = stats.value.map((item) => ({ ...item, value: 0 }));
    return;
  }
  try {
    const [buildingFavorites, postFavorites, unread, orders] = await Promise.all([cultureApi.getFavorites("building"), cultureApi.getFavorites("post"), cultureApi.getUnreadCount(), cultureApi.getOrders("all")]);
    const favoriteCount = buildingFavorites.total + postFavorites.total;

    stats.value = [
      { label: "收藏", value: favoriteCount, target: "/pages/favorites/index" },
      { label: "订单", value: orders.list.filter((order) => order.status !== "cancelled").length, target: "/pages/orders/index" },
      { label: "消息", value: unread.unread || 0, target: "/pages/messages/index" },
    ];
  } catch {
    stats.value = stats.value.map((item) => ({ ...item, value: 0 }));
  }
}

const login = async () => {
  try {
    if (await appStore.loginWithWeChat()) {
      await refreshStats();
      uni.showToast({ title: "登录成功" });
    }
  } catch {
    uni.showToast({ title: "登录失败，请重试" });
  }
};

const confirmLogout = () => {
  uni.showModal({
    title: "退出登录",
    content: "退出后将无法查看收藏、订单和消息，确定退出吗？",
    confirmText: "退出",
    confirmColor: "#8f2b20",
    success: (res) => {
      if (!res.confirm) return;
      appStore.logout();
      refreshStats();
      uni.showToast({ title: "已退出登录", icon: "none" });
    },
  });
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
            
          </view>
          <text class="login-state">{{ loginStateText }}</text>
        </view>
        <HeritageButton v-if="appStore.isLoggedIn" variant="secondary" size="sm" @click="openPage('/pages/profile/edit')">编辑资料</HeritageButton>
        <HeritageButton v-else @click="login">微信登录</HeritageButton>
      </view>

      <view class="stat-grid">
        <view v-for="item in stats" :key="item.label" class="stat" hover-class="is-pressed" :hover-stay-time="60" @tap="openPage(item.target)">
          <text :class="['stat-value', item.value > 0 && item.label === '消息' && 'is-alert']">{{ item.value }}</text>
          <text class="stat-label">{{ item.label }}</text>
        </view>
      </view>
    </view>

    <view class="menu-card heritage-card">
      <HeritageCell v-for="item in menu" :key="item.title" :title="item.title" :icon="item.icon" :badge="item.badge" @click="openPage(item.url)" />
    </view>

    <view class="privacy-card heritage-card">
      <HeritageCell title="用户协议与隐私保护" desc="合规说明与保障，守护文化遗产数字安全" icon="shield" :value="`v${agreementVersion}`" @click="openPage('/pages/privacy/index')" />
    </view>

    <view v-if="appStore.isLoggedIn" class="logout-wrap">
      <HeritageButton variant="danger" block @click="confirmLogout">退出登录</HeritageButton>
    </view>
  </HeritageShell>
</template>

<style scoped lang="scss">
.profile-card {
  margin-top: 44rpx;
  padding: $heritage-space-2 $heritage-space-2 0;
  border-radius: $heritage-radius-card;
}

.profile-row {
  display: flex;
  align-items: center;
  gap: $heritage-space-1;
  padding-bottom: $heritage-space-2;
  border-bottom: 1rpx solid $heritage-line;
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

.nickname {
  color: $heritage-ink;
  font-family: $heritage-font-display;
  font-size: 38rpx;
  font-weight: 800;
}

.login-state {
  display: block;
  margin-top: 8rpx;
  color: $heritage-text-muted;
  font-size: 24rpx;
  line-height: 1.4;
}

.stat-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
}

.stat {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6rpx;
  min-height: 128rpx;
  border-radius: $heritage-radius-control;
  transition: background-color 120ms ease;
  -webkit-tap-highlight-color: transparent;
}

.stat + .stat {
  position: relative;
}

.stat + .stat::before {
  content: "";
  position: absolute;
  left: 0;
  top: 32rpx;
  bottom: 32rpx;
  width: 1rpx;
  background: $heritage-line;
}

.stat.is-pressed {
  background-color: rgba($heritage-red, 0.07);
}

.stat-value {
  color: $heritage-ink;
  font-family: $heritage-font-ui;
  font-size: 40rpx;
  font-weight: 800;
  line-height: 1;
}

.stat-value.is-alert {
  color: $heritage-red;
}

.stat-label {
  color: $heritage-text-muted;
  font-size: 24rpx;
}

.menu-card,
.privacy-card {
  margin-top: $heritage-space-2;
  padding: 0 $heritage-space-1;
  border-radius: $heritage-radius-card;
}

.logout-wrap {
  margin-top: $heritage-space-4;
  padding: 0 $heritage-space-1;
}
</style>
