import type { ApiEnvelope } from "@/types/domain";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://api.example.com/api/v1";
const H5_API_BASE_URL = import.meta.env.VITE_H5_API_BASE_URL || API_BASE_URL;
const BASE_URL = typeof window !== "undefined" && typeof document !== "undefined" ? H5_API_BASE_URL : API_BASE_URL;

export async function request<T>(options: UniApp.RequestOptions): Promise<T> {
  const token = uni.getStorageSync("token");

  return new Promise<T>((resolve, reject) => {
    uni.request({
      ...options,
      url: `${BASE_URL}${options.url}`,
      header: {
        "X-Client": "miniapp",
        "X-Client-Version": "0.1.0",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.header || {}),
      },
      success: (res) => {
        const body = res.data as ApiEnvelope<T>;
        if (res.statusCode >= 200 && res.statusCode < 300 && body?.code === 0) {
          resolve(body.data);
          return;
        }
        reject(new Error(body?.msg || `request failed: ${res.statusCode}`));
      },
      fail: reject,
    });
  });
}
