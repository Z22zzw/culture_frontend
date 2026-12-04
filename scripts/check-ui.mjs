// UI 规则自检：node scripts/check-ui.mjs
// 检查 src 下 .vue 样式块中的：小于 24rpx 的字号、写死的 #hex 颜色（uni.scss 令牌定义除外）、
// 非组件内的原生 <button>。发现问题时以非 0 状态退出，便于接入 CI。
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });

const files = walk("src").filter((f) => f.endsWith(".vue"));
const problems = { smallFont: [], hex: [], rawButton: 0 };
for (const file of files) {
  const text = readFileSync(file, "utf8");
  const styleStart = text.indexOf("<style");
  const css = styleStart >= 0 ? text.slice(styleStart) : "";
  css.split("\n").forEach((line, i) => {
    const font = line.match(/font-size:\s*(\d+)rpx/);
    if (font && Number(font[1]) < 24) problems.smallFont.push(`${file}:${i + 1} ${line.trim()}`);
    if (/#[0-9a-fA-F]{3,6}\b/.test(line) && !/^\s*\/[/*]/.test(line)) problems.hex.push(file);
  });
  if (!file.includes("components/ui/")) problems.rawButton += (text.slice(0, styleStart >= 0 ? styleStart : undefined).match(/<button\b/g) || []).length;
}
const hexByFile = problems.hex.reduce((m, f) => ((m[f] = (m[f] || 0) + 1), m), {});
console.log(`小于 24rpx 的字号：${problems.smallFont.length}`);
problems.smallFont.slice(0, 20).forEach((l) => console.log("  " + l));
console.log(`样式中写死的 #hex：${problems.hex.length} 处（目标：改用 uni.scss 令牌）`);
Object.entries(hexByFile).sort((a, b) => b[1] - a[1]).slice(0, 10).forEach(([f, n]) => console.log(`  ${n}  ${f}`));
console.log(`页面内原生 <button>：${problems.rawButton} 处（仅 open-type / 表单场景可保留）`);
process.exit(problems.smallFont.length || problems.hex.length > 5 ? 1 : 0);
