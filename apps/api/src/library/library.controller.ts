import { Controller, Get } from '@nestjs/common';
import { SectionsService } from '../sections/sections.service';

@Controller('library')
export class LibraryController {
  constructor(private readonly sections: SectionsService) {}

  @Get()
  async get() {
    return { sections: await this.sections.library() };
  }
}
