// AI 助手大图由 OSS 提供，避免占用小程序主包与本地资源配额。
const AI_ASSET_BASE = "https://wenbaojianzhu.oss-cn-hangzhou.aliyuncs.com/admin/2026/08/ai";

export const aiAssets = {
  welcome: `${AI_ASSET_BASE}/yishi_welcome.png`,
  avatar: `${AI_ASSET_BASE}/yishi1.jpg`,
  illustration: `${AI_ASSET_BASE}/yishi2.jpg`,
} as const;
