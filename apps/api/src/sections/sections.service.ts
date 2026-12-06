import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SectionsService {
  constructor(private readonly prisma: PrismaService) {}

  list() {
    return this.prisma.section.findMany({ orderBy: { sortOrder: 'asc' } });
  }

  /** Every section with its books in shelf order: what the 3D room renders. */
  library() {
    return this.prisma.section.findMany({
      orderBy: { sortOrder: 'asc' },
      include: { books: { orderBy: { position: 'asc' } } },
    });
  }
}
