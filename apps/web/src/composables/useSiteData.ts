import { computed } from "vue";
import { useQuery } from "@tanstack/vue-query";
import type { Category, Project, SocialLink } from "@homepage/shared";
import { api } from "../lib/api";
import { localized } from "../lib/localized";

export type ProjectGroup = {
  category: Category | null;
  items: Project[];
};

/**
 * 展示页共用的站点数据：projects / categories / socials。
 *
 * 各界面风格（neon / minimal / terminal / sunset）共用同一份 TanStack Query 缓存，
 * 只在自己的模板里决定怎么排版；`classic` 是原版布局，单独取数。
 */
export function useSiteData() {
  const projectsQuery = useQuery({ queryKey: ["projects"], queryFn: api.listProjects });
  const categoriesQuery = useQuery({ queryKey: ["categories"], queryFn: api.listCategories });
  const socialsQuery = useQuery({ queryKey: ["socials"], queryFn: api.listSocials });

  /** 精选优先，再按 sort 升序；名称/描述按当前语言解析。 */
  const projects = computed<Project[]>(() =>
    (projectsQuery.data.value ?? [])
      .slice()
      .sort((a, b) => Number(b.featured) - Number(a.featured) || a.sort - b.sort)
      .map((p) => ({
        ...p,
        name: localized(p.name, p.nameEn),
        description: localized(p.description, p.descriptionEn),
      })),
  );

  const categories = computed<Category[]>(() =>
    (categoriesQuery.data.value ?? [])
      .slice()
      .sort((a, b) => a.sort - b.sort)
      .map((c) => ({ ...c, name: localized(c.name, c.nameEn) })),
  );

  const socials = computed<SocialLink[]>(() =>
    (socialsQuery.data.value ?? [])
      .slice()
      .sort((a, b) => a.sort - b.sort)
      .map((s) => ({ ...s, label: localized(s.label, s.labelEn) })),
  );

  const grouped = computed<ProjectGroup[]>(() => {
    const groups: ProjectGroup[] = [];
    for (const cat of categories.value) {
      const items = projects.value.filter((p) => p.categoryId === cat.id);
      if (items.length) groups.push({ category: cat, items });
    }
    const uncategorized = projects.value.filter((p) => !p.categoryId);
    if (uncategorized.length) groups.push({ category: null, items: uncategorized });
    return groups;
  });

  const featured = computed(() => projects.value.filter((p) => p.featured));
  const loading = computed(() => projectsQuery.isPending.value);

  return { projects, categories, socials, grouped, featured, loading };
}