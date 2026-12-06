import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

export interface BookQuery {
  q?: string;
  section?: string;
}

@Injectable()
export class BooksService {
  constructor(private readonly prisma: PrismaService) {}

  list({ q, section }: BookQuery = {}) {
    const term = q?.trim();
    const where: Prisma.BookWhereInput = {};
    if (section) where.section = { slug: section };
    if (term) {
      where.OR = [
        { title: { contains: term, mode: 'insensitive' } },
        { author: { contains: term, mode: 'insensitive' } },
        { tagline: { contains: term, mode: 'insensitive' } },
        { themes: { has: term } },
      ];
    }
    return this.prisma.book.findMany({
      where,
      orderBy: [{ sectionId: 'asc' }, { position: 'asc' }],
      include: { section: { select: { slug: true, name: true } } },
    });
  }

  async bySlug(slug: string) {
    const book = await this.prisma.book.findUnique({
      where: { slug },
      include: { section: { select: { slug: true, name: true } } },
    });
    if (!book) throw new NotFoundException(`Book "${slug}" not found`);
    return book;
  }
}
