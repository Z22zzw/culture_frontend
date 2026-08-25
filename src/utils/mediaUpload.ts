import { cultureApi } from "@/api/culture";

export type SelectedMedia = {
  path: string;
  name: string;
  size: number;
  type: "image" | "video";
  preview: string;
  file?: Blob;
};

export async function chooseCommunityMedia(count: number, allowedTypes: Array<"image" | "video"> = ["image", "video"]): Promise<SelectedMedia[]> {
  if (typeof document !== "undefined") return chooseH5Media(count, allowedTypes);
  const result = await (uni.chooseMedia({ count, mediaType: allowedTypes }) as unknown as Promise<{ tempFiles: Array<Record<string, unknown>> }>);
  return result.tempFiles.map((item, index) => {
    const path = String(item.tempFilePath || "");
    const type = item.fileType === "video" ? "video" : "image";
    const extension = type === "video" ? "mp4" : "jpg";
    return {
      path,
      preview: path,
      name: String(item.name || `社区素材-${Date.now()}-${index}.${extension}`),
      size: Number(item.size || 0),
      type,
      file: item.file instanceof Blob ? item.file : undefined,
    };
  });
}

function chooseH5Media(count: number, allowedTypes: Array<"image" | "video"> = ["image", "video"]): Promise<SelectedMedia[]> {
  return new Promise((resolve, reject) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = allowedTypes.includes("video")
      ? "image/jpeg,image/png,image/gif,image/webp,video/mp4,video/quicktime,video/webm"
      : "image/jpeg,image/png,image/gif,image/webp";
    input.multiple = count > 1;
    input.onchange = () => {
      const files = Array.from(input.files || []).slice(0, count);
      if (!files.length) return reject(new Error("未选择文件"));
      resolve(files.map((file) => ({
        path: URL.createObjectURL(file), preview: URL.createObjectURL(file), name: file.name, size: file.size,
        type: file.type.startsWith("video/") ? "video" : "image", file,
      })));
    };
    input.click();
  });
}

async function putFile(url: string, item: SelectedMedia) {
  if (item.file && typeof fetch === "function") {
    const response = await fetch(url, { method: "PUT", headers: { "Content-Type": item.file.type || `${item.type}/*` }, body: item.file });
    if (!response.ok) throw new Error(`上传失败（${response.status}）`);
    return;
  }

  const fs = (uni as unknown as { getFileSystemManager?: () => { readFile: (options: Record<string, unknown>) => void } }).getFileSystemManager?.();
  if (!fs) throw new Error("当前环境不支持上传此文件");
  const data = await new Promise<ArrayBuffer>((resolve, reject) => fs.readFile({ filePath: item.path, success: (res: { data: ArrayBuffer }) => resolve(res.data), fail: reject }));
  await uni.request({ url, method: "PUT", data, header: { "Content-Type": `${item.type}/*` } });
}

async function optimizeH5Image(item: SelectedMedia): Promise<SelectedMedia> {
  if (typeof document === "undefined" || item.type !== "image" || !(item.file instanceof Blob)) return item;
  const source = URL.createObjectURL(item.file);
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () => reject(new Error("无法读取图片，请更换图片后重试"));
      element.src = source;
    });
    const maxSide = 1600;
    const scale = Math.min(1, maxSide / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height);
    let quality = 0.82;
    let blob: Blob | null = null;
    for (let i = 0; i < 6; i += 1) {
      blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", quality));
      if (!blob || blob.size <= 200 * 1024) break;
      quality -= 0.1;
    }
    if (!blob || blob.size >= item.size) return item;
    const name = `${item.name.replace(/\.[^.]+$/, "") || "image"}-optimized.webp`;
    return { ...item, name, size: blob.size, file: blob, path: URL.createObjectURL(blob), preview: URL.createObjectURL(blob) };
  } finally {
    URL.revokeObjectURL(source);
  }
}

export async function uploadCommunityMedia(items: SelectedMedia[], scene: "post" | "reply") {
  return Promise.all(items.map(async (original) => {
    const item = await optimizeH5Image(original);
    const maxSize = item.type === "video" ? 100 * 1024 * 1024 : 10 * 1024 * 1024;
    if (item.size > maxSize) throw new Error(item.type === "video" ? "视频不能超过 100MB" : "图片不能超过 10MB");
    const signature = await cultureApi.getUploadSignature(scene, item.type, item.name);
    await putFile(signature.presignedUrl, item);
    // Keep this compatible with the mini-program runtime, where URL may not
    // be a constructible browser URL class.
    const url = signature.presignedUrl.split(/[?#]/, 1)[0];
    await cultureApi.finishUpload(scene, item.type, url);
    return url;
  }));
}
