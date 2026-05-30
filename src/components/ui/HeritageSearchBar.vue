<script setup lang="ts">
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
      <text class="heritage-search__icon">⌕</text>
      <input
        :value="modelValue"
        class="heritage-search__input"
        :placeholder="placeholder"
        confirm-type="search"
        @input="updateValue"
        @confirm="emit('search')"
      />
    </view>
    <button v-if="buttonText" class="heritage-search__button" @tap="emit('action')">{{ buttonText }}</button>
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
  height: 74rpx;
  display: flex;
  align-items: center;
  gap: 12rpx;
  padding: 0 24rpx;
  border: 1rpx solid rgba(129, 80, 52, 0.1);
  border-radius: 999rpx;
  background: rgba(255, 248, 236, 0.76);
  box-shadow: 0 8rpx 20rpx rgba(72, 42, 26, 0.07);
}

.heritage-search__icon {
  color: #382a22;
  font-size: 36rpx;
  line-height: 1;
}

.heritage-search__input {
  flex: 1;
  min-width: 0;
  color: #4a231a;
  font-family: "PingFang SC", "Microsoft YaHei", "Helvetica Neue", Arial, system-ui, sans-serif;
  font-size: 26rpx;
}

.heritage-search__button {
  width: 188rpx;
  height: 74rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  margin: 0;
  padding: 4rpx 0 0;
  border-radius: 999rpx;
  background: #b9552b;
  color: #fff8ef;
  font-family: "PingFang SC", "Microsoft YaHei", "Helvetica Neue", Arial, system-ui, sans-serif;
  font-size: 28rpx;
  font-weight: 700;
  line-height: 1;
  box-shadow: 0 8rpx 18rpx rgba(131, 54, 27, 0.12);
}
</style>
