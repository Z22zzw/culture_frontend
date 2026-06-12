import type { BuildingSection } from "@/types/domain";

export type MainTabKey = "home" | "building" | "forum" | "mall" | "mine";

export const mainTabs: Array<{ key: MainTabKey; label: string; icon: string; iconImage: string; activeIconImage: string; url: string }> = [
  { key: "home", label: "首页", icon: "⌂", iconImage: "/static/psd/home/tabbar/home.png", activeIconImage: "/static/psd/home/tabbar/home-active.png", url: "/pages/home/index" },
  { key: "building", label: "建筑", icon: "亭", iconImage: "/static/psd/home/tabbar/building.png", activeIconImage: "/static/psd/home/tabbar/building-active.png", url: "/pages/building/list" },
  { key: "forum", label: "社区", icon: "□", iconImage: "/static/psd/home/tabbar/forum.png", activeIconImage: "/static/psd/home/tabbar/forum-active.png", url: "/pages/forum/index" },
  { key: "mall", label: "商城", icon: "品", iconImage: "/static/psd/home/tabbar/mall.png", activeIconImage: "/static/psd/home/tabbar/mall-active.png", url: "/pages/mall/index" },
  { key: "mine", label: "我的", icon: "人", iconImage: "/static/psd/home/tabbar/mine.png", activeIconImage: "/static/psd/home/tabbar/mine-active.png", url: "/pages/mine/index" },
];

export const rootPageUrls = mainTabs.map((item) => item.url);

const buildingSections: BuildingSection[] = ["display", "archive", "restoration"];

export const buildingSectionLabels: Record<BuildingSection, string> = {
  display: "数字展示",
  archive: "数字档案",
  restoration: "数智修复",
};

export const normalizeBuildingSection = (value?: string | string[] | null): BuildingSection => {
  const section = Array.isArray(value) ? value[0] : value;
  return buildingSections.includes(section as BuildingSection) ? (section as BuildingSection) : "display";
};

export const openPage = (url: string) => {
  if (!url) return;

  const cleanUrl = url.split("?")[0];
  const pages = getCurrentPages();
  const current = `/${pages[pages.length - 1]?.route || ""}`;
  const currentPage = pages[pages.length - 1] as { options?: Record<string, unknown>; $page?: { options?: Record<string, unknown> } } | undefined;
  const currentOptions = currentPage?.options || currentPage?.$page?.options || {};
  const runtimeLocation = (globalThis as unknown as { location?: { hash?: string } }).location;
  const currentHash = runtimeLocation?.hash || "";
  const currentHasQuery = currentHash.includes(cleanUrl)
    ? currentHash.includes("?")
    : Object.keys(currentOptions).length > 0;
  if (current === cleanUrl && !url.includes("?") && !currentHasQuery) return;

  if (rootPageUrls.includes(cleanUrl) || current === cleanUrl) {
    uni.redirectTo({ url });
    return;
  }

  uni.navigateTo({ url });
};

export const openBuildingFeatureList = (section: BuildingSection) => {
  openPage(`/pages/building/list?section=${section}&from=feature`);
};

export const goBackOrHome = () => {
  const pages = getCurrentPages();
  if (pages.length > 1) {
    uni.navigateBack();
    return;
  }
  uni.redirectTo({ url: "/pages/home/index" });
};
