import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const page = await readFile(new URL("../src/pages/assistant/index.vue", import.meta.url), "utf8");
const api = await readFile(new URL("../src/api/culture.ts", import.meta.url), "utf8");

test("assistant renders the generated label for every assistant reply", () => {
  assert.match(page, /本回答由AI生成，仅供参考/);
  assert.match(page, /generated-label/);
  assert.match(page, /item\.role === 'assistant'/);
});

test("assistant maps all reviewed safety states to explicit user messages", () => {
  assert.match(page, /内容未通过安全检查，请修改问题后重试/);
  assert.match(page, /当前回答正在人工复核/);
  assert.match(page, /当前服务暂不可用/);
});

test("assistant uses the reviewed non-streaming API and never production stream URL", () => {
  assert.match(api, /url: "\/ai\/chat"/);
  assert.doesNotMatch(page + api, /\/ai\/chat\/stream/);
  assert.match(page, /item\.status === "pass" \? \(result\.answer/);
});

test("blocked output is replaced with a safe status message", () => {
  assert.match(page, /item\.status === "pass"/);
  assert.match(page, /statusMessage\(item\.status\)/);
  assert.match(page, /反馈\/纠错/);
  assert.match(page, /pages\/feedback\/index\?source=ai/);
});

test("assistant keeps the bottom disclosure", () => {
  assert.match(page, /AI生成，仅供参考；离开本页面后，本次对话将自动清空/);
});

test("admin ledger copy matches the content-security administrator permission", async () => {
  const admin = await readFile(new URL("../../culture_backend/admin-web/assets/admin.js", import.meta.url), "utf8");
  assert.match(admin, /AI内容审核记录/);
  assert.match(admin, /仅超级管理员或内容安全管理员可访问/);
});
