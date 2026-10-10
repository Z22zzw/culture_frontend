import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { runInNewContext } from "node:vm";
import { parse } from "@vue/compiler-sfc";
import ts from "typescript";
import { computed, ref } from "vue";

const source = await readFile(new URL("../src/pages/assistant/index.vue", import.meta.url), "utf8");
let script = parse(source).descriptor.scriptSetup.content;
const syntax = ts.createSourceFile("assistant.ts", script, ts.ScriptTarget.Latest, true);
for (const statement of [...syntax.statements].reverse()) {
  if (ts.isImportDeclaration(statement)) script = script.slice(0, statement.getFullStart()) + script.slice(statement.end);
}
const executable = ts.transpileModule(script + "\nglobalThis.pageUnderTest = { messages, send };", {
  compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS },
}).outputText;

function createPage(response) {
  const requests = [];
  const context = {
    computed, ref, nextTick: () => Promise.resolve(), onUnload() {}, onBackPress() {},
    useAppStore: () => ({ ensureLogin: () => true }), aiAssets: {}, openPage() {},
    cultureApi: { chatWithAssistant: async (input) => { requests.push(input); return response; } },
  };
  runInNewContext(executable, context, { timeout: 1000 });
  return { ...context.pageUnderTest, requests };
}

test("long Unicode replies remain visible while outgoing history meets the API limit", async () => {
  const answer = "🙂".repeat(2500);
  const page = createPage({ answer, outputStatus: "pass" });
  await page.send("你好");
  await page.send("继续介绍");
  assert.equal(page.messages.value[1].content, answer);
  assert.ok(page.requests[1].messages.every((item) => Array.from(item.content).length <= 2000));
  const previousAnswer = page.requests[1].messages.find((item) => item.role === "assistant");
  assert.equal(previousAnswer.content, "🙂".repeat(2000));
});

test("history excludes empty entries and stays within six messages", async () => {
  const page = createPage({ answer: "公开常识", outputStatus: "pass" });
  for (let i = 0; i < 8; i++) page.messages.value.push({ role: i % 2 ? "assistant" : "user", content: i === 7 ? "  " : `第${i}条` });
  await page.send("后续问题");
  const history = page.requests[0].messages;
  assert.ok(history.length <= 6);
  assert.ok(history.every((item) => item.content.trim().length > 0));
  assert.ok(history.every((item) => item.role === "user" || item.role === "assistant"));
  assert.equal(page.requests[0].message, "后续问题");
});

test("non-pass answers keep their trace and never display the raw model content", async () => {
  for (const outputStatus of ["block", "manual_review", "failed"]) {
    const page = createPage({ answer: "原始答案不应展示", outputStatus, traceId: "test-trace" });
    await page.send("你好");
    assert.ok(!page.messages.value[1].content.includes("原始答案"));
    assert.equal(page.messages.value[1].traceId, "test-trace");
  }
});
