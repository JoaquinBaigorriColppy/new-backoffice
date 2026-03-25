import {
  Controller,
  Post,
  Get,
  Body,
  UseGuards,
  Request,
  Put,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import type { User } from '../users/user.entity';

interface AuthRequest extends Request {
  user: User;
}

@Controller()
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly usersService: UsersService,
  ) {}

  @Post('auth/login')
  @HttpCode(HttpStatus.OK)
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Post('auth/register')
  @HttpCode(HttpStatus.CREATED)
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('auth/refresh')
  @HttpCode(HttpStatus.OK)
  refresh(@Body('refresh_token') refreshToken: string) {
    return this.authService.refreshToken(refreshToken);
  }

  @Get('auth/logout')
  @UseGuards(AuthGuard('jwt'))
  logout() {
    return { message: 'Sesión cerrada correctamente' };
  }

  @Get('profile')
  @UseGuards(AuthGuard('jwt'))
  getProfile(@Request() req: AuthRequest) {
    return this.authService.getProfile(req.user);
  }

  @Get('profile/permissions')
  @UseGuards(AuthGuard('jwt'))
  getPermissions(@Request() req: AuthRequest) {
    return this.authService.getPermissions(req.user);
  }

  @Put('profile')
  @UseGuards(AuthGuard('jwt'))
  async updateProfile(
    @Request() req: AuthRequest,
    @Body()
    body: {
      name?: string;
      username?: string;
      email?: string;
      colppy_user_id?: number;
      password?: string;
    },
  ) {
    const updated = await this.usersService.updateProfile(req.user.id, body);
    return this.authService.getProfile(updated);
  }
}
