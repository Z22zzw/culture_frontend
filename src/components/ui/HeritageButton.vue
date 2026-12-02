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
  <button
    :class="['heritage-button', `is-${variant}`, `is-${size}`, block && 'is-block', (disabled || loading) && 'is-disabled']"
    role="button"
    :tabindex="disabled || loading ? -1 : 0"
    :disabled="disabled || loading"
    :aria-disabled="disabled || loading"
    :aria-busy="loading"
    hover-class="is-pressed"
    :hover-stay-time="60"
    @tap="onTap"
    @keydown.enter.space.prevent="onTap"
  >
    <view v-if="loading" class="heritage-button__spinner" />
    <slot />
  </button>
</template>

<style scoped lang="scss">
.heritage-button {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10rpx;
  box-sizing: border-box;
  margin: 0;
  padding: 0 $heritage-space-3;
  border: 1rpx solid transparent;
  border-radius: $heritage-radius-control;
  font-family: $heritage-font-ui;
  font-weight: 600;
  line-height: 1.25;
  white-space: nowrap;
  user-select: none;
  @include heritage-pressable(0.98, 0.94);
}

.heritage-button::after { border: 0; }

.heritage-button.is-lg { min-height: $heritage-button-lg; font-size: 30rpx; }
.heritage-button.is-md { min-height: $heritage-button-md; font-size: 28rpx; padding: 0 28rpx; @include heritage-hit-slop(8rpx); }
.heritage-button.is-sm { min-height: $heritage-button-sm; font-size: 26rpx; padding: 0 24rpx; @include heritage-hit-slop(14rpx, 8rpx); }
.heritage-button.is-block { display: flex; width: 100%; }

.heritage-button.is-primary {
  color: #fff;
  background: $heritage-action;
}

.heritage-button.is-secondary {
  color: $heritage-action;
  border-color: $heritage-action-border;
  background: $heritage-surface;
}

.heritage-button.is-text {
  padding: 0 8rpx;
  color: $heritage-action;
  background: transparent;
}

.heritage-button.is-danger {
  color: #8f2b20;
  border-color: rgba(143, 43, 32, 0.32);
  background: $heritage-surface;
}

.heritage-button.is-disabled {
  opacity: 0.45;
  pointer-events: none;
}

/* #ifdef H5 */
.heritage-button:focus-visible {
  outline: 2px solid $heritage-action;
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  .heritage-button { transition: none; }
  .heritage-button.is-pressed { transform: none; }
  .heritage-button__spinner { animation: none; }
}
/* #endif */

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
