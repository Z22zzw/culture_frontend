<script setup lang="ts">
import { onShareAppMessage, onShareTimeline } from "@dcloudio/uni-app";
import { APP_SHARE_TITLE, SHARE_COVER_IMAGE } from "@/utils/share";
import { computed, ref } from "vue";
import { onBackPress } from "@dcloudio/uni-app";
import HeritageAvatar from "@/components/ui/HeritageAvatar.vue";
import HeritageButton from "@/components/ui/HeritageButton.vue";
import HeritageIcon from "@/components/ui/HeritageIcon.vue";
import HeritageShell from "@/components/ui/HeritageShell.vue";
import { useAppStore } from "@/stores/app";
import { openPage } from "@/utils/navigation";
import { cultureApi } from "@/api/culture";

const appStore = useAppStore();

const nickname = ref(appStore.user?.nickname || "");
const avatar = ref(appStore.user?.avatar || "");
const phone = ref(appStore.user?.phone || "");
const phoneAuthorized = ref(Boolean(appStore.user?.phoneAuthorized));
const uploadingAvatar = ref(false);
const authorizingPhone = ref(false);
const isMiniProgram = computed(() => uni.getSystemInfoSync().uniPlatform === "mp-weixin");
const phoneTagText = computed(() => {
  if (authorizingPhone.value) return "授权中…";
  if (phoneAuthorized.value) return "已授权";
  return isMiniProgram.value ? "微信授权" : "小程序内授权";
});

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

const confirmLogout = () => {
  uni.showModal({
    title: "退出登录",
    content: "退出后将无法查看收藏、订单和消息，确定退出吗？",
    confirmText: "退出",
    confirmColor: "#8f2b20",
    success: (res) => { if (res.confirm) logout(); },
  });
};

const handleBack = () => {
  // 编辑资料的唯一上级入口是“我的”。H5 的 navigateBack 会触发
  // onBackPress；在该回调中再次调用 navigateBack 会导致递归拦截。
  confirmDiscardIfNeeded(() => openPage("/pages/mine/index"));
};

onBackPress(() => {
  handleBack();
  return true;
});

const save = async () => {
  if (!appStore.user) {
    uni.showToast({ title: "请先登录", icon: "none" });
    return;
  }
  try {
    await appStore.updateProfile({ nickname: nickname.value.trim(), avatar: avatar.value });
    nickname.value = appStore.user?.nickname || "";
    avatar.value = appStore.user?.avatar || "";
    phone.value = appStore.user?.phone || "";
    phoneAuthorized.value = Boolean(appStore.user?.phoneAuthorized);
    refreshSnapshot();
    uni.showToast({ title: "已保存", icon: "success" });
  } catch {
    uni.showToast({ title: "保存失败，请重试", icon: "none" });
  }
};

