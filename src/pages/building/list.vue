<script setup lang="ts">
import { onShareAppMessage, onShareTimeline } from "@dcloudio/uni-app";
import { APP_SHARE_TITLE, SHARE_COVER_IMAGE } from "@/utils/share";
import { computed, reactive, ref } from "vue";
import { onLoad, onReachBottom, onShow } from "@dcloudio/uni-app";
import HeritageBuildingCard from "@/components/ui/HeritageBuildingCard.vue";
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
const filterOpen = ref(true);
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
      @action="filterOpen ? load() : (filterOpen = true)"
    />

    <view class="section-context heritage-card">
      <view class="section-context__head">
        <text class="section-context__label">当前功能</text>
        <text class="section-context__title">{{ buildingSectionLabels[activeSection] }}</text>
      </view>
      <text class="section-context__desc">{{ sectionDescription }}</text>
      <HeritageSegmented class="section-context__tabs" :items="sectionOptions" :active="activeSection" @change="setSection" />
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
        <button class="heritage-secondary-button" @tap="reset">重置</button>
        <button class="heritage-primary-button" @tap="load">确定</button>
      </view>
    </view>

    <view class="list-head">
      <text>共 <text class="count">{{ total }}</text> 处历史建筑</text>
      <button class="sort-button" @tap="cycleSort">{{ sortLabel() }} ↕</button>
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
  margin-top: 20rpx;
  padding: 22rpx 22rpx 24rpx;
}

.section-context__head {
  display: flex;
  align-items: baseline;
  gap: 14rpx;
}

.section-context__label {
  color: #7c695f;
  font-size: 24rpx;
  font-weight: 700;
}

.section-context__title {
  color: #5d160c;
  font-family: $heritage-font-display;
  font-size: 34rpx;
  font-weight: 800;
}

.section-context__desc {
  display: block;
  margin-top: 8rpx;
  color: #5b5048;
  font-size: 24rpx;
  line-height: 1.42;
}

.section-context__tabs {
  margin-top: 18rpx;
}

.filter-panel {
  margin-top: 20rpx;
  padding: 26rpx 24rpx 28rpx;
  border-color: rgba(76, 45, 31, 0.28);
  background: rgba(255, 249, 239, 0.78);
  box-shadow: 0 12rpx 26rpx rgba(72, 38, 24, 0.1);
}

.filter-line {
  display: grid;
  grid-template-columns: 120rpx minmax(0, 1fr);
  align-items: center;
  column-gap: 14rpx;
  min-height: 74rpx;
}

.filter-chips {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14rpx;
}

.region-filter-line picker {
  justify-self: start;
}

.filter-label {
  min-width: 120rpx;
  color: #5d160c;
  font-family: $heritage-font-display;
  font-size: 30rpx;
  font-weight: 700;
}

.region-filter-line {
  align-items: center;
}

.region-picker {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-width: 380rpx;
  padding: 12rpx 18rpx;
  border: 1rpx solid rgba(95, 54, 38, 0.18);
  border-radius: 12rpx;
  color: #806d61;
  background: rgba(255, 248, 236, 0.62);
  font-size: 25rpx;
}

.region-picker.is-selected {
  border-color: rgba(189, 51, 37, 0.5);
  color: #5d160c;
}

.region-picker__arrow {
  margin-left: 28rpx;
  color: #bd3325;
  font-size: 36rpx;
  line-height: 1;
}

.filter-chip {
  min-width: 112rpx;
  height: 46rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 18rpx;
  border: 1rpx solid rgba(95, 54, 38, 0.18);
  border-radius: 999rpx;
  color: #4a231a;
  background: rgba(255, 248, 236, 0.62);
  font-family: $heritage-font-display;
  font-size: 24rpx;
  font-weight: 600;
}

.filter-chip.is-active {
  border-color: #bd3325;
  background: #c83228;
  color: #fff8ef;
}

.filter-actions {
  display: grid;
  grid-template-columns: 0.9fr 1.1fr;
  gap: 34rpx;
  margin-top: 34rpx;
  padding: 0 16rpx;
}

.filter-actions .heritage-primary-button,
.filter-actions .heritage-secondary-button {
  width: 100%;
  height: 68rpx;
  border-radius: 999rpx;
  font-family: $heritage-font-display;
  font-size: 30rpx;
  font-weight: 700;
  line-height: 1;
  padding-top: 5rpx;
}

.filter-actions .heritage-secondary-button {
  border: 2rpx solid rgba(119, 78, 54, 0.26);
  background: rgba(255, 250, 242, 0.38);
  color: #6b1d13;
  box-shadow: none;
}

.filter-actions .heritage-primary-button {
  background: #bd3325;
  color: #fff8ef;
  box-shadow: 0 8rpx 18rpx rgba(114, 29, 19, 0.16);
}

.list-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18rpx;
  margin: 24rpx 10rpx 16rpx;
  color: #4a231a;
  font-size: 26rpx;
  font-weight: 700;
}

.sort-button {
  width: auto;
  height: 48rpx;
  margin: 0;
  padding: 0 18rpx;
  border: 1rpx solid rgba(189, 51, 37, 0.24);
  border-radius: 999rpx;
  background: rgba(255, 248, 236, 0.66);
  color: #bd3325;
  font-size: 23rpx;
  font-weight: 800;
  line-height: 48rpx;
}

.sort-button::after {
  border: 0;
}

.count {
  color: #bd3325;
  font-size: 32rpx;
}

.building-list {
  display: grid;
  gap: 18rpx;
}

.load-more {
  padding: 24rpx 0 12rpx;
  color: #8a796d;
  font-size: 24rpx;
  text-align: center;
}
</style>
