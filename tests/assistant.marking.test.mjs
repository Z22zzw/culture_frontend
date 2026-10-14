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
const executable = ts.transpileModule(script + "\nglobalThis.pageUnderTest = { messages, send, saveAnswer: typeof saveAnswer === 'function' ? saveAnswer : undefined };", {
  compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS },
}).outputText;

function createPage(response) {
  const downloads = [], urls = [], revoked = [];
  const anchor = { click() { downloads.push(this.download); }, remove() {} };
  const context = {
    computed, ref, nextTick: () => Promise.resolve(), onUnload() {}, onBackPress() {},
    useAppStore: () => ({ ensureLogin: () => true }), aiAssets: {}, openPage() {},
    cultureApi: { chatWithAssistant: async () => response },
    Blob, URL: { createObjectURL(blob) { urls.push(blob); return 'blob:test'; }, revokeObjectURL(url) { revoked.push(url); } },
    document: { createElement() { return anchor; }, body: { appendChild() {} } },
    setTimeout(fn) { fn(); }, uni: { showToast() {} },
  };
  runInNewContext(executable, context, { timeout: 1000 });
  return { ...context.pageUnderTest, downloads, urls, revoked };
}

const markedText = { fileName: 'ai-answer.md', mediaType: 'text/markdown;charset=utf-8', content: '---\nAIGC:\n  Label: "1"\n---\n\n本回答由AI生成，仅供参考\n\n真实审核通过的文本\n' };

test('H5 saves the server-marked file without rebuilding or removing its metadata', async () => {
  const page = createPage({ answer: '真实审核通过的文本', outputStatus: 'pass', markedText });
  await page.send('你好');
  assert.equal(page.messages.value[1].markedText?.content, markedText.content);
  assert.equal(typeof page.saveAnswer, 'function');
  page.saveAnswer(page.messages.value[1]);
  assert.deepEqual(page.downloads, ['ai-answer.md']);
  assert.equal(await page.urls[0].text(), markedText.content);
  assert.equal(page.urls[0].type, markedText.mediaType);
  assert.deepEqual(page.revoked, ['blob:test']);
});

test('blocked and held responses cannot retain or export a raw text attachment', async () => {
  for (const outputStatus of ['block', 'manual_review', 'failed']) {
    const page = createPage({ answer: '不得外发', outputStatus, markedText });
    await page.send('你好');
    assert.equal(page.messages.value[1].markedText, undefined);
    assert.equal(typeof page.saveAnswer, 'function');
    page.saveAnswer(page.messages.value[1]);
    assert.equal(page.downloads.length, 0);
  }
});

test('older API responses preserve chat and have no unavailable download action', async () => {
  const page = createPage({ answer: '旧响应', outputStatus: 'pass' });
  await page.send('你好');
  assert.equal(page.messages.value[1].content, '旧响应');
  assert.equal(page.messages.value[1].markedText, undefined);
  assert.equal(typeof page.saveAnswer, 'function');
  page.saveAnswer(page.messages.value[1]);
  assert.equal(page.downloads.length, 0);
});
