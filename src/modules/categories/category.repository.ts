import { prisma } from "@/lib/prisma";
import { activePublicJobWhere } from "@/modules/jobs/job.repository";

export const categoryRepository = {
  async findAllWithCounts() {
    const categories = await prisma.category.findMany({
      orderBy: { name: "asc" },
      include: {
        _count: {
          select: {
            jobs: {
              where: activePublicJobWhere(),
            },
          },
        },
      },
    });
    return categories;
  },

  async findAllForAdmin() {
    return prisma.category.findMany({
      orderBy: { name: "asc" },
      include: {
        _count: {
          select: { jobs: true },
        },
      },
    });
  },

  async findBySlug(slug: string) {
    return prisma.category.findUnique({ where: { slug } });
  },

  async findById(id: string) {
    return prisma.category.findUnique({ where: { id } });
  },
};
