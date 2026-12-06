import { Controller, Get, Param, Query } from '@nestjs/common';
import { BooksService } from './books.service';

@Controller('books')
export class BooksController {
  constructor(private readonly books: BooksService) {}

  @Get()
  list(@Query('q') q?: string, @Query('section') section?: string) {
    return this.books.list({ q, section });
  }

  @Get(':slug')
  one(@Param('slug') slug: string) {
    return this.books.bySlug(slug);
  }
}
