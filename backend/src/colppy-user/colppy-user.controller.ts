import {
  Controller, Get, Post, Put, Body, Param, Query,
  UseGuards, ParseIntPipe, DefaultValuePipe, HttpCode, HttpStatus,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ColppyUserService } from './colppy-user.service';

@Controller('colppy-user')
@UseGuards(AuthGuard('jwt'))
export class ColppyUserController {
  constructor(private readonly svc: ColppyUserService) {}

  @Get()
  list(
    @Query('search') search = '',
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ) {
    return this.svc.list(search, page, limit);
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  resetPassword(@Body('userIds') userIds: number[]) {
    return this.svc.resetPassword(userIds);
  }

  @Put('save-user-data')
  updateUser(@Body() body: {
    id: number;
    idUsuario?: string;
    nombreUsuario?: string;
    idUltimaEmpresa?: number;
    passwordExpirada?: boolean;
    usa_wizard?: boolean;
    telefono?: string;
  }) {
    return this.svc.updateUser(body);
  }

  @Get('companies-by-user/:userId')
  companiesByUser(@Param('userId', ParseIntPipe) userId: number) {
    return this.svc.companiesByUser(userId);
  }
}