const uploadAvatarBytes = async (data: ArrayBuffer | Blob, fileName: string, contentType = "image/jpeg") => {
  const signature = await cultureApi.getAvatarUploadSignature(fileName);
  if (typeof Blob !== "undefined" && data instanceof Blob && typeof fetch === "function") {
    const response = await fetch(signature.presignedUrl, { method: "PUT", headers: { "Content-Type": contentType }, body: data });
    if (!response.ok) throw new Error(`头像上传失败（${response.status}）`);
  } else {
    await new Promise<void>((resolve, reject) => uni.request({ url: signature.presignedUrl, method: "PUT", data, header: { "Content-Type": contentType }, success: (res) => res.statusCode >= 200 && res.statusCode < 300 ? resolve() : reject(new Error(`头像上传失败（${res.statusCode}）`)), fail: reject }));
  }
  // WeChat mini-program runtime does not consistently expose the browser URL
  // constructor. Strip the temporary signature query without relying on it.
  const url = signature.presignedUrl.split(/[?#]/, 1)[0];
  await cultureApi.finishAvatarUpload(url);
  return url;
};

const applyAvatar = async (data: ArrayBuffer | Blob, fileName: string, contentType?: string) => {
  if (uploadingAvatar.value) return;
  uploadingAvatar.value = true;
  try {
    avatar.value = await uploadAvatarBytes(data, fileName, contentType);
    uni.showToast({ title: "头像已上传，请保存资料", icon: "success" });
  } catch (error) {
    uni.showToast({ title: error instanceof Error ? error.message : "头像上传失败，请重试", icon: "none" });
  } finally {
    uploadingAvatar.value = false;
  }
};

const uploadMiniProgramAvatar = async (path: string) => {
  uploadingAvatar.value = true;
  try {
    await new Promise<void>((resolve, reject) => {
      uni.uploadFile({
        url: `${import.meta.env.VITE_API_BASE_URL || "https://www.hanjiakeji.cn/api/v1"}/user/avatar`,
        filePath: path,
        name: "file",
        header: {
          "X-Client": "miniapp",
          "X-Client-Version": "1.0.4",
          ...(uni.getStorageSync("token") ? { Authorization: `Bearer ${uni.getStorageSync("token")}` } : {}),
        },
        success: async (res) => {
          try {
            const body = JSON.parse(String(res.data || "")) as { code?: number; msg?: string; data?: { url?: string } };
            if (res.statusCode < 200 || res.statusCode >= 300 || body.code !== 0 || !body.data?.url) throw new Error(body.msg || `avatar upload failed (${res.statusCode})`);
            avatar.value = body.data.url;
            await appStore.updateProfile({ nickname: nickname.value.trim(), avatar: avatar.value });
            avatar.value = appStore.user?.avatar || avatar.value;
            resolve();
          } catch (error) {
            reject(error);
          }
        },
        fail: reject,
      });
    });
    refreshSnapshot();
    uni.showToast({ title: "微信头像已更新", icon: "success" });
  } catch (error) {
    uni.showToast({ title: error instanceof Error ? error.message : "头像上传失败，请重试", icon: "none" });
  } finally {
    uploadingAvatar.value = false;
  }
};

const handleChooseAvatar = async (event: { detail?: { avatarUrl?: string } }) => {
  const path = event.detail?.avatarUrl;
  if (!path) return;
  if (isMiniProgram.value) {
    await uploadMiniProgramAvatar(path);
    return;
  }
  const runtime = globalThis as unknown as { wx?: { getFileSystemManager?: () => { readFile: (options: Record<string, unknown>) => void } }; getFileSystemManager?: () => { readFile: (options: Record<string, unknown>) => void } };
  const fs = runtime.wx?.getFileSystemManager?.() || runtime.getFileSystemManager?.();
  if (!fs) return uni.showToast({ title: "当前环境不支持头像选择", icon: "none" });
  fs.readFile({ filePath: path, success: (res: { data: ArrayBuffer }) => void applyAvatar(res.data, `avatar-${Date.now()}.jpg`, "image/jpeg"), fail: () => uni.showToast({ title: "读取头像失败，请重试", icon: "none" }) });
};

const handleH5Avatar = (event: Event) => {
  const file = (event.target as HTMLInputElement).files?.[0];
  if (file) void applyAvatar(file, file.name, file.type || "image/jpeg");
};

const handlePhoneAuth = () => {
  if (!isMiniProgram.value) uni.showToast({ title: "手机号授权请在微信小程序中操作", icon: "none" });
};

const handlePhoneNumber = async (event: { detail?: { code?: string; errMsg?: string; errno?: number } }) => {
  if (authorizingPhone.value) return;
  const code = String(event.detail?.code || "").trim();
  if (!code) {
    const errno = Number(event.detail?.errno || 0);
    const title = event.detail?.errMsg?.includes("deny")
      ? "你已取消手机号授权"
      : errno === 1400001
        ? "手机号授权额度不足，请联系管理员充值"
        : `微信未返回手机号授权凭证${errno ? `（${errno}）` : ""}`;
    uni.showToast({ title, icon: "none", duration: 3500 });
    return;
  }
  authorizingPhone.value = true;
  try {
    await appStore.bindPhone(code);
    phone.value = appStore.user?.phone || "";
    phoneAuthorized.value = Boolean(appStore.user?.phoneAuthorized);
    refreshSnapshot();
    uni.showToast({ title: "手机号已授权", icon: "success" });
  } catch (error) {
    uni.showToast({ title: error instanceof Error ? error.message : "手机号授权失败，请重试", icon: "none", duration: 3500 });
  } finally {
    authorizingPhone.value = false;
  }
};

const logout = () => {
  confirmDiscardIfNeeded(() => {
    appStore.logout();
    uni.showToast({ title: "已退出登录", icon: "none" });
    openPage("/pages/mine/index");
  });
};
onShareAppMessage(() => ({ title: APP_SHARE_TITLE, path: "/pages/home/index", imageUrl: SHARE_COVER_IMAGE }));
onShareTimeline(() => ({ title: APP_SHARE_TITLE, query: "", imageUrl: SHARE_COVER_IMAGE }));
</script>

<template>
  <HeritageShell title="编辑资料" show-back no-tab-bar compact background-variant="plain" @back="handleBack">
    <view class="avatar-card heritage-card">
      <view class="avatar-wrap">
        <HeritageAvatar :src="avatar" :name="nickname || appStore.user?.nickname || '用户'" size="large" />
        <button v-if="isMiniProgram" class="camera" open-type="chooseAvatar" :disabled="uploadingAvatar" @chooseavatar="handleChooseAvatar">头像</button>
        <label v-else class="camera" :class="uploadingAvatar && 'is-uploading'">头像<input type="file" accept="image/jpeg,image/png,image/webp" @change="handleH5Avatar" /></label>
      </view>
      <text class="change-avatar">{{ uploadingAvatar ? '头像上传中…' : '更换头像' }}</text>
    </view>

    <view class="form-card heritage-card">
      <view class="form-row">
        <HeritageIcon name="profile" :size="40" />
        <text class="row-label">昵称</text>
        <input v-model="nickname" class="nickname-input" />
        <view v-if="nickname" class="clear" role="button" aria-label="清空昵称" hover-class="is-pressed" :hover-stay-time="60" @tap="nickname = ''"><HeritageIcon name="close" :size="30" /></view>
      </view>
      <button class="form-row phone-row" :open-type="isMiniProgram ? 'getPhoneNumber' : undefined" :disabled="authorizingPhone" @tap="handlePhoneAuth" @getphonenumber="handlePhoneNumber">
        <HeritageIcon name="phone" :size="40" />
        <text class="row-label">手机号</text>
        <text class="row-value">{{ phoneAuthorized ? phone : '未授权' }}</text>
        <text :class="['heritage-tag', phoneAuthorized && 'auth-tag']">{{ phoneTagText }}</text>
        <text v-if="isMiniProgram" class="arrow">›</text>
      </button>
      <view class="form-row">
        <HeritageIcon name="shield" :size="40" />
        <text class="row-label">账号状态</text>
        <text class="row-value">正常</text>
      </view>
      <view class="form-row">
        <HeritageIcon name="key" :size="40" />
        <text class="row-label">登录方式</text>
        <text class="row-value">{{ appStore.isLoggedIn ? '微信账号' : '未登录' }}</text>
      </view>
    </view>

    <view class="actions">
      <HeritageButton block @click="save">保存资料</HeritageButton>
      <HeritageButton variant="danger" block @click="confirmLogout">退出登录</HeritageButton>
    </view>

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
  width: 76rpx;
  height: 76rpx;
  padding: 0;
  border-radius: 50%;
  background: $heritage-cream;
  color: $heritage-red;
  font-size: 24rpx;
  font-weight: 800;
  line-height: 76rpx;
}

.camera input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; }
.camera.is-uploading { opacity: .55; }
.phone-row { width: 100%; padding: 0; border-radius: 0; background: transparent; text-align: left; }

