import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";
import { categoryFormSchema, type CategoryFormInput } from "./category.schema";
import { categoryRepository } from "./category.repository";

async function ensureUniqueCategorySlug(base: string, excludeId?: string): Promise<string> {
  const normalized = slugify(base) || `category-${Date.now()}`;
  let candidate = normalized;
  let counter = 1;
  while (true) {
    const existing = await prisma.category.findFirst({
      where: { slug: candidate, ...(excludeId ? { id: { not: excludeId } } : {}) },
      select: { id: true },
    });
    if (!existing) return candidate;
    counter += 1;
    candidate = `${normalized}-${counter}`;
  }
}

export const categoryService = {
  listPublic() {
    return categoryRepository.findAllWithCounts();
  },

  listAdmin() {
    return categoryRepository.findAllForAdmin();
  },

  getBySlug(slug: string) {
    return categoryRepository.findBySlug(slug);
  },

  async create(input: CategoryFormInput) {
    const data = categoryFormSchema.parse(input);
    const slug = await ensureUniqueCategorySlug(data.slug || data.name);
    return prisma.category.create({
      data: {
        name: data.name,
        slug,
        description: data.description || null,
      },
    });
  },

  async update(id: string, input: CategoryFormInput) {
    const data = categoryFormSchema.parse(input);
    const slug = await ensureUniqueCategorySlug(data.slug || data.name, id);
    return prisma.category.update({
      where: { id },
      data: {
        name: data.name,
        slug,
        description: data.description || null,
      },
    });
  },

  async remove(id: string) {
    const jobCount = await prisma.job.count({ where: { categoryId: id } });
    if (jobCount > 0) {
      throw new Error(
        `Cannot delete this category because ${jobCount} job(s) are assigned to it. Reassign or remove those jobs first.`
      );
    }
    return prisma.category.delete({ where: { id } });
  },
};
