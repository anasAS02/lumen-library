import { PrismaClient } from '@prisma/client';
import data from './library.json';

const prisma = new PrismaClient();

async function main() {
  for (const [sortOrder, s] of data.sections.entries()) {
    const section = await prisma.section.upsert({
      where: { slug: s.slug },
      update: { name: s.name, tagline: s.tagline, hue: s.hue, sortOrder },
      create: { slug: s.slug, name: s.name, tagline: s.tagline, hue: s.hue, sortOrder },
    });

    for (const b of s.books) {
      const fields = {
        title: b.title,
        author: b.author,
        authorYears: b.authorYears,
        authorBio: b.authorBio,
        year: b.year,
        yearLabel: b.yearLabel,
        language: b.language,
        tagline: b.tagline,
        summary: b.summary,
        themes: b.themes,
        whyRead: b.whyRead,
        excerpt: b.excerpt ?? null,
        position: b.position,
        sectionId: section.id,
      };
      await prisma.book.upsert({ where: { slug: b.slug }, update: fields, create: { slug: b.slug, ...fields } });
    }
  }
  const [sections, books] = await Promise.all([prisma.section.count(), prisma.book.count()]);
  console.log(`Seeded ${sections} sections and ${books} books.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
