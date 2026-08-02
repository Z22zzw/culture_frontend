<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref } from "vue";
import { onLoad, onShow } from "@dcloudio/uni-app";
import HeritageBuildingCard from "@/components/ui/HeritageBuildingCard.vue";
import HeritageSearchBar from "@/components/ui/HeritageSearchBar.vue";
import HeritageSegmented from "@/components/ui/HeritageSegmented.vue";
import HeritageShell from "@/components/ui/HeritageShell.vue";
import HeritageState from "@/components/ui/HeritageState.vue";
import { cultureApi } from "@/api/culture";
import type { BuildingSection, BuildingSummary } from "@/types/domain";
import { buildingSectionLabels, normalizeBuildingSection } from "@/utils/navigation";

const filters = reactive({
  keyword: "",
  types: "",
  protectionLevel: "",
  eraTag: "",
});
const list = ref<BuildingSummary[]>([]);
const total = ref(0);
const filterOpen = ref(true);
const sort = ref<"default" | "yearDesc" | "hot">("default");
const loading = ref(false);
const error = ref("");
const activeSection = ref<BuildingSection>("display");
const entrySource = ref("");
const routeStateKey = ref("");
const isFeatureEntry = computed(() => entrySource.value === "feature");

const typeOptions = [
  { label: "全部", value: "" },
  { label: "文保建筑", value: "cultural" },
  { label: "优秀历史", value: "historic" },
  { label: "双重身份", value: "both" },
];
const eraOptions = [
  { label: "全部", value: "" },
  { label: "明清", value: "qing" },
  { label: "民国", value: "republic" },
  { label: "近现代", value: "modern" },
];
const levelOptions = [
  { label: "全部", value: "" },
  { label: "国家级", value: "national" },
  { label: "省级", value: "province" },
  { label: "市级", value: "city" },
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

type RouteQuery = Record<string, string | string[] | undefined>;

const firstQueryValue = (value?: string | string[] | null) => (Array.isArray(value) ? value[0] || "" : value || "");

const readCurrentQuery = (): RouteQuery => {
  const runtimeLocation = (globalThis as unknown as { location?: { hash?: string } }).location;
  const hash = runtimeLocation?.hash || "";
  const hashQuery = hash.includes("?") ? hash.split("?")[1] : "";
  if (hash.includes("/pages/building/list")) {
    const params = new URLSearchParams(hashQuery);
    return {
      section: params.get("section") || "",
      from: params.get("from") || "",
    };
  }

  const pages = getCurrentPages() as Array<{ options?: RouteQuery; $page?: { options?: RouteQuery } }>;
  const current = pages[pages.length - 1];
  return current?.options || current?.$page?.options || {};
};

const applyRouteQuery = (query?: RouteQuery) => {
  activeSection.value = normalizeBuildingSection(query?.section);
  const nextSource = firstQueryValue(query?.from);
  const nextRouteStateKey = `${activeSection.value}:${nextSource}`;
  if (routeStateKey.value !== nextRouteStateKey) {
    filterOpen.value = nextSource !== "feature";
    routeStateKey.value = nextRouteStateKey;
  }
  entrySource.value = nextSource;
};

const syncRouteState = () => {
  applyRouteQuery(readCurrentQuery());
};

const runtimeWindow = globalThis as unknown as {
  addEventListener?: (type: string, listener: () => void) => void;
  removeEventListener?: (type: string, listener: () => void) => void;
};

const sectionDescription = computed(() => {
  if (isFeatureEntry.value) {
    if (activeSection.value === "archive") return "以图纸、模型和档案资料为主要呈现方式，便于查询建筑信息与历史脉络。";
    if (activeSection.value === "restoration") return "以图文、视频和修复记录为主要呈现方式，呈现材料工艺与阶段成果。";
    return "以文字、图片和视频为主要呈现方式，展示建筑风貌、历史沿革与文化价值。";
  }

  if (activeSection.value === "archive") return "当前进入建筑详情时，会默认打开数字档案。";
  if (activeSection.value === "restoration") return "当前进入建筑详情时，会默认打开数智修复。";
  return "当前进入建筑详情时，会默认打开数字展示。";
});

const sortLabel = () => sortOptions.find((item) => item.key === sort.value)?.label || "默认排序";

const applySort = (items: BuildingSummary[]) => {
  return [...items].sort((a, b) => {
    if (sort.value === "yearDesc") return (b.year || 0) - (a.year || 0);
    if (sort.value === "hot") return (b.sortWeight || 0) - (a.sortWeight || 0);
    return (b.sortWeight || 0) - (a.sortWeight || 0);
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

const load = async () => {
  loading.value = true;
  error.value = "";
  try {
    const params = {
      keyword: filters.keyword,
      types: filters.types === "both" ? "" : filters.types,
      protectionLevel: filters.protectionLevel,
      eraTag: filters.eraTag,
      page: 1,
      pageSize: 20,
    };
    const data = await cultureApi.getBuildings(params);
    const filtered = filters.types === "both" ? data.list.filter((item) => item.types.length > 1) : data.list;
    list.value = applySort(filtered);
    total.value = list.value.length || data.total;
  } catch {
    error.value = "建筑数据暂时无法加载";
  } finally {
    loading.value = false;
  }
};

const setFilter = async (key: "types" | "eraTag" | "protectionLevel", value: string) => {
  filters[key] = filters[key] === value ? "" : value;
  await load();
};

const reset = async () => {
  filters.keyword = "";
  filters.types = "";
  filters.protectionLevel = "";
  filters.eraTag = "";
  await load();
};

onLoad((query) => {
  applyRouteQuery(query);
});

onShow(() => {
  syncRouteState();
  load();
});

onMounted(() => {
  runtimeWindow.addEventListener?.("hashchange", syncRouteState);
});

onBeforeUnmount(() => {
  runtimeWindow.removeEventListener?.("hashchange", syncRouteState);
});
</script>

<template>
  <HeritageShell title="建筑" subtitle="寻找城市文脉" active-tab="building">
    <HeritageSearchBar v-model="filters.keyword" placeholder="搜索建筑名称" button-text="筛选" @search="load" @action="filterOpen = !filterOpen" />

    <view class="section-context heritage-card">
      <view class="section-context__head">
        <text class="section-context__label">当前功能</text>
        <text class="section-context__title">{{ buildingSectionLabels[activeSection] }}</text>
      </view>
      <text class="section-context__desc">{{ sectionDescription }}</text>
      <HeritageSegmented v-if="!isFeatureEntry" class="section-context__tabs" :items="sectionOptions" :active="activeSection" @change="setSection" />
    </view>

    <view v-if="filterOpen" class="filter-panel heritage-card">
      <view class="filter-line">
        <text class="filter-label">类型</text>
        <text v-for="item in typeOptions" :key="item.value" :class="['filter-chip', filters.types === item.value && 'is-active']" @tap="setFilter('types', item.value)">
          {{ item.label }}
        </text>
      </view>
      <view class="filter-line">
        <text class="filter-label">年代</text>
        <text v-for="item in eraOptions" :key="item.value" :class="['filter-chip', filters.eraTag === item.value && 'is-active']" @tap="setFilter('eraTag', item.value)">
          {{ item.label }}
        </text>
      </view>
      <view class="filter-line">
        <text class="filter-label">等级</text>
        <text v-for="item in levelOptions" :key="item.value" :class="['filter-chip', filters.protectionLevel === item.value && 'is-active']" @tap="setFilter('protectionLevel', item.value)">
          {{ item.label }}
        </text>
      </view>
      <view class="filter-actions">
        <button class="heritage-secondary-button" @tap="reset">重置</button>
        <button class="heritage-primary-button" @tap="load">确定</button>
      </view>
    </view>

    <view class="list-head">
      <text>共 <text class="count">{{ total || 128 }}</text> 处历史建筑</text>
      <button class="sort-button" @tap="cycleSort">{{ sortLabel() }} ↕</button>
    </view>

    <HeritageState v-if="loading" type="loading" title="正在整理建筑资料" description="稍等片刻，正在读取建筑清单。" />
    <HeritageState v-else-if="error" type="error" title="加载失败" :description="error" action-text="重试" @action="load" />
    <HeritageState v-else-if="!list.length" type="empty" title="没有找到匹配建筑" description="换一个关键词或筛选条件试试。" action-text="重置筛选" @action="reset" />

    <view v-else class="building-list">
      <HeritageBuildingCard v-for="item in list" :key="item.id" :item="item" :section="activeSection" />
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
  font-family: "FengYaSong", "STKaiti", "KaiTi", "Songti SC", serif;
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
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12rpx;
  min-height: 74rpx;
}

.filter-label {
  display: inline-block;
  width: 68rpx;
  min-width: 68rpx;
  color: #5d160c;
  font-family: "FengYaSong", "STKaiti", "KaiTi", "Songti SC", serif;
  font-size: 30rpx;
  font-weight: 700;
  text-align: center;
}

.filter-chip {
  min-width: 104rpx;
  height: 46rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 14rpx;
  border: 1rpx solid rgba(95, 54, 38, 0.18);
  border-radius: 999rpx;
  color: #4a231a;
  background: rgba(255, 248, 236, 0.62);
  font-family: "FengYaSong", "STKaiti", "KaiTi", "Songti SC", serif;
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
  font-family: "FengYaSong", "STKaiti", "KaiTi", "Songti SC", serif;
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
</style>
