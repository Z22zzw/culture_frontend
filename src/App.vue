<script setup lang="ts">
import { onLaunch, onShow, onHide } from "@dcloudio/uni-app";
import { useAppStore } from "@/stores/app";
import { loadDisplayFont } from "@/utils/fonts";

const appStore = useAppStore();

const redirectAgreementIfNeeded = () => {
  if (!appStore.agreementVisible) return;
  const pages = getCurrentPages();
  const currentRoute = pages[pages.length - 1]?.route || "";
  if (currentRoute === "pages/privacy/index") return;
  uni.redirectTo({ url: "/pages/privacy/index?from=launch" });
};

onLaunch(async () => {
  // #ifndef MP-WEIXIN
  loadDisplayFont();
  // #endif
  await appStore.bootstrap();
  setTimeout(redirectAgreementIfNeeded, 0);
});
onShow(() => {
  redirectAgreementIfNeeded();
});
onHide(() => {
});
</script>
<style lang="scss">
@import "@/styles/global.scss";
</style>
