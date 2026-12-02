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
const from = ref("");
const consentRequired = computed(() => from.value === "launch" || from.value === "login" || appStore.agreementVisible);
const activeDocument = ref<"service" | "privacy" | "">("");
const agreementVersion = computed(() => (appStore.agreement?.privacyPolicy?.version || appStore.agreement?.version || "未加载").replace(/^v/i, ""));
const agreementDate = computed(() => {
  const createdAt = appStore.agreement?.privacyPolicy?.createdAt;
  if (createdAt) return new Date(createdAt).toISOString().slice(0, 10);
  return appStore.agreement?.effectiveAt?.slice(0, 10) || "未加载";
});

const sections = [
  { title: "服务说明", icon: "doc", content: "本小程序为您提供文保建筑的数字展示、资料查询、场景体验、社区交流及周边产品服务等功能。" },
  { title: "隐私保护", icon: "shield", content: "我们不要求身份证号、手机号、精确住址或生物识别信息，并会对明显敏感信息前置拦截。" },
  { title: "内容安全", icon: "message", content: "用户发布内容需遵守法律法规，并进入内容安全审核流程。" },
  { title: "数字资源使用", icon: "key", content: "BIM/CAD 等资源当前支持在线预览，暂不开放下载或转售。" },
] as const;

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
  if (!agreed.value || !appStore.agreement) return;
  appStore.acceptAgreement();
  openPage(from.value === "login" ? "/pages/mine/index" : "/pages/home/index");
};

const changeConsent = (event: { detail: { value: string[] } }) => {
  agreed.value = event.detail.value.includes("accepted");
};

onLoad((query) => {
  from.value = String(query?.from || "");
});
onShareAppMessage(() => ({ title: APP_SHARE_TITLE, path: "/pages/home/index", imageUrl: SHARE_COVER_IMAGE }));
onShareTimeline(() => ({ title: APP_SHARE_TITLE, query: "", imageUrl: SHARE_COVER_IMAGE }));
</script>

<template>
  <HeritageShell
    title="用户协议与隐私保护"
    active-tab="mine"
    :show-back="!consentRequired"
    :no-tab-bar="consentRequired"
    compact
  >
    <view class="agreement-card">
      <text v-if="appStore.agreement" class="version">版本 {{ agreementVersion }} · {{ agreementDate }}</text>
      <text class="intro">请阅读用户协议和隐私政策，了解服务规则及个人信息处理方式。</text>

      <view v-if="activeDocument" class="document-card">
        <view class="document-card__header">
          <text class="document-card__title">{{ documents[activeDocument].title }}</text>
          <HeritageButton variant="text" size="md" @click="activeDocument = ''">收起</HeritageButton>
        </view>
        <scroll-view :key="activeDocument" scroll-y class="document-card__body">
          <template v-if="documents[activeDocument].paragraphs.length">
            <view v-for="(para, index) in documents[activeDocument].paragraphs" :key="index" class="document-paragraph">
              <text :class="para.heading ? 'document-heading' : 'document-content'">{{ para.text }}</text>
            </view>
          </template>
          <text v-else class="document-content">暂未加载文档内容，请稍后重试。</text>
        </scroll-view>
      </view>
      <view v-else class="section-list">
        <view v-for="item in sections" :key="item.title" class="section-item">
          <view class="section-icon"><HeritageIcon :name="item.icon" :size="34" /></view>
          <view>
            <text class="section-title">{{ item.title }}</text>
            <text class="section-content">{{ item.content }}</text>
          </view>
        </view>
      </view>

      <view class="check-row">
        <checkbox-group v-if="consentRequired" @change="changeConsent">
          <label
            class="check-row__label"
            role="checkbox"
            tabindex="0"
            :aria-checked="agreed"
            @keydown.space.prevent="agreed = !agreed"
          >
            <checkbox value="accepted" :checked="agreed" color="#a34e2f" />
            <text>我已阅读并同意</text>
          </label>
        </checkbox-group>
        <HeritageButton variant="text" class="document-link" @click="activeDocument = 'service'">《用户协议》</HeritageButton>
        <HeritageButton variant="text" class="document-link" @click="activeDocument = 'privacy'">《隐私政策》</HeritageButton>
      </view>
      <view v-if="consentRequired" class="actions">
        <HeritageButton variant="secondary" block @click="appStore.rejectAgreement()">拒绝</HeritageButton>
        <HeritageButton block :disabled="!agreed || !appStore.agreement" @click="accept">同意并进入</HeritageButton>
      </view>
    </view>
  </HeritageShell>
</template>

<style scoped lang="scss">
.agreement-card {
  padding: 24rpx;
  border: 1rpx solid $heritage-border;
  border-radius: $heritage-radius-card;
  background: $heritage-surface;
  box-shadow: $heritage-shadow-rest;
}

.version,
.intro,
.section-title,
.section-content,
.document-heading,
.document-content {
  display: block;
}

.version {
  color: $heritage-text-muted;
  font-size: 24rpx;
}

.intro {
  margin-top: 12rpx;
  color: $heritage-text;
  font-size: 28rpx;
  line-height: 1.5;
}

.section-list,
.document-card {
  margin-top: $heritage-space-1;
  border-top: 1rpx solid $heritage-border;
  border-bottom: 1rpx solid $heritage-border;
}

.section-item {
  display: flex;
  align-items: flex-start;
  gap: 16rpx;
  padding: 12rpx 0;
}

.section-item + .section-item {
  border-top: 1rpx solid $heritage-border;
}

.section-icon {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 52rpx;
  height: 52rpx;
  border-radius: $heritage-radius-control;
  background: $heritage-paper;
}

.section-title {
  color: $heritage-ink;
  font-family: $heritage-font-ui;
  font-size: 26rpx;
  font-weight: 600;
  line-height: 1.35;
}

.section-content {
  margin-top: 4rpx;
  color: $heritage-text-muted;
  font-size: 24rpx;
  line-height: 1.5;
}

.document-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.document-card__title,
.document-heading {
  color: $heritage-ink;
  font-size: 28rpx;
  font-weight: 600;
}

.document-card__body {
  height: 304rpx;
}

.document-paragraph {
  margin-bottom: 14rpx;
}

.document-content {
  padding-right: 8rpx;
  color: $heritage-text;
  font-size: 26rpx;
  line-height: 1.6;
}

.check-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  column-gap: 6rpx;
  margin-top: 8rpx;
  color: $heritage-text;
  font-size: 26rpx;
}

.check-row__label {
  display: flex;
  align-items: center;
  min-height: $heritage-tap-min;
  white-space: nowrap;
}

/* #ifdef H5 */
.check-row__label:focus-visible {
  outline: 2px solid $heritage-action;
  outline-offset: 2px;
}
/* #endif */

.check-row .document-link {
  padding: 0;
  font-size: 26rpx;
  text-decoration: underline;
  text-underline-offset: 3rpx;
}

.actions {
  display: grid;
  grid-template-columns: 1fr 1.28fr;
  gap: $heritage-space-1;
}
</style>
