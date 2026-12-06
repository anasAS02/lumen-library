import { Module } from '@nestjs/common';
import { SectionsModule } from '../sections/sections.module';
import { LibraryController } from './library.controller';

@Module({ imports: [SectionsModule], controllers: [LibraryController] })
export class LibraryModule {}
