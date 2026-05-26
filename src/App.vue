<script setup lang="ts">
import { onLaunch, onShow, onHide } from "@dcloudio/uni-app";
import { useAppStore } from "@/stores/app";

const appStore = useAppStore();

onLaunch(() => {
  appStore.bootstrap();
});
onShow(() => {
  console.log("App Show");
});
onHide(() => {
  console.log("App Hide");
});
</script>
<style lang="scss">
@import "@/styles/global.scss";
</style>
