import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { SectionsModule } from './sections/sections.module';
import { BooksModule } from './books/books.module';
import { LibraryModule } from './library/library.module';
import { HealthController } from './health/health.controller';
import { MeModule } from './me/me.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    SectionsModule,
    BooksModule,
    LibraryModule,
    MeModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
