import { prisma } from "@/lib/prisma";
import { isMockMode, mockStore } from "@/lib/mock-data";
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
    if (isMockMode()) return Promise.resolve(mockStore.listCompanies(true));
    return companyRepository.findAllPublic();
  },

  listAdmin() {
    if (isMockMode()) return Promise.resolve(mockStore.listCompanies(false));
    return companyRepository.findAllAdmin();
  },

  getBySlug(slug: string) {
    if (isMockMode()) return Promise.resolve(mockStore.getCompanyBySlug(slug));
    return companyRepository.findBySlug(slug);
  },

  async create(input: CompanyFormInput) {
    const data = companyFormSchema.parse(input);
    if (isMockMode()) return mockStore.createCompany(data);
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
    if (isMockMode()) return mockStore.updateCompany(id, data);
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
    if (isMockMode()) return mockStore.deleteCompany(id);
    // Jobs reference Company with onDelete: SetNull, so deleting a company safely detaches it.
    return prisma.company.delete({ where: { id } });
  },
};
