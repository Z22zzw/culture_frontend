<script setup lang="ts">
// 统一线性图标，文件位于 static/icons。新增图标按同样的 96×96、1.7 线宽导出即可。
withDefaults(
  defineProps<{
    name: "order" | "star" | "message" | "edit" | "doc" | "shield" | "logout" | "user" | "chevron" | "search" | "plus" | "heart" | "heart-fill" | "cart" | "image" | "send" | "calendar" | "share" | "close" | "profile" | "phone" | "key" | "star-fill" | "pin" | "reply" | "sort" | "back" | "play" | "chevron-down" | "check" | "alert" | "close-white" | "alert-red";
    size?: number; // rpx
  }>(),
  { size: 40 },
);
</script>

<template>
  <image class="heritage-icon" :src="`/static/icons/${name}.png`" mode="aspectFit" :style="{ width: `${size}rpx`, height: `${size}rpx` }" />
</template>

<style scoped lang="scss">
.heritage-icon {
  flex: 0 0 auto;
  display: block;
}
</style>
