<script setup lang="ts">
import { onShareAppMessage, onShareTimeline } from "@dcloudio/uni-app";
import { APP_SHARE_TITLE, SHARE_COVER_IMAGE } from "@/utils/share";
import { computed, ref } from "vue";
import { onLoad } from "@dcloudio/uni-app";
import HeritageButton from "@/components/ui/HeritageButton.vue";
import HeritageIcon from "@/components/ui/HeritageIcon.vue";
import HeritageShell from "@/components/ui/HeritageShell.vue";
import { useAppStore } from "@/stores/app";
import { openPage } from "@/utils/navigation";

const appStore = useAppStore();
const agreed = ref(false);
const fromLaunch = ref(false);
const from = ref("");
const activeDocument = ref<"service" | "privacy" | "">("");
const agreementVersion = computed(() => (appStore.agreement?.privacyPolicy?.version || appStore.agreement?.version || "未加载").replace(/^v/i, ""));
const agreementDate = computed(() => {
  const createdAt = appStore.agreement?.privacyPolicy?.createdAt;
  if (createdAt) return new Date(createdAt).toISOString().slice(0, 10);
  return appStore.agreement?.effectiveAt?.slice(0, 10) || "未加载";
});

const sections = [
  { title: "服务说明", icon: "契", content: "本小程序为您提供文保建筑的数字展示、资料查询、场景体验、社区交流及周边产品服务等功能。" },
  { title: "隐私保护", icon: "盾", content: "我们不要求身份证号、手机号、精确住址或生物识别信息，并会对明显敏感信息前置拦截。" },
  { title: "内容安全", icon: "审", content: "用户发布内容需遵守法律法规，并进入内容安全审核流程。" },
  { title: "数字资源使用", icon: "合", content: "BIM/CAD 等资源当前支持在线预览，暂不开放下载或转售。" },
];

type AgreementParagraph = { heading: boolean; text: string };

const stripTags = (value: string) => value
  .replace(/<[^>]+>/g, "")
  .replace(/&nbsp;/g, " ")
  .replace(/&amp;/g, "&")
  .replace(/&lt;/g, "<")
  .replace(/&gt;/g, ">")
  .trim();

// 后台协议内容是 HTML（h1/h2/p 等标签）。小程序 text 会把标签原样显示，
// 这里解析成「标题/段落」结构后用受控样式渲染，不依赖 rich-text 的端内差异。
const parseAgreementHtml = (html: string, title: string): AgreementParagraph[] => {
  const paragraphs: AgreementParagraph[] = [];
  const re = /<(h[1-6])[^>]*>([\s\S]*?)<\/\1>|<p[^>]*>([\s\S]*?)<\/p>/gi;
  let match: RegExpExecArray | null;
  while ((match = re.exec(html)) !== null) {
    const heading = Boolean(match[1]);
    const text = stripTags(match[2] || match[3] || "");
    if (!text) continue;
    if (heading && text === title && !paragraphs.length) continue;
    paragraphs.push({ heading, text });
  }
  if (!paragraphs.length) {
    for (const line of html.split(/<br\s*\/?>|\n/i)) {
      const text = stripTags(line);
      if (text) paragraphs.push({ heading: false, text });
    }
  }
  return paragraphs;
};

const documents = computed(() => ({
  service: { title: "用户服务协议", paragraphs: parseAgreementHtml(appStore.agreement?.content || "", "用户服务协议") },
  privacy: { title: "隐私政策", paragraphs: parseAgreementHtml(appStore.agreement?.privacyPolicy?.content || "", "隐私政策") },
}));

const accept = () => {
  if (!agreed.value) {
    uni.showToast({ title: "请先勾选同意协议", icon: "none" });
    return;
  }
  appStore.acceptAgreement();
  openPage(from.value === "login" ? "/pages/mine/index" : "/pages/home/index");
};

const reject = () => {
  appStore.rejectAgreement();
};

onLoad((query) => {
  fromLaunch.value = query?.from === "launch";
  from.value = String(query?.from || "");
});
onShareAppMessage(() => ({ title: APP_SHARE_TITLE, path: "/pages/home/index", imageUrl: SHARE_COVER_IMAGE }));
onShareTimeline(() => ({ title: APP_SHARE_TITLE, query: "", imageUrl: SHARE_COVER_IMAGE }));
</script>

