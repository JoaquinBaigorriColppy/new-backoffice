import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MulterModule } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { FilesService } from './files.service';
import { FilesController } from './files.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([], 'colppy'),
    MulterModule.register({ storage: memoryStorage() }),
  ],
  controllers: [FilesController],
  providers: [FilesService],
})
export class FilesModule {}
