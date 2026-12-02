<script setup lang="ts">
import { onShareAppMessage, onShareTimeline } from "@dcloudio/uni-app";
import { APP_SHARE_TITLE, SHARE_COVER_IMAGE } from "@/utils/share";
import { computed, reactive, ref } from "vue";
import { onLoad, onReachBottom, onShow } from "@dcloudio/uni-app";
import HeritageBuildingCard from "@/components/ui/HeritageBuildingCard.vue";
import HeritageButton from "@/components/ui/HeritageButton.vue";
import HeritageSearchBar from "@/components/ui/HeritageSearchBar.vue";
import HeritageSegmented from "@/components/ui/HeritageSegmented.vue";
import HeritageShell from "@/components/ui/HeritageShell.vue";
import HeritageState from "@/components/ui/HeritageState.vue";
import { cultureApi } from "@/api/culture";
import type { BuildingSection, BuildingSummary } from "@/types/domain";
import { allRegionOption, regionOptions, type RegionOption } from "@/data/regions";
import { buildingSectionLabels, normalizeBuildingSection } from "@/utils/navigation";

const filters = reactive({
  keyword: "",
  types: "",
  eraTag: "",
  province: "",
  city: "",
  district: "",
});
const regionCodes = ref(["", "", ""]);
const list = ref<BuildingSummary[]>([]);
const total = ref(0);
const page = ref(1);
const hasMore = ref(false);
const filterOpen = ref(false);
const activeSummary = computed(() => [typeOptions.find((i) => i.value === filters.types && i.value)?.label, filters.eraTag, regionCodes.value.some(Boolean) ? regionLabel.value : ""].filter(Boolean).join(" · "));
const sort = ref<"default" | "yearDesc" | "hot">("default");
const loading = ref(false);
const loadingMore = ref(false);
const error = ref("");
const activeSection = ref<BuildingSection>("display");
let hasLoadedOnce = false;
let listVersion = 0;

const typeOptions = [
  { label: "全部", value: "" },
  { label: "文保建筑", value: "cultural" },
  { label: "优秀历史", value: "historic" },
  { label: "双重身份", value: "both" },
];
const typeApiValues: Record<string, string> = {
  cultural: "文保建筑",
  historic: "武汉市优秀历史建筑",
  both: "文保建筑,武汉市优秀历史建筑",
};
const eraOptions = [
  { label: "全部", value: "" },
  { label: "近现代", value: "近现代" },
  { label: "明清", value: "明清" },
  { label: "更早", value: "更早" },
];
const sortOptions = [
  { key: "default", label: "默认排序" },
  { key: "yearDesc", label: "年代最新" },
  { key: "hot", label: "热度优先" },
] as const;
const sectionOptions: Array<{ key: BuildingSection; label: string }> = [
  { key: "display", label: buildingSectionLabels.display },
  { key: "archive", label: buildingSectionLabels.archive },
  { key: "restoration", label: buildingSectionLabels.restoration },
];

const sectionDescription = computed(() => {
  if (activeSection.value === "archive") return "当前进入建筑详情时，会默认打开数字档案。";
  if (activeSection.value === "restoration") return "当前进入建筑详情时，会默认打开数智修复。";
  return "当前进入建筑详情时，会默认打开数字展示。";
});

const sortLabel = () => sortOptions.find((item) => item.key === sort.value)?.label || "默认排序";

const applySort = (items: BuildingSummary[]) => {
  return [...items].sort((a, b) => {
    if (sort.value === "yearDesc") return (b.year || 0) - (a.year || 0);
    if (sort.value === "hot") return (b.sortWeight || 0) - (a.sortWeight || 0);
    // 默认排序保持接口返回顺序（按 id 升序），与热度排序区分，确保不同入口看到不同建筑顺序。
    return (a.id || 0) - (b.id || 0);
  });
};

const cycleSort = () => {
  const index = sortOptions.findIndex((item) => item.key === sort.value);
  sort.value = sortOptions[(index + 1) % sortOptions.length].key;
  list.value = applySort(list.value);
};

