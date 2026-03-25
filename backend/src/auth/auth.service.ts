import { Injectable, UnauthorizedException, ConflictException, InternalServerErrorException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../users/users.service';
import type { LoginDto } from './dto/login.dto';
import type { RegisterDto } from './dto/register.dto';
import type { User } from '../users/user.entity';
import { addSeconds, formatISO } from 'date-fns';

@Injectable()
export class AuthService {
  private readonly JWT_EXPIRES_IN = 3600; // 1 hour in seconds

  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async login(dto: LoginDto) {
    const user = await this.usersService.findByUsername(dto.username);
    if (!user) throw new UnauthorizedException('Credenciales no reconocidas');

    const valid = await this.usersService.validatePassword(user, dto.password);
    if (!valid) throw new UnauthorizedException('Credenciales no reconocidas');

    return this.generateTokens(user);
  }

  async register(dto: RegisterDto) {
    const existing = await this.usersService.findByUsername(dto.username);
    if (existing) {
      throw new ConflictException('El usuario o email ya existe');
    }

    try {
      const user = await this.usersService.create({
        name: dto.name,
        username: dto.username,
        email: dto.email,
        password: dto.password,
        colppy_user_id: dto.colppy_user_id,
      });
      return this.getProfile(user);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      throw new InternalServerErrorException(`DB error: ${msg}`);
    }
  }

  async refreshToken(refreshToken: string) {
    try {
      const payload = this.jwtService.verify<{ sub: number }>(refreshToken, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET', 'refresh-secret'),
      });
      const user = await this.usersService.findById(payload.sub);
      return this.generateTokens(user);
    } catch {
      throw new UnauthorizedException('Refresh token inválido o expirado');
    }
  }

  private generateTokens(user: User) {
    const payload = { sub: user.id, username: user.username };

    const access_token = this.jwtService.sign(payload, {
      expiresIn: this.JWT_EXPIRES_IN,
    });

    const refresh_token = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('JWT_REFRESH_SECRET', 'refresh-secret'),
      expiresIn: '30d',
    });

    const expiresAt = formatISO(addSeconds(new Date(), this.JWT_EXPIRES_IN));

    return {
      access_token,
      refresh_token,
      token_type: 'Bearer',
      expires_in: this.JWT_EXPIRES_IN,
      expires_at: expiresAt,
    };
  }

  getProfile(user: User) {
    return {
      id: user.id,
      name: user.name,
      username: user.username,
      email: user.email,
      colppy_user_id: user.colppy_user_id,
    };
  }

  getPermissions(user: User) {
    return this.usersService.getPermissions(user.id);
  }
}
