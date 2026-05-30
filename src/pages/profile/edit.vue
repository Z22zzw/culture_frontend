<script setup lang="ts">
import { computed, ref } from "vue";
import { onBackPress } from "@dcloudio/uni-app";
import HeritageAvatar from "@/components/ui/HeritageAvatar.vue";
import HeritageShell from "@/components/ui/HeritageShell.vue";
import { useAppStore } from "@/stores/app";
import { goBackOrHome, openPage } from "@/utils/navigation";

const appStore = useAppStore();
if (!appStore.user) appStore.mockLogin();

const nickname = ref(appStore.user?.nickname || "山间石径");
const avatar = ref(appStore.user?.avatar || "");
const phone = ref(appStore.user?.phone || "");
const phoneAuthorized = ref(Boolean(appStore.user?.phoneAuthorized));

const profileState = () => ({
  nickname: nickname.value,
  avatar: avatar.value,
  phone: phone.value,
  phoneAuthorized: phoneAuthorized.value,
});
const savedSnapshot = ref(profileState());
const hasUnsavedChanges = computed(() => JSON.stringify(profileState()) !== JSON.stringify(savedSnapshot.value));

const refreshSnapshot = () => {
  savedSnapshot.value = profileState();
};

const confirmDiscardIfNeeded = (onConfirm: () => void) => {
  if (!hasUnsavedChanges.value) {
    onConfirm();
    return;
  }

  uni.showModal({
    title: "资料未保存",
    content: "你修改了资料但还没有保存，确定不保存并退出吗？",
    cancelText: "继续编辑",
    confirmText: "不保存退出",
    success: (res) => {
      if (res.confirm) onConfirm();
    },
  });
};

const handleBack = () => {
  confirmDiscardIfNeeded(goBackOrHome);
};

onBackPress(() => {
  handleBack();
  return true;
});

const save = () => {
  const nextNickname = nickname.value.trim() || "山间石径";
  appStore.updateProfile({
    nickname: nextNickname,
    avatar: avatar.value,
    phone: phone.value,
    phoneAuthorized: phoneAuthorized.value,
  });
  nickname.value = appStore.user?.nickname || nextNickname;
  avatar.value = appStore.user?.avatar || "";
  phone.value = appStore.user?.phone || "";
  phoneAuthorized.value = Boolean(appStore.user?.phoneAuthorized);
  refreshSnapshot();
  uni.showToast({ title: "已保存", icon: "success" });
};

const changeAvatar = () => {
  avatar.value = avatar.value ? "" : "/static/logo.png";
  uni.showToast({ title: "已切换头像", icon: "none" });
};

const nextMockPhone = () => (phone.value === "138****5688" ? "136****2026" : "138****5688");

const handlePhoneAuth = () => {
  if (!phoneAuthorized.value) {
    phone.value = nextMockPhone();
    phoneAuthorized.value = true;
    uni.showToast({ title: "已完成手机号授权", icon: "none" });
    return;
  }

  uni.showModal({
    title: "手机号授权",
    content: "当前为本地演示授权，可重新生成一个脱敏手机号，或取消授权。",
    cancelText: "取消授权",
    confirmText: "重新授权",
    success: (res) => {
      if (res.confirm) {
        phone.value = nextMockPhone();
        phoneAuthorized.value = true;
        uni.showToast({ title: "已更新手机号", icon: "none" });
      } else if (res.cancel) {
        phone.value = "";
        phoneAuthorized.value = false;
        uni.showToast({ title: "已取消手机号授权", icon: "none" });
      }
    },
  });
};

const logout = () => {
  confirmDiscardIfNeeded(() => {
    appStore.logout();
    uni.showToast({ title: "已退出登录", icon: "none" });
    openPage("/pages/mine/index");
  });
};
</script>