const setSection = (key: string) => {
  activeSection.value = normalizeBuildingSection(key);
};

const PAGE_SIZE = 20;

const load = async (reset = true) => {
  if (!reset && (loading.value || loadingMore.value || !hasMore.value)) return;
  const requestVersion = reset ? ++listVersion : listVersion;
  const targetPage = reset ? 1 : page.value + 1;
  if (reset) {
    loading.value = true;
    loadingMore.value = false;
    error.value = "";
    list.value = [];
    total.value = 0;
    page.value = 1;
    hasMore.value = false;
  } else {
    loadingMore.value = true;
  }
  try {
    const params = {
      keyword: filters.keyword,
      types: typeApiValues[filters.types] || "",
      eraTag: filters.eraTag,
      province: filters.province,
      city: filters.city,
      district: filters.district,
      page: targetPage,
      pageSize: PAGE_SIZE,
    };
    const data = await cultureApi.getBuildings(params);
    // 筛选或重置后，旧请求不能再修改当前列表和页码。
    if (requestVersion !== listVersion) return;
    const existing = new Set(list.value.map((item) => item.id));
    const next = data.list.filter((item) => {
      if (existing.has(item.id)) return false;
      existing.add(item.id);
      return true;
    });
    // 首屏排序，触底加载只在末尾追加，避免新内容挤到已浏览内容上方。
    if (reset) list.value = applySort(next);
    else list.value.push(...next);
    total.value = data.total;
    page.value = targetPage;
    hasMore.value = data.list.length > 0 && list.value.length < total.value;
  } catch (err) {
    if (requestVersion !== listVersion) return;
    if (reset) error.value = "建筑数据暂时无法加载";
    else uni.showToast({ title: err instanceof Error ? err.message : "加载更多失败", icon: "none" });
  } finally {
    if (requestVersion === listVersion) {
      if (reset) loading.value = false;
      else loadingMore.value = false;
    }
  }
};

const setFilter = async (key: "types" | "eraTag", value: string) => {
  filters[key] = filters[key] === value ? "" : value;
  await load();
};

const provinceOptions = computed(() => [allRegionOption(), ...regionOptions("86")]);
const cityOptions = computed(() => (regionCodes.value[0] ? [allRegionOption(), ...regionOptions(regionCodes.value[0])] : [allRegionOption()]));
const districtOptions = computed(() => (regionCodes.value[1] ? [allRegionOption(), ...regionOptions(regionCodes.value[1])] : [allRegionOption()]));
const regionColumns = computed(() => [provinceOptions.value, cityOptions.value, districtOptions.value]);
const regionRange = computed(() => regionColumns.value.map((items) => items.map((item) => item.name)));
const regionIndexes = computed(() => regionColumns.value.map((items, column) => Math.max(0, items.findIndex((item) => item.code === regionCodes.value[column]))));
const regionLabel = computed(() => [filters.province, filters.city, filters.district].filter(Boolean).join(" · ") || "全国 · 请选择地区");

const setRegionColumn = (event: { detail: { column: number; value: number } }) => {
  const { column, value } = event.detail;
  const selected = regionColumns.value[column]?.[value] || allRegionOption();
  const next = [...regionCodes.value];
  next[column] = selected.code;
  for (let index = column + 1; index < next.length; index += 1) next[index] = "";
  regionCodes.value = next;
};

const setRegion = (event: { detail: { value: number[] } }) => {
  const selected = event.detail.value.map((index, column) => regionColumns.value[column]?.[index] || allRegionOption()) as RegionOption[];
  regionCodes.value = selected.map((item) => item.code);
  [filters.province, filters.city, filters.district] = selected.map((item) => item.code ? item.name : "");
};

const applyAndFold = async () => {
  filterOpen.value = false;
  await load();
};

const reset = async () => {
  filters.keyword = "";
  filters.types = "";
  filters.eraTag = "";
  filters.province = "";
  filters.city = "";
  filters.district = "";
  regionCodes.value = ["", "", ""];
  await load();
};

