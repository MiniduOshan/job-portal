import { prisma } from "@/lib/prisma";
import { activePublicJobWhere } from "@/modules/jobs/job.repository";

export const companyRepository = {
  async findAllPublic() {
    return prisma.company.findMany({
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
  },

  async findAllAdmin() {
    return prisma.company.findMany({
      orderBy: { name: "asc" },
      include: {
        _count: {
          select: { jobs: true },
        },
      },
    });
  },

  async findBySlug(slug: string) {
    return prisma.company.findUnique({ where: { slug } });
  },

  async findById(id: string) {
    return prisma.company.findUnique({ where: { id } });
  },
};
