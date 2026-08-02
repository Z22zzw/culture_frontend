import areaData from "china-area-data";

export interface RegionOption {
  code: string;
  name: string;
}

const allOption: RegionOption = { code: "", name: "全部" };
const regions = areaData as Record<string, Record<string, string>>;

export const regionOptions = (parentCode: string): RegionOption[] =>
  Object.entries(regions[parentCode] || {}).map(([code, name]) => ({ code, name }));

export const allRegionOption = () => ({ ...allOption });
