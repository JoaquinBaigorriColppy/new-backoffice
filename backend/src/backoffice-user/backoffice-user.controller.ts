import {
  Controller, Get, Post, Put, Delete, Body, Param, Query,
  UseGuards, ParseIntPipe, DefaultValuePipe, HttpCode, HttpStatus,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { BackofficeUserService } from './backoffice-user.service';

@Controller('user')
@UseGuards(AuthGuard('jwt'))
export class BackofficeUserController {
  constructor(private readonly svc: BackofficeUserService) {}

  @Get()
  list(
    @Query('search') search = '',
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ) {
    return this.svc.list(search, page, limit);
  }

  @Get('register/roles')
  getRoles() {
    return this.svc.getRoles();
  }

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  create(@Body() body: {
    name: string;
    username: string;
    email: string;
    password: string;
    colppy_user_id?: number;
    roles: number[];
  }) {
    return this.svc.create(body);
  }

  @Put(':id/update')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: {
      name?: string;
      username?: string;
      email?: string;
      password?: string;
      colppy_user_id?: number;
      roles?: number[];
    },
  ) {
    return this.svc.update(id, body);
  }

  @Delete(':id/delete')
  @HttpCode(HttpStatus.OK)
  delete(@Param('id', ParseIntPipe) id: number) {
    return this.svc.delete(id);
  }
}
