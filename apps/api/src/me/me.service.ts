import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export interface MyState {
  favorites: string[];
  progress: Record<string, number>;
  notes: Record<string, string>;
}

/** Favorites, reading progress and notes for an anonymous visitor (UUID from the browser). */
@Injectable()
export class MeService {
  constructor(private readonly prisma: PrismaService) {}

  private async ensureVisitor(visitorId: string) {
    await this.prisma.visitor.upsert({ where: { id: visitorId }, update: {}, create: { id: visitorId } });
  }

  private async bookId(slug: string): Promise<number> {
    const book = await this.prisma.book.findUnique({ where: { slug }, select: { id: true } });
    if (!book) throw new NotFoundException(`Book "${slug}" not found`);
    return book.id;
  }

  async getState(visitorId: string): Promise<MyState> {
    const [favorites, progress, notes] = await Promise.all([
      this.prisma.favorite.findMany({ where: { visitorId }, include: { book: { select: { slug: true } } } }),
      this.prisma.progress.findMany({ where: { visitorId }, include: { book: { select: { slug: true } } } }),
      this.prisma.note.findMany({ where: { visitorId }, include: { book: { select: { slug: true } } } }),
    ]);
    return {
      favorites: favorites.map((f) => f.book.slug),
      progress: Object.fromEntries(progress.map((p) => [p.book.slug, p.page])),
      notes: Object.fromEntries(notes.map((n) => [n.book.slug, n.text])),
    };
  }

  async setFavorite(visitorId: string, slug: string, on: boolean) {
    const bookId = await this.bookId(slug);
    await this.ensureVisitor(visitorId);
    if (on) {
      await this.prisma.favorite.upsert({
        where: { visitorId_bookId: { visitorId, bookId } },
        update: {},
        create: { visitorId, bookId },
      });
    } else {
      await this.prisma.favorite.deleteMany({ where: { visitorId, bookId } });
    }
    return { slug, favorite: on };
  }

  async setProgress(visitorId: string, slug: string, page: number) {
    const bookId = await this.bookId(slug);
    await this.ensureVisitor(visitorId);
    await this.prisma.progress.upsert({
      where: { visitorId_bookId: { visitorId, bookId } },
      update: { page },
      create: { visitorId, bookId, page },
    });
    return { slug, page };
  }

  async setNote(visitorId: string, slug: string, text: string) {
    const bookId = await this.bookId(slug);
    await this.ensureVisitor(visitorId);
    const trimmed = text.trim();
    if (!trimmed) {
      await this.prisma.note.deleteMany({ where: { visitorId, bookId } });
      return { slug, text: '' };
    }
    await this.prisma.note.upsert({
      where: { visitorId_bookId: { visitorId, bookId } },
      update: { text: trimmed },
      create: { visitorId, bookId, text: trimmed },
    });
    return { slug, text: trimmed };
  }
}
