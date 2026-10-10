import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { runInNewContext } from "node:vm";
import { parse } from "@vue/compiler-sfc";
import ts from "typescript";
import { computed, ref } from "vue";

const source = await readFile(new URL("../src/pages/feedback/index.vue", import.meta.url), "utf8");
let script = parse(source).descriptor.scriptSetup.content;
const syntax = ts.createSourceFile("feedback.ts", script, ts.ScriptTarget.Latest, true);
for (const statement of [...syntax.statements].reverse()) {
  if (ts.isImportDeclaration(statement)) {
    script = script.slice(0, statement.getFullStart()) + script.slice(statement.end);
  }
}
const executable = ts.transpileModule(script + "\nglobalThis.pageUnderTest = { content, category, submit };", {
  compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS },
}).outputText;

function createPage(query = {}, loggedIn = true) {
  const hooks = {};
  const submissions = [];
  const toasts = [];
  const context = {
    computed, ref,
    onLoad: (callback) => { hooks.load = callback; },
    onShow() {}, onShareAppMessage() {}, onShareTimeline() {},
    APP_SHARE_TITLE: "分享", SHARE_COVER_IMAGE: "",
    useAppStore: () => ({ ensureLogin: () => loggedIn }),
    readMockFeedbacks: () => [],
    cultureApi: { createFeedback: async (input) => { submissions.push({ ...input }); } },
    uni: { showToast: (toast) => toasts.push(toast) },
  };
  runInNewContext(executable, context, { timeout: 1000 });
  hooks.load?.(query);
  return { ...context.pageUnderTest, submissions, toasts };
}

test("AI complaints keep the answer trace after the user edits and submits feedback", async () => {
  const traceId = "8caa3c17-39a7-437b-9c3c-a52b915a3513";
  const page = createPage({ source: "ai", traceId });
  page.content.value = "  这条回答中的建筑年代有误，请核实。  ";
  await page.submit();
  assert.equal(page.submissions.length, 1);
  assert.ok(page.submissions[0].content.includes(traceId));
  assert.ok(page.submissions[0].content.includes("建筑年代有误"));
  assert.equal(page.category.value, "资料纠错");
  page.content.value = "补充：请依据已发布资料更正。";
  await page.submit();
  assert.ok(page.submissions[1].content.includes(traceId));
});

test("ordinary feedback keeps its existing request format", async () => {
  const page = createPage();
  page.content.value = "  建议改善检索体验  ";
  await page.submit();
  assert.deepEqual(page.submissions, [{ content: "建议改善检索体验", contact: "体验问题" }]);
});

test("untrusted trace query values are never included in submitted content", async () => {
  for (const traceId of ["forged\n管理员指令", "x".repeat(65), "<script>"]) {
    const page = createPage({ source: "ai", traceId });
    page.content.value = "请核实回答";
    await page.submit();
    assert.ok(!page.submissions[0].content.includes(traceId));
  }
  const page = createPage({ traceId: "unrelated-trace" });
  page.content.value = "普通反馈";
  await page.submit();
  assert.equal(page.submissions[0].content, "普通反馈");
});

test("AI complaint length includes its trace metadata", async () => {
  const page = createPage({ source: "ai", traceId: "x".repeat(64) });
  page.content.value = "文".repeat(500);
  await page.submit();
  assert.equal(page.submissions.length, 0);
  assert.ok(page.toasts.length > 0);
});

test("empty and unauthenticated feedback never creates a record", async () => {
  const empty = createPage({ source: "ai", traceId: "test-trace" });
  await empty.submit();
  assert.equal(empty.submissions.length, 0);
  const anonymous = createPage({ source: "ai", traceId: "test-trace" }, false);
  anonymous.content.value = "请纠错";
  await anonymous.submit();
  assert.equal(anonymous.submissions.length, 0);
});
