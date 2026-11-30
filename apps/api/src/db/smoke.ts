/**
 * 数据层冒烟测试（无需任何数据库）。
 *
 *   pnpm --filter @homepage/api exec tsx src/db/smoke.ts
 *
 * 走的是与线上完全相同的 Repository 代码路径，只是把驱动换成内存实现。
 * 覆盖：CRUD、reorder、分类删除后项目置空、settings upsert。
 */
import { buildMemoryRepository } from "./memory-repo";

const repo = buildMemoryRepository();

const stamp = () => new Date().toISOString();
const results: string[] = [];

function check(name: string, ok: boolean, detail?: unknown) {
  results.push(`${ok ? "PASS" : "FAIL"}  ${name}`);
  if (!ok) {
    console.error(`FAIL ${name}`, detail);
    process.exitCode = 1;
  }
}

async function main() {
  // categories
  const cat = {
    id: "c1",
    name: "工具",
    nameEn: "Tools",
    icon: "link",
    sort: 0,
    createdAt: stamp(),
    updatedAt: stamp(),
  };
  await repo.categories.create(cat);
  const cats = await repo.categories.list();
  check("category create + list", cats.length === 1 && cats[0].name === "工具", cats);

  // projects（含 tags 数组、featured 布尔、可空 categoryId）
  const project = {
    id: "p1",
    name: "主页",
    nameEn: "Homepage",
    description: "个人主页",
    descriptionEn: "Personal homepage",
    url: "https://example.com",
    repo: null,
    icon: "",
    tags: ["vue", "hono"],
    featured: true,
    categoryId: "c1",
    sort: 0,
    createdAt: stamp(),
    updatedAt: stamp(),
  };
  await repo.projects.create(project);
  const loaded = await repo.projects.get("p1");
  check("project json field round-trip", Array.isArray(loaded?.tags) && loaded.tags[1] === "hono", loaded);
  check("project bool field round-trip", loaded?.featured === true, loaded);
  check("project nullable field", loaded?.repo === null, loaded);

  // update 整行覆盖
  if (loaded) {
    await repo.projects.update({ ...loaded, name: "改名", tags: ["a"], featured: false });
  }
  const updated = await repo.projects.get("p1");
  check("project update", updated?.name === "改名" && updated.tags.length === 1, updated);
  check("project update bool", updated?.featured === false, updated);

  // reorder
  await repo.projects.create({ ...project, id: "p2", name: "第二个", sort: 5 });
  await repo.projects.reorder(["p2", "p1"]);
  const ordered = await repo.projects.list();
  check("reorder", ordered[0].id === "p2" && ordered[1].id === "p1", ordered.map((r) => [r.id, r.sort]));

  // 分类删除 → 项目置空
  await repo.categories.remove("c1");
  await repo.projects.clearCategory("c1");
  const cleared = await repo.projects.get("p1");
  check("clearCategory", cleared?.categoryId === null, cleared);

  // settings upsert
  await repo.settings.set([
    ["siteName", "阿柒主页"],
    ["musicEnabled", false],
    ["typing", ["a", "b"]],
  ]);
  await repo.settings.set([["siteName", "改名后"]]);
  const settings = await repo.settings.getAll();
  check("settings upsert", settings.siteName === "改名后", settings);
  check("settings bool", settings.musicEnabled === false, settings);
  check("settings array", Array.isArray(settings.typing) && settings.typing.length === 2, settings);

  // delete
  const removed = await repo.projects.remove("p2");
  const removedAgain = await repo.projects.remove("p2");
  check("delete", removed === true && removedAgain === false);

  // socials / tracks 走同一套 CRUD，抽一个验证
  await repo.socials.create({
    id: "s1",
    label: "GitHub",
    labelEn: "",
    url: "https://github.com/x",
    icon: "github",
    sort: 0,
    createdAt: stamp(),
    updatedAt: stamp(),
  });
  await repo.tracks.create({
    id: "t1",
    name: "歌",
    artist: "人",
    url: "https://example.com/a.mp3",
    cover: "",
    sort: 0,
    createdAt: stamp(),
    updatedAt: stamp(),
  });
  check("socials list", (await repo.socials.list()).length === 1);
  check("tracks list", (await repo.tracks.list()).length === 1);

  console.log(results.join("\n"));
  console.log(`\n${results.filter((r) => r.startsWith("PASS")).length}/${results.length} passed`);
}

void main();
