import { NotFoundException } from '@nestjs/common';
import { BooksService } from './books.service';

function setup() {
  const prisma = { book: { findMany: jest.fn().mockResolvedValue([]), findUnique: jest.fn() } };
  return { prisma, service: new BooksService(prisma as never) };
}

describe('BooksService', () => {
  it('lists everything in shelf order when there is no filter', async () => {
    const { prisma, service } = setup();
    await service.list();
    expect(prisma.book.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: {}, orderBy: [{ sectionId: 'asc' }, { position: 'asc' }] }),
    );
  });

  it('searches title, author and tagline case-insensitively and filters by section', async () => {
    const { prisma, service } = setup();
    await service.list({ q: '  dune ', section: 'scifi' });
    const arg = prisma.book.findMany.mock.calls[0][0];
    expect(arg.where.section).toEqual({ slug: 'scifi' });
    expect(arg.where.OR[0]).toEqual({ title: { contains: 'dune', mode: 'insensitive' } });
    expect(arg.where.OR).toHaveLength(4);
  });

  it('throws NotFound for an unknown slug', async () => {
    const { prisma, service } = setup();
    prisma.book.findUnique.mockResolvedValue(null);
    await expect(service.bySlug('nope')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('returns the book when it exists', async () => {
    const { prisma, service } = setup();
    prisma.book.findUnique.mockResolvedValue({ slug: 'dune' });
    await expect(service.bySlug('dune')).resolves.toEqual({ slug: 'dune' });
  });
});
