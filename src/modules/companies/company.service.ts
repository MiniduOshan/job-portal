import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";
import { companyFormSchema, type CompanyFormInput } from "./company.schema";
import { companyRepository } from "./company.repository";

async function ensureUniqueCompanySlug(base: string, excludeId?: string): Promise<string> {
  const normalized = slugify(base) || `company-${Date.now()}`;
  let candidate = normalized;
  let counter = 1;
  while (true) {
    const existing = await prisma.company.findFirst({
      where: { slug: candidate, ...(excludeId ? { id: { not: excludeId } } : {}) },
      select: { id: true },
    });
    if (!existing) return candidate;
    counter += 1;
    candidate = `${normalized}-${counter}`;
  }
}

export const companyService = {
  listPublic() {
    return companyRepository.findAllPublic();
  },

  listAdmin() {
    return companyRepository.findAllAdmin();
  },

  getBySlug(slug: string) {
    return companyRepository.findBySlug(slug);
  },

  async create(input: CompanyFormInput) {
    const data = companyFormSchema.parse(input);
    const slug = await ensureUniqueCompanySlug(data.slug || data.name);
    return prisma.company.create({
      data: {
        name: data.name,
        slug,
        website: data.website || null,
        location: data.location || null,
        description: data.description || null,
        logo: data.logo || null,
      },
    });
  },

  async update(id: string, input: CompanyFormInput) {
    const data = companyFormSchema.parse(input);
    const slug = await ensureUniqueCompanySlug(data.slug || data.name, id);
    return prisma.company.update({
      where: { id },
      data: {
        name: data.name,
        slug,
        website: data.website || null,
        location: data.location || null,
        description: data.description || null,
        logo: data.logo || null,
      },
    });
  },

  async remove(id: string) {
    // Jobs reference Company with onDelete: SetNull, so deleting a company safely detaches it.
    return prisma.company.delete({ where: { id } });
  },
};