<template>
  <HeritageShell title="用户协议与隐私保护" active-tab="mine" show-back compact>
    <view class="modal-card">
      <text class="seal">契</text>
      <text class="title">用户协议与隐私保护</text>
      <text class="version">版本 {{ agreementVersion }} · {{ agreementDate }}</text>
      <text class="intro">感谢您信任并使用文保建筑小程序。我们将通过《用户协议》《隐私政策》帮助您了解服务及个人信息处理方式。</text>

      <view class="section-list">
        <view v-for="item in sections" :key="item.title" class="section-item">
          <view class="section-icon">{{ item.icon }}</view>
          <view>
            <text class="section-title">{{ item.title }}</text>
            <text class="section-content">{{ item.content }}</text>
          </view>
        </view>
      </view>

      <view class="document-actions">
        <HeritageButton variant="secondary" size="md" class="document-link" @click="activeDocument = 'service'">用户服务协议</HeritageButton>
        <HeritageButton variant="secondary" size="md" class="document-link" @click="activeDocument = 'privacy'">隐私政策</HeritageButton>
      </view>

      <view v-if="activeDocument" class="document-card">
        <text class="document-card__title">{{ documents[activeDocument].title }}</text>
        <template v-if="documents[activeDocument].paragraphs.length">
          <view v-for="(para, index) in documents[activeDocument].paragraphs" :key="index" class="document-paragraph">
            <text v-if="para.heading" class="document-heading">{{ para.text }}</text>
            <text v-else class="document-card__content">{{ para.text }}</text>
          </view>
        </template>
        <text v-else class="document-card__content">暂未加载文档内容，请稍后重试。</text>
        <view class="document-card__close" role="button" hover-class="is-pressed" :hover-stay-time="60" @tap="activeDocument = ''">收起</view>
      </view>

      <view class="check-row">
        <view class="check-row__toggle" role="checkbox" :aria-checked="agreed" hover-class="is-pressed" :hover-stay-time="60" @tap="agreed = !agreed">
          <view :class="['radio', agreed && 'is-on']"><HeritageIcon v-if="agreed" name="check" :size="24" /></view>
          <text>我已阅读并同意</text>
        </view>
        <text class="link" @tap.stop="activeDocument = 'service'">《用户协议》</text>
        <text class="link" @tap.stop="activeDocument = 'privacy'">《隐私政策》</text>
      </view>
      <view class="actions">
        <HeritageButton variant="secondary" @click="reject">拒绝</HeritageButton>
        <HeritageButton :class="!agreed && 'is-waiting'" @click="accept">同意并进入</HeritageButton>
      </view>
    </view>
  </HeritageShell>
</template>

<style scoped lang="scss">
.modal-card {
  margin-top: -16rpx;
  padding: 38rpx 30rpx 32rpx;
  border: 1rpx solid $heritage-gold-border;
  border-radius: $heritage-radius-card;
  background: rgba($heritage-surface, 0.96);
  box-shadow: $heritage-shadow-raised;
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
  width: 68rpx;
  height: 68rpx;
  margin: 0 auto 18rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 18rpx;
  background: linear-gradient(180deg, $heritage-red-light 0%, $heritage-red-dark 100%);
  color: $heritage-cream;
  box-shadow: $heritage-shadow-primary;
  font-family: $heritage-font-display;
  font-size: 32rpx;
  font-weight: 800;
}

.title {
  color: $heritage-ink;
  text-align: center;
  font-family: $heritage-font-display;
  font-size: 40rpx;
  font-weight: 800;
  line-height: 1.2;
}

.version {
  display: table;
  margin: 14rpx auto 0;
  padding: 4rpx 22rpx;
  border: 1rpx solid $heritage-gold-border;
  border-radius: $heritage-radius-pill;
  background: $heritage-gold-soft;
  color: $heritage-brown;
  text-align: center;
  font-size: 24rpx;
}

.intro {
  margin-top: 30rpx;
  color: $heritage-text-body;
  font-family: $heritage-font-ui;
  font-size: 24rpx;
  line-height: 1.65;
}

.section-list {
  margin-top: 24rpx;
  padding: 22rpx 20rpx;
  border: 1rpx solid rgba($heritage-line-base, 0.18);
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
  border: 1rpx solid $heritage-gold-border;
  border-radius: 50%;
  background: $heritage-gold-soft;
  color: $heritage-brown;
  font-family: $heritage-font-display;
  font-size: 30rpx;
  font-weight: 800;
}

.section-title {
  color: $heritage-ink;
  font-family: $heritage-font-display;
  font-size: 28rpx;
  font-weight: 800;
}

.section-content {
  margin-top: 6rpx;
  color: $heritage-text-body;
  font-family: $heritage-font-ui;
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
  color: $heritage-text;
  font-size: 26rpx;
}

.document-actions {
  display: flex;
  gap: 16rpx;
  margin-top: 24rpx;
}

.document-link {
  flex: 1;
}

.document-card {
  margin-top: 18rpx;
  padding: 22rpx;
  border: 1rpx solid rgba($heritage-red, 0.24);
  border-radius: 8rpx;
  background: rgba(255, 247, 235, 0.82);
}

.document-card__title,
.document-card__content,
.document-card__close {
  display: block;
}

.document-card__title {
  color: $heritage-ink;
  font-size: 28rpx;
  font-weight: 800;
}

.document-paragraph {
  display: block;
  margin-top: 4rpx;
}

.document-heading {
  display: block;
  margin-top: 14rpx;
  color: $heritage-ink;
  font-size: 26rpx;
  font-weight: 800;
}

.document-card__content {
  display: block;
  margin-top: 10rpx;
  color: $heritage-text-body;
  font-size: 24rpx;
  line-height: 1.65;
}

.document-card__close {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 72rpx;
  margin-top: $heritage-space-1;
  color: $heritage-red;
  font-size: 26rpx;
  font-weight: 800;
}

.document-card__close.is-pressed {
  opacity: 0.6;
}

.check-row__toggle {
  display: flex;
  align-items: center;
  gap: 12rpx;
  min-height: $heritage-tap-min;
  padding-right: 8rpx;
  border-radius: $heritage-radius-control;
  -webkit-tap-highlight-color: transparent;
}

.check-row__toggle.is-pressed {
  background-color: rgba($heritage-red, 0.07);
}

.radio {
  width: 40rpx;
  height: 40rpx;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2rpx solid $heritage-text-muted;
  border-radius: 50%;
}

.radio.is-on {
  border-color: $heritage-red;
  background: $heritage-red;
}

.radio__tick {
  color: $heritage-cream;
  font-size: 26rpx;
  font-weight: 800;
  line-height: 1;
}

.link {
  padding: 20rpx 0;
  color: $heritage-red;
  font-weight: 800;
}

.is-waiting {
  opacity: 0.6;
}

.actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: $heritage-space-2;
  margin-top: $heritage-space-2;
}
</style>
