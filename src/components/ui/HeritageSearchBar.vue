<script setup lang="ts">
import HeritageIcon from "@/components/ui/HeritageIcon.vue";
withDefaults(
  defineProps<{
    modelValue: string;
    placeholder?: string;
    buttonText?: string;
  }>(),
  {
    placeholder: "搜索关键词",
    buttonText: "",
  },
);

const emit = defineEmits<{
  "update:modelValue": [value: string];
  search: [];
  action: [];
}>();

const updateValue = (event: InputEvent) => {
  const detail = (event as unknown as { detail?: { value?: string | number } }).detail;
  emit("update:modelValue", String(detail?.value || ""));
};
</script>

<template>
  <view class="heritage-search">
    <view class="heritage-search__field">
      <HeritageIcon name="search" :size="36" />
      <input
        :value="modelValue"
        class="heritage-search__input"
        :placeholder="placeholder"
        placeholder-class="heritage-placeholder"
        confirm-type="search"
        @input="updateValue"
        @confirm="emit('search')"
      />
    </view>
    <view v-if="buttonText" class="heritage-search__button" role="button" hover-class="is-pressed" :hover-stay-time="60" @tap="emit('action')">{{ buttonText }}</view>
  </view>
</template>

<style scoped lang="scss">
.heritage-search {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.heritage-search__field {
  flex: 1;
  height: 80rpx;
  display: flex;
  align-items: center;
  gap: 12rpx;
  padding: 0 24rpx;
  border: 1rpx solid rgba(129, 80, 52, 0.1);
  border-radius: 999rpx;
  background: rgba(255, 248, 236, 0.76);
  box-shadow: 0 8rpx 20rpx rgba(72, 42, 26, 0.07);
  transition: border-color 160ms ease, box-shadow 160ms ease;
}

/* #ifdef H5 */
.heritage-search__field:focus-within {
  border-color: rgba($heritage-red, 0.36);
  box-shadow: 0 8rpx 20rpx rgba(72, 42, 26, 0.07), 0 0 0 4rpx rgba($heritage-red, 0.08);
}
/* #endif */

.heritage-search__icon {
  color: $heritage-text;
  font-size: 36rpx;
  line-height: 1;
}

.heritage-search__input {
  flex: 1;
  min-width: 0;
  color: $heritage-text;
  font-family: $heritage-font-ui;
  font-size: 26rpx;
}

.heritage-search__button {
  min-width: 160rpx;
  height: 80rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  margin: 0;
  padding: 0 $heritage-space-2;
  border-radius: $heritage-radius-pill;
  background: linear-gradient(180deg, $heritage-red-light 0%, $heritage-red-dark 100%);
  color: $heritage-cream;
  font-family: $heritage-font-ui;
  font-size: 28rpx;
  font-weight: 700;
  line-height: 1;
  box-shadow: $heritage-shadow-primary;
  @include heritage-pressable(0.97, 0.9);
}
</style>