onLoad((query) => {
  activeSection.value = normalizeBuildingSection(query?.section);
  const sortParam = query?.sort;
  const requestedSort = Array.isArray(sortParam) ? sortParam[0] : sortParam;
  if (requestedSort === "default" || requestedSort === "yearDesc" || requestedSort === "hot") sort.value = requestedSort;
});

onShow(() => {
  // Keep the existing page and its scroll position when returning from a detail page.
  if (hasLoadedOnce) return;
  hasLoadedOnce = true;
  void load();
});
onReachBottom(() => load(false));
onShareAppMessage(() => ({ title: APP_SHARE_TITLE, path: "/pages/building/list", imageUrl: SHARE_COVER_IMAGE }));
onShareTimeline(() => ({ title: APP_SHARE_TITLE, query: "", imageUrl: SHARE_COVER_IMAGE }));
</script>

<template>
  <HeritageShell title="建筑" subtitle="寻找城市文脉" active-tab="building">
    <HeritageSearchBar
      v-model="filters.keyword"
      placeholder="搜索建筑名称"
      button-text="筛选"
      @search="load"
      @action="filterOpen = !filterOpen"
    />

    <view class="section-context heritage-card">
      <HeritageSegmented :items="sectionOptions" :active="activeSection" @change="setSection" />
      <text class="section-context__desc">{{ sectionDescription }}</text>
    </view>

    <view v-if="!filterOpen" class="filter-summary" hover-class="is-pressed" :hover-stay-time="60" @tap="filterOpen = true">
      <text class="filter-summary__text">{{ activeSummary ? `已选：${activeSummary}` : "全部地区 · 全部类型 · 全部年代" }}</text>
      <text class="filter-summary__action">展开筛选</text>
    </view>

    <view v-if="filterOpen" class="filter-panel heritage-card">
      <view class="filter-line region-filter-line">
        <text class="filter-label">所在地区</text>
        <picker mode="multiSelector" :range="regionRange" :value="regionIndexes" @columnchange="setRegionColumn" @change="setRegion">
          <view :class="['region-picker', regionCodes.some(Boolean) && 'is-selected']">{{ regionLabel }} <text class="region-picker__arrow">›</text></view>
        </picker>
      </view>
      <view class="filter-line">
        <text class="filter-label">类型</text>
        <view class="filter-chips">
          <text v-for="item in typeOptions" :key="item.value" :class="['filter-chip', filters.types === item.value && 'is-active']" @tap="setFilter('types', item.value)">
            {{ item.label }}
          </text>
        </view>
      </view>
      <view class="filter-line">
        <text class="filter-label">年代</text>
        <view class="filter-chips">
          <text v-for="item in eraOptions" :key="item.value" :class="['filter-chip', filters.eraTag === item.value && 'is-active']" @tap="setFilter('eraTag', item.value)">
            {{ item.label }}
          </text>
        </view>
      </view>
      <view class="filter-actions">
        <HeritageButton variant="secondary" @click="reset">重置</HeritageButton>
        <HeritageButton @click="applyAndFold">确定</HeritageButton>
      </view>
    </view>

    <view class="list-head">
      <text>共 <text class="count">{{ total }}</text> 处历史建筑</text>
      <HeritageButton variant="secondary" size="sm" @click="cycleSort">{{ sortLabel() }} ↕</HeritageButton>
    </view>

    <HeritageState v-if="loading" type="loading" title="正在整理建筑资料" description="稍等片刻，正在读取建筑清单。" />
    <HeritageState v-else-if="error" type="error" title="加载失败" :description="error" action-text="重试" @action="load" />
    <HeritageState v-else-if="!list.length" type="empty" title="没有找到匹配建筑" description="换一个关键词或筛选条件试试。" action-text="重置筛选" @action="reset" />

    <view v-else class="building-list">
      <HeritageBuildingCard v-for="item in list" :key="item.id" :item="item" :section="activeSection" />
      <view v-if="loadingMore" class="load-more">正在加载更多建筑…</view>
      <view v-else-if="!hasMore" class="load-more">已加载全部建筑</view>
    </view>
  </HeritageShell>
</template>

