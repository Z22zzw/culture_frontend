<script setup lang="ts">
import { computed, nextTick, ref } from "vue";
import { onBackPress, onUnload } from "@dcloudio/uni-app";
import HeritageShell from "@/components/ui/HeritageShell.vue";
import { cultureApi } from "@/api/culture";
import { useAppStore } from "@/stores/app";
import { aiAssets } from "@/utils/aiAssets";
import { openPage } from "@/utils/navigation";

type AIStatus = "pass" | "block" | "manual_review" | "failed";
type Message = { role: "user" | "assistant"; content: string; status?: AIStatus; generatedLabel?: string; traceId?: string; markedText?: { fileName: string; mediaType: string; content: string } };
const appStore = useAppStore();
const messages = ref<Message[]>([]);
const input = ref("");
const sending = ref(false);
const scrollInto = ref("");
const suggestions = computed(() => messages.value.length ? ["推荐附近建筑", "最近有什么活动？"] : ["推荐附近建筑", "平台有哪些功能？", "最近有什么活动？"]);

const renderAssistant = (value: string) => {
  const escaped = value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\"/g, "&quot;");
  return escaped
    .replace(/^### (.+)$/gm, "<h4>$1</h4>")
    .replace(/^## (.+)$/gm, "<h3>$1</h3>")
    .replace(/^# (.+)$/gm, "<h2>$1</h2>")
    .replace(/^[-*] (.+)$/gm, "• $1")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\n/g, "<br/>");
};

const goHome = () => openPage("/pages/home/index");
const goFeedback = (message: Message) => openPage(`/pages/feedback/index?source=ai&traceId=${encodeURIComponent(message.traceId || "")}`);
const saveAnswer = (message: Message) => {
  if (message.status !== "pass" || !message.markedText?.content) return;
  // #ifdef H5
  const file = message.markedText;
  const url = URL.createObjectURL(new Blob([file.content], { type: file.mediaType }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "ai-answer.md";
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  // #endif
};
const statusMessage = (status?: AIStatus) => {
  if (status === "block") return "内容未通过安全检查，请修改问题后重试";
  if (status === "manual_review") return "当前回答正在人工复核";
  if (status === "failed") return "当前服务暂不可用";
  return "";
};

const scrollToBottom = async () => { await nextTick(); scrollInto.value = `message-${messages.value.length - 1}`; };
const send = async (text = input.value) => {
  const message = text.trim();
  if (!message || sending.value) return;
  if (!appStore.ensureLogin()) return;
  input.value = "";
  messages.value.push({ role: "user", content: message });
  const assistantIndex = messages.value.length;
  messages.value.push({ role: "assistant", content: "", status: undefined });
  sending.value = true;
  await scrollToBottom();
  try {
    const history = messages.value.slice(-7, -1)
      .map(({ role, content }) => ({ role, content: Array.from(content.trim()).slice(0, 2000).join("") }))
      .filter(({ content }) => content.length > 0);
    const result = await cultureApi.chatWithAssistant({ message, messages: history });
    const item = messages.value[assistantIndex];
    if (item) {
      item.status = result.outputStatus || "pass";
      item.generatedLabel = result.generatedLabel || "本回答由AI生成，仅供参考";
      item.traceId = result.traceId;
      item.content = item.status === "pass" ? (result.answer || "当前服务暂不可用") : statusMessage(item.status);
      item.markedText = item.status === "pass" ? result.markedText : undefined;
    }
  } catch (error) {
    const item = messages.value[assistantIndex];
    if (item) { item.status = "failed"; item.content = "当前服务暂不可用"; }
  } finally { sending.value = false; await scrollToBottom(); }
};
onUnload(() => { messages.value = []; input.value = ""; });
onBackPress(() => {
  goHome();
  return true;
});
</script>

<template>
  <HeritageShell title="有点意思助手" active-tab="assistant" show-back compact no-tab-bar background-variant="plain" @back="goHome">
    <view class="assistant-page">
      <scroll-view class="chat-list" scroll-y :scroll-into-view="scrollInto">
        <view v-if="!messages.length && !sending" class="empty-dialog">
          <image class="empty-dialog__welcome" :src="aiAssets.welcome" mode="aspectFit" />
          <view class="empty-dialog__copy">
            <text class="empty-dialog__paragraph">哈喽大家好～我是文保与优秀历史建筑的AI助手「有点意市」！</text>
            <text class="empty-dialog__paragraph">欢迎随时和我交流探讨，有关文保、历史建筑相关的各类问题，都可以尽管提出来，我随时为您解答哦😊。</text>
          </view>
        </view>
        <template v-for="(item, index) in messages" :key="index">
        <view v-if="item.content || item.role === 'user'" :id="`message-${index}`" :class="['message', item.role]">
          <view v-if="item.role === 'assistant'" class="avatar"><image :src="aiAssets.avatar" mode="aspectFill" /></view>
          <view v-if="item.role === 'assistant'" class="assistant-reply">
            <text class="generated-label">{{ item.generatedLabel || '本回答由AI生成，仅供参考' }}</text>
            <rich-text class="bubble rich-bubble" :nodes="renderAssistant(item.content)" />
            <view class="assistant-actions">
              <!-- #ifdef H5 -->
              <button v-if="item.status === 'pass' && item.markedText?.content" class="feedback-link" @tap="saveAnswer(item)">保存回答（含AI标识）</button>
              <!-- #endif -->
              <button class="feedback-link" @tap="goFeedback(item)">反馈/纠错</button>
            </view>
          </view>
          <text v-else class="bubble">{{ item.content }}</text>
        </view>
        </template>
        <view v-if="sending && !messages[messages.length - 1]?.content" id="typing" class="message assistant"><view class="avatar"><image :src="aiAssets.avatar" mode="aspectFill" /></view><text class="bubble typing-bubble"><text>正在生成</text><i></i><i></i><i></i></text></view>
      </scroll-view>
      <scroll-view class="suggestions" scroll-x :show-scrollbar="false"><view class="suggestion-track"><button v-for="item in suggestions" :key="item" class="suggestion" @tap="send(item)">{{ item }}</button></view></scroll-view>
      <view class="composer"><input v-model="input" class="input" maxlength="1000" confirm-type="send" placeholder="问问建筑、活动或平台功能" @confirm="send()" /><button class="send" :disabled="!input.trim() || sending" @tap="send()">发送</button></view>
      <text class="notice">AI生成，仅供参考；离开本页面后，本次对话将自动清空</text>
    </view>
  </HeritageShell>
</template>

<style scoped lang="scss">
.welcome-page {
  position: relative;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  background: #ead9c5;
}

.welcome-page__image {
  width: 100%;
  height: 100%;
  display: block;
}

.welcome-page__back {
  position: absolute;
  top: calc(env(safe-area-inset-top) + 20rpx);
  left: 28rpx;
  z-index: 2;
  height: 72rpx;
  padding: 0 20rpx;
  border: 0;
  border-radius: 999rpx;
  background: rgba(232,217,197,.72);
  color: rgba(79,43,29,.72);
  font-size: 24rpx;
  line-height: 72rpx;
  box-shadow: 0 4rpx 14rpx rgba(79,43,29,.08);
}

.welcome-page__hint {
  position: absolute;
  bottom: calc(env(safe-area-inset-bottom) + 46rpx);
  left: 0;
  right: 0;
  z-index: 2;
  text-align: center;
  color: #fff;
  font-family: "Microsoft YaHei","PingFang SC",sans-serif;
  font-size: 27rpx;
  font-weight: 700;
  letter-spacing: 3rpx;
  text-shadow: 0 2rpx 5rpx rgba(79,43,29,.42);
}

.assistant-page {
  display: flex;
  min-height: calc(100vh - 250rpx);
  flex-direction: column;
  gap: 18rpx;
}

.chat-list {
  flex: 1;
  height: 660rpx;
}

.empty-dialog {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 18rpx;
  color: $heritage-text-muted;
  font-size: 25rpx;
}

.message {
  display: flex;
  align-items: flex-start;
  gap: 14rpx;
  margin: 16rpx 0;
}

.message.user {
  justify-content: flex-end;
}

.avatar {
  display: flex;
  overflow: hidden;
  width: 58rpx;
  height: 58rpx;
  align-items: center;
  justify-content: center;
  border: 1rpx solid rgba(122,65,44,.2);
  border-radius: 50%;
  background: #ead9c5;
}

.avatar image {
  width: 160%;
  height: 160%;
  flex: 0 0 auto;
}

.bubble {
  max-width: 76%;
  padding: 18rpx 20rpx;
  border-radius: 16rpx;
  background: rgba(255,248,239,.94);
  color: $heritage-text;
  font-size: 27rpx;
  line-height: 1.65;
  box-shadow: 0 4rpx 12rpx rgba(79,43,29,.08);
}

.user .bubble {
  background: #8f2e20;
  color: $heritage-cream;
}

.typing-bubble {
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.typing-bubble i {
  width: 9rpx;
  height: 9rpx;
  border-radius: 50%;
  background: #bd8069;
  animation: typing-dot 1.2s infinite ease-in-out;
}

.typing-bubble i:nth-of-type(2) {
  animation-delay: .16s;
}

.typing-bubble i:nth-of-type(3) {
  animation-delay: .32s;
}

@keyframes typing-dot {
  0%,
  60%,
  100% {
    opacity: .3;
    transform: translateY(0);
  }
  30% {
    opacity: 1;
    transform: translateY(-4rpx);
  }
}

.suggestions {
  white-space: nowrap;
}

.suggestion-track {
  display: inline-flex;
  gap: 12rpx;
}

.suggestion {
  min-height: 64rpx;
  display: inline-flex;
  align-items: center;
  box-sizing: border-box;
  padding: 0 $heritage-space-2;
  border: 1rpx solid rgba(143,46,32,.24);
  border-radius: 999rpx;
  background: $heritage-cream;
  color: #7d271d;
  font-size: 26rpx;
}

.composer {
  display: flex;
  gap: 14rpx;
  align-items: center;
}

.input {
  flex: 1;
  height: 80rpx;
  padding: 0 20rpx;
  border: 1rpx solid rgba(122,65,44,.24);
  border-radius: 12rpx;
  background: rgba(255,248,239,.94);
  font-size: 26rpx;
}

.send {
  height: 80rpx;
  padding: 0 $heritage-space-3;
  border-radius: 12rpx;
  background: #8f2e20;
  color: $heritage-cream;
  font-size: 28rpx;
  line-height: 80rpx;
}

.send[disabled] {
  opacity: .45;
}

.notice {
  text-align: center;
  color: $heritage-text-muted;
  font-size: 24rpx;
}

.welcome-page {
  position: relative;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  background: #ead9c5;
}

.welcome-page__image {
  width: 100%;
  height: 100%;
  display: block;
}

.welcome-page__back {
  position: absolute;
  top: calc(env(safe-area-inset-top) + 20rpx);
  left: 28rpx;
  z-index: 2;
  height: 72rpx;
  padding: 0 20rpx;
  border: 0;
  border-radius: 999rpx;
  background: rgba(232,217,197,.72);
  color: rgba(79,43,29,.72);
  font-size: 24rpx;
  line-height: 72rpx;
  box-shadow: 0 4rpx 14rpx rgba(79,43,29,.08);
}

.welcome-page__hint {
  position: absolute;
  bottom: calc(env(safe-area-inset-bottom) + 46rpx);
  left: 0;
  right: 0;
  z-index: 2;
  text-align: center;
  color: #fff;
  font-family: "Microsoft YaHei","PingFang SC",sans-serif;
  font-size: 27rpx;
  font-weight: 700;
  letter-spacing: 3rpx;
  text-shadow: 0 2rpx 5rpx rgba(79,43,29,.42);
}

.assistant-page {
  display: flex;
  min-height: calc(100vh - 250rpx);
  flex-direction: column;
  gap: 18rpx;
}

.chat-list {
  flex: 1;
  height: 660rpx;
}

.empty-dialog {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 18rpx;
  color: $heritage-text-muted;
  font-size: 25rpx;
}

.message {
  display: flex;
  align-items: flex-start;
  gap: 14rpx;
  margin: 16rpx 0;
}

.message.user {
  justify-content: flex-end;
}

.avatar {
  width: 58rpx;
  height: 58rpx;
  border: 1rpx solid rgba(122,65,44,.2);
  border-radius: 50%;
  object-fit: cover;
}

.bubble {
  max-width: 76%;
  padding: 18rpx 20rpx;
  border-radius: 16rpx;
  background: rgba(255,248,239,.94);
  color: $heritage-text;
  font-size: 27rpx;
  line-height: 1.65;
  box-shadow: 0 4rpx 12rpx rgba(79,43,29,.08);
}

.user .bubble {
  background: #8f2e20;
  color: $heritage-cream;
}

.suggestions {
  white-space: nowrap;
}

.suggestion-track {
  display: inline-flex;
  gap: 12rpx;
}

.suggestion {
  min-height: 64rpx;
  display: inline-flex;
  align-items: center;
  box-sizing: border-box;
  padding: 0 $heritage-space-2;
  border: 1rpx solid rgba(143,46,32,.24);
  border-radius: 999rpx;
  background: $heritage-cream;
  color: #7d271d;
  font-size: 26rpx;
}

.composer {
  display: flex;
  gap: 14rpx;
  align-items: center;
}

.input {
  flex: 1;
  height: 80rpx;
  padding: 0 20rpx;
  border: 1rpx solid rgba(122,65,44,.24);
  border-radius: 12rpx;
  background: rgba(255,248,239,.94);
  font-size: 26rpx;
}

.send {
  height: 80rpx;
  padding: 0 $heritage-space-3;
  border-radius: 12rpx;
  background: #8f2e20;
  color: $heritage-cream;
  font-size: 28rpx;
  line-height: 80rpx;
}

.send[disabled] {
  opacity: .45;
}

.notice {
  text-align: center;
  color: $heritage-text-muted;
  font-size: 24rpx;
}

/* Keep the page fixed; only the conversation area should scroll. */
.assistant-page {
  height: calc(100vh - 250rpx);
  min-height: 0;
  overflow: hidden;
}

.chat-list {
  min-height: 0;
  height: auto;
  overflow: hidden;
}

.suggestions,
.composer,
.notice {
  flex: none;
}

.notice {
  margin-top: -2rpx;
  padding: 14rpx 24rpx calc(14rpx + env(safe-area-inset-bottom));
  line-height: 28rpx;
}

.rich-bubble {
  max-width: 92%;
  white-space: normal;
}

.assistant-reply {
  max-width: 92%;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8rpx;
}

.generated-label {
  color: #7d5b4f;
  font-size: 24rpx;
  line-height: 1.4;
}

.assistant-actions {
  width: 100%;
  display: flex;
  justify-content: flex-end;
  gap: 22rpx;
}

.feedback-link {
  min-height: 64rpx;
  display: inline-flex;
  align-items: center;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: #8f2e20;
  font-size: 24rpx;
  line-height: 1.4;
}

.feedback-link::after {
  border: 0;
}

.empty-dialog__welcome {
  width: 48%;
  height: 300rpx;
  flex: none;
}

.empty-dialog__copy {
  width: 88%;
  max-width: 680rpx;
  color: $heritage-text;
  font-family: $heritage-font-ui;
  font-size: 27rpx;
  line-height: 1.65;
  text-align: left;
}

.empty-dialog__paragraph {
  display: block;
  word-break: normal;
  overflow-wrap: break-word;
}

.empty-dialog__paragraph + .empty-dialog__paragraph {
  margin-top: 10rpx;
}
</style>
