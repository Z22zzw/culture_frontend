import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { runInNewContext } from "node:vm";
import { parse } from "@vue/compiler-sfc";
import ts from "typescript";
import { computed, reactive, ref } from "vue";

// Execute the page's actual setup and lifecycle handlers with controlled API responses.
const source = await readFile(new URL("../src/pages/building/list.vue", import.meta.url), "utf8");
let script = parse(source).descriptor.scriptSetup.content;
const syntax = ts.createSourceFile("building-list.ts", script, ts.ScriptTarget.Latest, true);
for (const statement of [...syntax.statements].reverse()) {
  if (ts.isImportDeclaration(statement)) {
    script = script.slice(0, statement.getFullStart()) + script.slice(statement.end);
  }
}
const executable = ts.transpileModule(script + "\nglobalThis.pageUnderTest = { list, page, total, hasMore, loading, loadingMore, error, filters, sort, load, cycleSort };", {
  compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS },
}).outputText;

function createPage(getBuildings, sort = "default") {
  const hooks = {};
  const calls = [];
  const toasts = [];
  const context = {
    computed, reactive, ref,
    cultureApi: { getBuildings(params) { calls.push({ ...params }); return getBuildings(params); } },
    regionOptions: () => [],
    allRegionOption: () => ({ name: "全部", code: "" }),
    buildingSectionLabels: { display: "数字展示", archive: "数字档案", restoration: "数智修复" },
    normalizeBuildingSection: (section) => section || "display",
    onLoad: (callback) => { hooks.load = callback; },
    onShow: (callback) => { hooks.show = callback; },
    onReachBottom: (callback) => { hooks.bottom = callback; },
    onShareAppMessage() {}, onShareTimeline() {},
    uni: { showToast: (toast) => toasts.push(toast) },
  };
  runInNewContext(executable, context, { timeout: 1000 });
  hooks.load({ sort });
  return { ...context.pageUnderTest, hooks, calls, toasts };
}

function deferred() {
  let resolve, reject;
  const promise = new Promise((res, rej) => { resolve = res; reject = rej; });
  return { promise, resolve, reject };
}

const building = (id, year = 1900, sortWeight = 0) => ({ id, year, sortWeight, name: `建筑${id}` });
const response = (list, total = 60) => ({ list, total });
const ids = (page) => Array.from(page.list.value, (item) => item.id);

for (const sort of ["default", "yearDesc", "hot"]) {
  test(`scrolling appends below existing buildings in ${sort} order`, async () => {
    const first = [building(60, 1950, 60), building(40, 1940, 40)];
    const next = [building(20, 2020, 100), building(10, 1990, 90)];
    const page = createPage(({ page }) => Promise.resolve(response(page === 1 ? first : next)), sort);
    await page.load();
    const prefix = ids(page);
    await page.hooks.bottom();
    assert.deepEqual(ids(page), [...prefix, 20, 10]);
    assert.deepEqual(page.calls.map((call) => call.page), [1, 2]);
  });
}

test("returning from details preserves the loaded pages", async () => {
  const page = createPage(({ page }) => Promise.resolve(response([building(page === 1 ? 40 : 20)])));
  page.hooks.show();
  await new Promise(setImmediate);
  await page.hooks.bottom();
  page.hooks.show();
  assert.deepEqual(ids(page), [40, 20]);
  assert.deepEqual(page.calls.map((call) => call.page), [1, 2]);
});

test("overlapping pages and repeated records never duplicate a building", async () => {
  const page = createPage(({ page }) => Promise.resolve(response(page === 1
    ? [building(40), building(60)]
    : [building(60), building(20), building(20), building(10)])));
  await page.load();
  await page.hooks.bottom();
  assert.deepEqual(ids(page), [40, 60, 20, 10]);
});

test("repeated bottom events share one pending next-page request", async () => {
  const next = deferred();
  const page = createPage(({ page }) => page === 1 ? Promise.resolve(response([building(40)])) : next.promise);
  await page.load();
  const pending = page.hooks.bottom();
  await page.hooks.bottom();
  await page.hooks.bottom();
  assert.deepEqual(page.calls.map((call) => call.page), [1, 2]);
  next.resolve(response([building(20)]));
  await pending;
  assert.deepEqual(ids(page), [40, 20]);
});

for (const staleFirst of [true, false]) {
  test(`filter refresh ignores the previous page response (${staleFirst ? "old" : "new"} response first)`, async () => {
    const next = deferred();
    const fresh = deferred();
    const page = createPage(({ page, keyword }) => keyword === "新的筛选"
      ? fresh.promise
      : page === 1 ? Promise.resolve(response([building(40)])) : next.promise);
    await page.load();
    const paging = page.hooks.bottom();
    page.filters.keyword = "新的筛选";
    const refresh = page.load();
    if (staleFirst) {
      next.resolve(response([building(20)]));
      await paging;
      assert.deepEqual(ids(page), []);
      assert.equal(page.loading.value, true);
    }
    fresh.resolve(response([building(90)], 1));
    await refresh;
    if (!staleFirst) {
      next.resolve(response([building(20)]));
      await paging;
    }
    assert.deepEqual(ids(page), [90]);
    assert.equal(page.page.value, 1);
    assert.equal(page.total.value, 1);
    assert.equal(page.hasMore.value, false);
    assert.equal(page.loadingMore.value, false);
  });
}

test("a newer filter request supersedes a pending first page", async () => {
  const first = deferred();
  const page = createPage(({ keyword }) => keyword === "新的筛选"
    ? Promise.resolve(response([building(90)], 1)) : first.promise);
  const initial = page.load();
  page.filters.keyword = "新的筛选";
  await page.load();
  first.resolve(response([building(40)]));
  await initial;
  assert.deepEqual(ids(page), [90]);
  assert.equal(page.calls.length, 2);
});

test("failed pagination keeps existing buildings and retries the same page", async () => {
  let fail = true;
  const page = createPage(({ page }) => {
    if (page === 1) return Promise.resolve(response([building(40)]));
    if (fail) return Promise.reject(new Error("加载失败"));
    return Promise.resolve(response([building(20)]));
  });
  await page.load();
  await page.hooks.bottom();
  assert.deepEqual(ids(page), [40]);
  assert.equal(page.page.value, 1);
  assert.equal(page.loadingMore.value, false);
  fail = false;
  await page.hooks.bottom();
  assert.deepEqual(ids(page), [40, 20]);
  assert.deepEqual(page.calls.map((call) => call.page), [1, 2, 2]);
});

test("a page containing only overlaps does not hide later buildings", async () => {
  const page = createPage(({ page }) => Promise.resolve(response(
    page < 3 ? [building(40)] : [building(20)], 2,
  )));
  await page.load();
  await page.hooks.bottom();
  assert.equal(page.hasMore.value, true);
  await page.hooks.bottom();
  assert.deepEqual(ids(page), [40, 20]);
  assert.equal(page.hasMore.value, false);
});
