import { NotFoundException } from '@nestjs/common';
import { MeService } from './me.service';

const VISITOR = '5f0c2a52-1d0e-4b50-9f58-6a3c9b0f1a11';

function setup(bookExists = true) {
  const prisma = {
    visitor: { upsert: jest.fn().mockResolvedValue({}) },
    book: { findUnique: jest.fn().mockResolvedValue(bookExists ? { id: 7 } : null) },
    favorite: { upsert: jest.fn(), deleteMany: jest.fn(), findMany: jest.fn().mockResolvedValue([{ book: { slug: 'dune' } }]) },
    progress: { upsert: jest.fn(), findMany: jest.fn().mockResolvedValue([{ page: 3, book: { slug: 'dune' } }]) },
    note: { upsert: jest.fn(), deleteMany: jest.fn(), findMany: jest.fn().mockResolvedValue([{ text: 'hi', book: { slug: 'dune' } }]) },
  };
  return { prisma, service: new MeService(prisma as never) };
}

describe('MeService', () => {
  it('adds and removes favorites', async () => {
    const { prisma, service } = setup();
    await service.setFavorite(VISITOR, 'dune', true);
    expect(prisma.favorite.upsert).toHaveBeenCalled();
    await service.setFavorite(VISITOR, 'dune', false);
    expect(prisma.favorite.deleteMany).toHaveBeenCalledWith({ where: { visitorId: VISITOR, bookId: 7 } });
  });

  it('rejects unknown books before touching visitor data', async () => {
    const { prisma, service } = setup(false);
    await expect(service.setFavorite(VISITOR, 'nope', true)).rejects.toBeInstanceOf(NotFoundException);
    expect(prisma.visitor.upsert).not.toHaveBeenCalled();
  });

  it('deletes the note when the text is blank and trims otherwise', async () => {
    const { prisma, service } = setup();
    await service.setNote(VISITOR, 'dune', '   ');
    expect(prisma.note.deleteMany).toHaveBeenCalled();
    await service.setNote(VISITOR, 'dune', '  great  ');
    expect(prisma.note.upsert).toHaveBeenCalledWith(expect.objectContaining({ update: { text: 'great' } }));
  });

  it('maps rows to a slug-keyed state', async () => {
    const { service } = setup();
    await expect(service.getState(VISITOR)).resolves.toEqual({
      favorites: ['dune'],
      progress: { dune: 3 },
      notes: { dune: 'hi' },
    });
  });
});