<template>
  <HeritageShell title="编辑资料" show-back no-tab-bar compact background-variant="plain" @back="handleBack">
    <view class="avatar-card heritage-card">
      <view class="avatar-wrap">
        <HeritageAvatar :src="avatar" :name="nickname || appStore.user?.nickname || '用户'" size="large" />
        <button class="camera" @tap="changeAvatar">▣</button>
      </view>
      <text class="change-avatar" @tap="changeAvatar">更换头像</text>
    </view>

    <view class="form-card heritage-card">
      <view class="form-row">
        <text class="row-icon">♙</text>
        <text class="row-label">昵称</text>
        <input v-model="nickname" class="nickname-input" />
        <button class="clear" @tap="nickname = ''">×</button>
      </view>
      <view class="form-row" @tap="handlePhoneAuth">
        <text class="row-icon">▯</text>
        <text class="row-label">手机号</text>
        <text class="row-value">{{ phoneAuthorized ? phone : '未授权' }}</text>
        <text :class="['heritage-tag', phoneAuthorized && 'auth-tag']">{{ phoneAuthorized ? '已授权' : '去授权' }}</text>
        <text class="arrow">›</text>
      </view>
      <view class="form-row">
        <text class="row-icon">盾</text>
        <text class="row-label">账号状态</text>
        <text class="row-value">正常</text>
        <text class="arrow">›</text>
      </view>
      <view class="form-row">
        <text class="row-icon">☵</text>
        <text class="row-label">登陆方式</text>
        <text class="row-value">{{ appStore.isLoggedIn ? '微信账号 / 本地演示' : '未登录' }}</text>
        <text class="arrow">›</text>
      </view>
    </view>

    <button class="logout" @tap="logout">⏻ 退出登录</button>
    <button class="save heritage-primary-button" @tap="save">保存资料</button>

    <view v-if="hasUnsavedChanges" class="unsaved-tip heritage-card">资料已修改，离开前请保存或确认不保存退出</view>
    <view class="tip-card heritage-card">个人信息仅用于账号识别与服务通知</view>
  </HeritageShell>
</template>

<style scoped lang="scss">
.avatar-card {
  padding: 46rpx 0 36rpx;
  text-align: center;
}

.avatar-wrap {
  position: relative;
  width: 214rpx;
  height: 214rpx;
  margin: 0 auto;
}

.camera {
  position: absolute;
  right: -10rpx;
  bottom: 20rpx;
  width: 66rpx;
  height: 66rpx;
  border-radius: 50%;
  background: #fff8ef;
  color: #bd3325;
  font-size: 34rpx;
}

.change-avatar {
  display: block;
  margin-top: 26rpx;
  color: #5d160c;
  font-family: "FengYaSong", "STKaiti", "KaiTi", "Songti SC", serif;
  font-size: 34rpx;
  font-weight: 800;
}

.form-card {
  margin-top: 24rpx;
  padding: 20rpx 26rpx;
}

.form-row {
  display: flex;
  align-items: center;
  min-height: 118rpx;
  border-bottom: 1rpx solid rgba(95, 54, 38, 0.16);
}

.form-row:last-child {
  border-bottom: 0;
}

.row-icon {
  width: 54rpx;
  color: #b9863f;
  font-size: 32rpx;
}

.row-label {
  width: 150rpx;
  color: #5d160c;
  font-family: "FengYaSong", "STKaiti", "KaiTi", "Songti SC", serif;
  font-size: 30rpx;
  font-weight: 800;
}

.nickname-input {
  flex: 1;
  height: 64rpx;
  padding: 0 18rpx;
  border: 1rpx solid rgba(95, 54, 38, 0.22);
  border-radius: 8rpx;
  color: #4a231a;
  font-family: "PingFang SC", "Microsoft YaHei", "Helvetica Neue", Arial, system-ui, sans-serif;
  font-size: 28rpx;
}

.clear {
  width: 44rpx;
  color: #8a8178;
  font-size: 32rpx;
}

.row-value {
  flex: 1;
  color: #4c433c;
  font-family: "PingFang SC", "Microsoft YaHei", "Helvetica Neue", Arial, system-ui, sans-serif;
  font-size: 28rpx;
}

.auth-tag {
  border-color: rgba(189, 51, 37, 0.22);
  background: rgba(189, 51, 37, 0.1);
  color: #bd3325;
}

.arrow {
  color: #8a8178;
  font-size: 42rpx;
}

.logout,
.save {
  width: 524rpx;
  margin: 34rpx auto 0;
}

.logout {
  height: 74rpx;
  border: 1rpx solid #bd3325;
  border-radius: 8rpx;
  color: #bd3325;
  background: rgba(255, 250, 242, 0.58);
  font-size: 28rpx;
  font-weight: 800;
}

.tip-card {
  margin-top: 30rpx;
  padding: 34rpx;
  color: #5d160c;
  font-size: 27rpx;
  font-weight: 800;
}

.unsaved-tip {
  margin-top: 24rpx;
  padding: 20rpx 24rpx;
  border-color: rgba(189, 51, 37, 0.26);
  background: rgba(189, 51, 37, 0.08);
  color: #bd3325;
  font-size: 25rpx;
  font-weight: 800;
}
</style>
