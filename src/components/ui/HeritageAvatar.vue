<script setup lang="ts">
import { computed, ref, watch } from "vue";

const props = withDefaults(
  defineProps<{
    name?: string;
    src?: string;
    size?: "mini" | "small" | "medium" | "profile" | "large";
  }>(),
  {
    name: "文保",
    src: "",
    size: "medium",
  },
);

const initial = computed(() => props.name.trim().slice(0, 1) || "文");
const imageFailed = ref(false);
watch(() => props.src, () => { imageFailed.value = false; });
</script>

<template>
  <view :class="['heritage-avatar', `is-${size}`]">
    <image v-if="src && !imageFailed" :src="src" class="heritage-avatar__image" mode="aspectFill" @error="imageFailed = true" />
    <text v-else class="heritage-avatar__initial">{{ initial }}</text>
  </view>
</template>

<style scoped lang="scss">
.heritage-avatar {
  position: relative;
  flex: 0 0 auto;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 3rpx solid rgba(255, 248, 239, 0.9);
  border-radius: 50%;
  background:
    radial-gradient(circle at 35% 26%, rgba(255, 238, 197, 0.86), rgba($heritage-red, 0.18) 34%, transparent 35%),
    linear-gradient(135deg, $heritage-red 0%, $heritage-red-deep 58%, $heritage-red-deep 100%);
  box-shadow: 0 8rpx 18rpx rgba(73, 42, 27, 0.14);
  color: $heritage-cream;
}

.heritage-avatar.is-mini {
  width: 58rpx;
  height: 58rpx;
  font-size: 24rpx;
}

.heritage-avatar.is-small {
  width: 72rpx;
  height: 72rpx;
  font-size: 28rpx;
}

.heritage-avatar.is-medium {
  width: 86rpx;
  height: 86rpx;
  font-size: 32rpx;
}

.heritage-avatar.is-profile {
  width: 102rpx;
  height: 102rpx;
  font-size: 40rpx;
}

.heritage-avatar.is-large {
  width: 214rpx;
  height: 214rpx;
  border-width: 6rpx;
  font-size: 74rpx;
}

.heritage-avatar__image {
  width: 100%;
  height: 100%;
}

.heritage-avatar__initial {
  font-weight: 800;
  line-height: 1;
}
</style>
