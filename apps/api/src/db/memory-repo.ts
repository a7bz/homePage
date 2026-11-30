import type { Category, Project, Settings, SocialLink, Track } from "@homepage/shared";
import type {
  CrudRepository,
  ProjectRepository,
  Repository,
  SettingsRepository,
} from "./types";

/**
 * 内存版 Repository：不解析 SQL，直接用数组存数据。
 *
 * 用途：
 * - 本地零配置跑起来（`DB_DRIVER=memory`）
 * - CI / 预览环境冒烟测试
 *
 * 数据不持久化，重启即清空；多实例之间也不共享。
 */

type Identified = { id: string; sort: number };

function makeCrud<T extends Identified>(seed: T[] = []): CrudRepository<T> {
  let rows: T[] = [...seed];

  return {
    async list() {
      return [...rows].sort((a, b) => a.sort - b.sort);
    },
    async get(id) {
      return rows.find((row) => row.id === id) ?? null;
    },
    async create(row) {
      rows.push({ ...row });
      return row;
    },
    async update(row) {
      const index = rows.findIndex((item) => item.id === row.id);
      if (index === -1) rows.push({ ...row });
      else rows[index] = { ...row };
      return row;
    },
    async remove(id) {
      const before = rows.length;
      rows = rows.filter((row) => row.id !== id);
      return rows.length !== before;
    },
    async reorder(ids) {
      const stamp = new Date().toISOString();
      ids.forEach((id, index) => {
        const row = rows.find((item) => item.id === id);
        if (row) {
          row.sort = index;
          Object.assign(row, { updatedAt: stamp });
        }
      });
    },
  };
}

function makeSettings(seed: Partial<Settings> = {}): SettingsRepository {
  let store: Record<string, unknown> = { ...seed };

  return {
    async getAll() {
      return { ...store } as Partial<Settings>;
    },
    async set(entries) {
      for (const [key, value] of entries) store[key] = value;
    },
  };
}

export function buildMemoryRepository(seed?: {
  projects?: Project[];
  categories?: Category[];
  socials?: SocialLink[];
  tracks?: Track[];
  settings?: Partial<Settings>;
}): Repository {
  const projects = makeCrud<Project>(seed?.projects);

  const projectRepo: ProjectRepository = {
    ...projects,
    async clearCategory(categoryId) {
      const rows = await projects.list();
      for (const row of rows) {
        if (row.categoryId !== categoryId) continue;
        await projects.update({ ...row, categoryId: null, updatedAt: new Date().toISOString() });
      }
    },
  };

  return {
    driver: "memory",
    projects: projectRepo,
    categories: makeCrud<Category>(seed?.categories),
    socials: makeCrud<SocialLink>(seed?.socials),
    tracks: makeCrud<Track>(seed?.tracks),
    settings: makeSettings(seed?.settings),
  };
}
