// 小程序主包不携带图片、音频及展示字体；这些静态资源统一由 OSS 公共运营素材路径读取。
const OSS_STATIC_BASE = "https://wenbaojianzhu.oss-cn-hangzhou.aliyuncs.com/admin/2026/08/miniapp/static";

export const ossAsset = (path: string) => `${OSS_STATIC_BASE}/${path.replace(/^\/+/, "")}`;
