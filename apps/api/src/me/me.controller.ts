import { Body, Controller, Delete, Get, Param, Put } from '@nestjs/common';
import { NoteDto, ProgressDto } from './me.dto';
import { MeService } from './me.service';
import { VisitorId } from './visitor-id.decorator';

@Controller('me')
export class MeController {
  constructor(private readonly me: MeService) {}

  @Get('state')
  state(@VisitorId() visitorId: string) {
    return this.me.getState(visitorId);
  }

  @Put('favorites/:slug')
  addFavorite(@VisitorId() visitorId: string, @Param('slug') slug: string) {
    return this.me.setFavorite(visitorId, slug, true);
  }

  @Delete('favorites/:slug')
  removeFavorite(@VisitorId() visitorId: string, @Param('slug') slug: string) {
    return this.me.setFavorite(visitorId, slug, false);
  }

  @Put('progress/:slug')
  progress(@VisitorId() visitorId: string, @Param('slug') slug: string, @Body() dto: ProgressDto) {
    return this.me.setProgress(visitorId, slug, dto.page);
  }

  @Put('notes/:slug')
  note(@VisitorId() visitorId: string, @Param('slug') slug: string, @Body() dto: NoteDto) {
    return this.me.setNote(visitorId, slug, dto.text);
  }
}