.change-avatar {
  display: block;
  margin-top: 26rpx;
  color: $heritage-ink;
  font-family: $heritage-font-display;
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

.row-label {
  width: 150rpx;
  color: $heritage-ink;
  font-family: $heritage-font-display;
  font-size: 30rpx;
  font-weight: 800;
}

.nickname-input {
  flex: 1;
  height: 64rpx;
  padding: 0 18rpx;
  border: 1rpx solid rgba(95, 54, 38, 0.22);
  border-radius: 8rpx;
  color: $heritage-text;
  font-family: $heritage-font-ui;
  font-size: 28rpx;
}

.clear {
  flex: 0 0 auto;
  width: 72rpx;
  height: 72rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: background-color 120ms ease;
}

.clear.is-pressed {
  background-color: rgba(189, 51, 37, 0.08);
}

.row-value {
  flex: 1;
  color: #4c433c;
  font-family: $heritage-font-ui;
  font-size: 28rpx;
}

.auth-tag {
  border-color: rgba(189, 51, 37, 0.22);
  background: rgba(189, 51, 37, 0.1);
  color: $heritage-red;
}

.arrow {
  color: $heritage-text-muted;
  font-size: 42rpx;
}

.actions {
  display: grid;
  gap: $heritage-space-1;
  margin-top: $heritage-space-3;
}

.tip-card {
  margin-top: 30rpx;
  padding: 34rpx;
  color: $heritage-ink;
  font-size: 27rpx;
  font-weight: 800;
}

.unsaved-tip {
  margin-top: 24rpx;
  padding: 20rpx 24rpx;
  border-color: rgba(189, 51, 37, 0.26);
  background: rgba(189, 51, 37, 0.08);
  color: $heritage-red;
  font-size: 25rpx;
  font-weight: 800;
}
</style>
