<script setup lang="ts">
import { onShareAppMessage, onShareTimeline } from "@dcloudio/uni-app";
import { APP_SHARE_TITLE, SHARE_COVER_IMAGE } from "@/utils/share";
import { computed, ref } from "vue";
import { onLoad } from "@dcloudio/uni-app";
import HeritageShell from "@/components/ui/HeritageShell.vue";
import { useAppStore } from "@/stores/app";
import { openPage } from "@/utils/navigation";

const appStore = useAppStore();
const agreed = ref(false);
const fromLaunch = ref(false);
const activeDocument = ref<"service" | "privacy" | "">("");
const agreementVersion = computed(() => (appStore.agreement?.version || "1.0.0").replace(/^v/i, ""));
const agreementDate = computed(() => appStore.agreement?.effectiveAt?.slice(0, 10) || "以当前生效日期为准");

const documents = computed(() => ({
  service: { title: "用户服务协议", content: appStore.agreement?.content || "暂未加载用户服务协议。" },
  privacy: { title: "隐私政策", content: appStore.agreement?.privacyPolicy?.content || "暂未加载隐私政策。" },
}));

const accept = () => {
  if (!agreed.value) {
    uni.showToast({ title: "请先勾选同意协议", icon: "none" });
    return;
  }
  appStore.acceptAgreement();
  openPage("/pages/home/index");
};

const reject = () => {
  appStore.rejectAgreement();
};

onLoad((query) => {
  fromLaunch.value = query?.from === "launch";
});
onShareAppMessage(() => ({ title: APP_SHARE_TITLE, path: "/pages/home/index", imageUrl: SHARE_COVER_IMAGE }));
onShareTimeline(() => ({ title: APP_SHARE_TITLE, query: "", imageUrl: SHARE_COVER_IMAGE }));
</script>

<template>
  <HeritageShell title="用户协议与隐私保护" active-tab="mine" show-back compact>
    <view class="modal-card">
      <text class="seal">契约</text>
      <text class="title">用户协议与隐私保护</text>
      <text class="version">版本 {{ agreementVersion }} · {{ agreementDate }}</text>
      <text class="intro">以下内容为当前生效版本，用户服务协议与隐私政策分别展示，避免重复阅读。</text>

      <view class="document-actions">
        <button class="document-link" @tap.stop="activeDocument = 'service'">查看用户服务协议</button>
        <button class="document-link" @tap.stop="activeDocument = 'privacy'">查看隐私政策</button>
      </view>

      <view v-if="activeDocument" class="document-card">
        <text class="document-card__title">{{ documents[activeDocument].title }}</text>
        <rich-text class="document-card__content" :nodes="documents[activeDocument].content" />
        <text class="document-card__close" @tap="activeDocument = ''">收起</text>
      </view>

      <view class="check-row" @tap="agreed = !agreed">
        <text :class="['radio', agreed && 'is-on']">{{ agreed ? '●' : '○' }}</text>
        <text>我已阅读并同意</text>
        <text class="link">《用户协议》</text>
        <text class="link">《隐私政策》</text>
      </view>
      <view class="actions">
        <button class="heritage-secondary-button" @tap="reject">拒绝</button>
        <button :class="[agreed ? 'heritage-primary-button' : 'heritage-ghost-button']" @tap="accept">同意并进入</button>
      </view>
    </view>
  </HeritageShell>
</template>

<style scoped lang="scss">
.modal-card {
  margin-top: -70rpx;
  padding: 42rpx 30rpx 30rpx;
  border-radius: 10rpx;
  background: rgba(255, 250, 242, 0.96);
  box-shadow: 0 16rpx 34rpx rgba(55, 32, 21, 0.18);
}

.seal,
.title,
.version,
.intro,
.section-title,
.section-content {
  display: block;
}

.seal {
  width: 58rpx;
  margin: 0 auto 18rpx;
  color: #bd3325;
  text-align: center;
  font-size: 24rpx;
  font-weight: 800;
}

.title {
  color: #5d160c;
  text-align: center;
  font-family: "FengYaSong", "STKaiti", "KaiTi", "Songti SC", serif;
  font-size: 50rpx;
  font-weight: 800;
  line-height: 1.2;
}

.version {
  width: 204rpx;
  margin: 16rpx auto 0;
  border: 1rpx solid rgba(95, 54, 38, 0.18);
  border-radius: 999rpx;
  color: #7c695f;
  text-align: center;
  font-size: 22rpx;
}

.intro {
  margin-top: 30rpx;
  color: #5b5048;
  font-family: "PingFang SC", "Microsoft YaHei", "Helvetica Neue", Arial, system-ui, sans-serif;
  font-size: 25rpx;
  line-height: 1.65;
}

.section-list {
  margin-top: 24rpx;
  padding: 22rpx 20rpx;
  border: 1rpx solid rgba(95, 54, 38, 0.18);
  border-radius: 8rpx;
}

.section-item {
  display: flex;
  gap: 24rpx;
  padding: 18rpx 0;
}

.section-icon {
  width: 82rpx;
  height: 82rpx;
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1rpx solid rgba(185, 134, 63, 0.28);
  border-radius: 50%;
  color: #b9863f;
  font-size: 28rpx;
  font-weight: 800;
}

.section-title {
  color: #5d160c;
  font-family: "FengYaSong", "STKaiti", "KaiTi", "Songti SC", serif;
  font-size: 28rpx;
  font-weight: 800;
}

.section-content {
  margin-top: 6rpx;
  color: #4e4038;
  font-family: "PingFang SC", "Microsoft YaHei", "Helvetica Neue", Arial, system-ui, sans-serif;
  font-size: 24rpx;
  line-height: 1.5;
}

.check-row {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 8rpx;
  margin-top: 26rpx;
  color: #4e4038;
  font-size: 25rpx;
}

.document-actions {
  display: flex;
  gap: 16rpx;
  margin-top: 24rpx;
}

.document-link {
  flex: 1;
  padding: 14rpx 10rpx;
  border: 1rpx solid rgba(189, 51, 37, 0.26);
  border-radius: 8rpx;
  color: #bd3325;
  background: rgba(255, 247, 235, 0.62);
  font-size: 24rpx;
  font-weight: 800;
}

.document-card {
  margin-top: 18rpx;
  padding: 22rpx;
  border: 1rpx solid rgba(189, 51, 37, 0.24);
  border-radius: 8rpx;
  background: rgba(255, 247, 235, 0.82);
}

.document-card__title,
.document-card__content,
.document-card__close {
  display: block;
}

.document-card__title {
  color: #5d160c;
  font-size: 29rpx;
  font-weight: 800;
}

.document-card__content {
  margin-top: 12rpx;
  color: #4e4038;
  font-size: 24rpx;
  line-height: 1.65;
}

.document-card__close {
  margin-top: 16rpx;
  color: #bd3325;
  font-size: 24rpx;
  font-weight: 800;
}

.radio {
  color: #8a8178;
  font-size: 36rpx;
}

.radio.is-on {
  color: #bd3325;
}

.link {
  color: #bd3325;
  font-weight: 800;
}

.actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20rpx;
  margin-top: 24rpx;
}
</style>