<style scoped lang="scss">
.section-context {
  margin-top: $heritage-space-2;
  padding: $heritage-space-1 $heritage-space-2 $heritage-space-2;
  border-radius: $heritage-radius-card;
}

.section-context__desc {
  display: block;
  margin-top: 14rpx;
  color: $heritage-text-muted;
  font-size: 24rpx;
  line-height: 1.5;
}

.filter-summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: $heritage-space-1;
  min-height: 80rpx;
  margin-top: $heritage-space-1;
  padding: 0 $heritage-space-2;
  border: 1rpx solid rgba(189, 51, 37, 0.24);
  border-radius: $heritage-radius-control;
  background: rgba(255, 248, 236, 0.7);
  @include heritage-pressable(0.99, 0.92);
}

.filter-summary__text {
  flex: 1;
  min-width: 0;
  color: $heritage-ink;
  font-size: 26rpx;
  font-weight: 700;
  @include heritage-ellipsis(1);
}

.filter-summary__action {
  flex: 0 0 auto;
  color: $heritage-red;
  font-size: 26rpx;
  font-weight: 800;
}

.filter-panel {
  margin-top: $heritage-space-2;
  padding: $heritage-space-1 $heritage-space-2 $heritage-space-2;
  border-radius: $heritage-radius-card;
  background: rgba(255, 249, 239, 0.82);
  box-shadow: $heritage-shadow-raised;
}

.filter-line {
  display: grid;
  grid-template-columns: 120rpx minmax(0, 1fr);
  align-items: center;
  column-gap: $heritage-space-1;
  min-height: 104rpx;
  padding: 8rpx 0;
  border-bottom: 1rpx dashed $heritage-line;
}

.filter-chips {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16rpx;
}

.region-filter-line picker {
  justify-self: start;
}

.filter-label {
  min-width: 120rpx;
  color: $heritage-ink;
  font-family: $heritage-font-display;
  font-size: 30rpx;
  font-weight: 700;
}

.region-picker {
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-sizing: border-box;
  min-width: 380rpx;
  min-height: 72rpx;
  padding: 0 $heritage-space-1;
  border: 1rpx solid rgba(95, 54, 38, 0.2);
  border-radius: $heritage-radius-control;
  color: $heritage-text-muted;
  background: rgba(255, 248, 236, 0.62);
  font-size: 26rpx;
}

.region-picker.is-selected {
  border-color: rgba(189, 51, 37, 0.5);
  color: $heritage-ink;
}

.region-picker__arrow {
  margin-left: 28rpx;
  color: $heritage-red;
  font-size: 36rpx;
  line-height: 1;
}

.filter-chip {
  position: relative;
  min-width: 112rpx;
  height: 64rpx;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 $heritage-space-2;
  border: 1rpx solid rgba(95, 54, 38, 0.2);
  border-radius: $heritage-radius-pill;
  color: $heritage-text;
  background: rgba(255, 248, 236, 0.62);
  font-family: $heritage-font-display;
  font-size: 26rpx;
  font-weight: 600;
  transition: background-color 120ms ease, color 120ms ease;
  @include heritage-hit-slop(6rpx, 4rpx);
}

.filter-chip.is-active {
  border-color: $heritage-red;
  background: linear-gradient(180deg, #cf3c2f, #b02a1f);
  color: $heritage-cream;
  font-weight: 800;
}

.filter-line:last-of-type {
  border-bottom: 0;
}

.filter-actions {
  display: grid;
  grid-template-columns: 1fr 1.4fr;
  gap: $heritage-space-2;
  margin-top: $heritage-space-2;
}

.list-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: $heritage-space-1;
  margin: $heritage-space-2 8rpx $heritage-space-1;
  color: $heritage-text;
  font-size: 26rpx;
  font-weight: 700;
}

.count {
  color: $heritage-red;
  font-size: 32rpx;
}

.building-list {
  display: grid;
  gap: $heritage-space-2;
}

.load-more {
  padding: $heritage-space-2 0 12rpx;
  color: $heritage-text-muted;
  font-size: 24rpx;
  text-align: center;
}
</style>
