<script setup lang="ts">
// 按钮四级：primary 主操作（每屏最多一个）/ secondary 次操作 / text 轻量链接 / danger 破坏性操作
const props = withDefaults(
  defineProps<{
    variant?: "primary" | "secondary" | "text" | "danger";
    size?: "lg" | "md" | "sm";
    block?: boolean;
    disabled?: boolean;
    loading?: boolean;
  }>(),
  { variant: "primary", size: "lg", block: false, disabled: false, loading: false },
);
const emit = defineEmits<{ click: [] }>();
const onTap = () => {
  if (props.disabled || props.loading) return;
  emit("click");
};
</script>

<template>
  <button :class="['heritage-button', `is-${variant}`, `is-${size}`, block && 'is-block', (disabled || loading) && 'is-disabled']" :aria-disabled="disabled || loading" hover-class="is-pressed" :hover-stay-time="60" @tap="onTap">
    <view v-if="loading" class="heritage-button__spinner" />
    <slot />
  </button>
</template>

<style scoped lang="scss">
.heritage-button {
  position: relative;
  margin: 0;
  line-height: 1.2;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10rpx;
  box-sizing: border-box;
  padding: 0 $heritage-space-3;
  border: 2rpx solid transparent;
  border-radius: $heritage-radius-pill;
  font-family: $heritage-font-display;
  font-weight: 800;
  letter-spacing: 2rpx;
  white-space: nowrap;
  user-select: none;
  @include heritage-pressable(0.97, 0.92);
}

.heritage-button.is-lg { min-height: $heritage-button-lg; font-size: 30rpx; }
.heritage-button.is-md { min-height: $heritage-button-md; font-size: 28rpx; padding: 0 28rpx; }
.heritage-button.is-sm { min-height: $heritage-button-sm; font-size: 26rpx; padding: 0 24rpx; @include heritage-hit-slop(14rpx, 8rpx); }
.heritage-button.is-block { display: flex; width: 100%; }

.heritage-button.is-primary {
  color: $heritage-cream;
  background: linear-gradient(180deg, $heritage-red-light 0%, $heritage-red-dark 100%);
  box-shadow: $heritage-shadow-primary, inset 0 0 0 2rpx rgba(255, 226, 170, 0.34);
}

.heritage-button.is-secondary {
  color: $heritage-red;
  border-color: rgba($heritage-red, 0.55);
  background: rgba(255, 250, 243, 0.62);
}

.heritage-button.is-text {
  padding: 0 8rpx;
  color: $heritage-red;
  background: transparent;
}

.heritage-button.is-danger {
  color: $heritage-red-brown;
  border-color: rgba(143, 43, 32, 0.32);
  background: rgba(255, 250, 243, 0.62);
}

.heritage-button.is-disabled {
  opacity: 0.45;
  pointer-events: none;
}

.heritage-button__spinner {
  width: 28rpx;
  height: 28rpx;
  border: 4rpx solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: heritage-button-spin 700ms linear infinite;
}

@keyframes heritage-button-spin {
  to { transform: rotate(360deg); }
}
</style>
