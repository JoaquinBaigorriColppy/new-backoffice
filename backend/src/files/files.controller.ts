import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { FileInterceptor } from '@nestjs/platform-express';
import { FilesService } from './files.service';

@Controller('files')
@UseGuards(AuthGuard('jwt'))
export class FilesController {
  constructor(private readonly filesService: FilesService) {}

  @Get('agip/last')
  agipLast() {
    return this.filesService.agipLastUpload();
  }

  @Post('agip/import')
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(FileInterceptor('file'))
  agipImport(@UploadedFile() file: Express.Multer.File) {
    return this.filesService.agipImport(file);
  }

  @Get('inflation')
  inflationList() {
    return this.filesService.inflationList();
  }

  @Post('inflation')
  @HttpCode(HttpStatus.CREATED)
  inflationCreate(@Body() body: { periodo: string; indice: number }) {
    return this.filesService.inflationCreate(body.periodo, body.indice);
  }
}
