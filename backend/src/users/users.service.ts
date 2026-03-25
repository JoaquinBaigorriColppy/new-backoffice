import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository, InjectDataSource } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User } from './user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  async findByUsername(username: string): Promise<User | null> {
    return this.userRepo
      .createQueryBuilder('user')
      .addSelect('user.password')
      .where('user.username = :username OR user.email = :username', { username })
      .getOne();
  }

  async findById(id: number): Promise<User> {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('Usuario no encontrado');
    return user;
  }

  async create(data: {
    name: string;
    username: string;
    email: string;
    password: string;
    colppy_user_id?: number;
  }): Promise<User> {
    const hashed = await bcrypt.hash(data.password, 10);
    const user = this.userRepo.create({
      name: data.name,
      username: data.username,
      email: data.email,
      password: hashed,
      colppy_user_id: data.colppy_user_id ?? 0,
    });
    return this.userRepo.save(user);
  }

  async updateProfile(
    id: number,
    data: Partial<Pick<User, 'name' | 'username' | 'email' | 'colppy_user_id'>> & {
      password?: string;
    },
  ): Promise<User> {
    const user = await this.findById(id);
    Object.assign(user, {
      name: data.name ?? user.name,
      username: data.username ?? user.username,
      email: data.email ?? user.email,
      colppy_user_id: data.colppy_user_id ?? user.colppy_user_id,
    });
    if (data.password) {
      user.password = await bcrypt.hash(data.password, 10);
    }
    return this.userRepo.save(user);
  }

  async validatePassword(user: User, password: string): Promise<boolean> {
    return bcrypt.compare(password, user.password);
  }

  async getPermissions(userId: number): Promise<Record<string, string[]>> {
    // Query Spatie permission tables: permissions via role, and direct permissions
    // Use driver-appropriate placeholders (MySQL: ?, PostgreSQL: $1)
    const isPostgres = this.dataSource.options.type === 'postgres';
    const p1 = isPostgres ? '$1' : '?';
    const p2 = isPostgres ? '$2' : '?';
    const p3 = isPostgres ? '$3' : '?';
    const p4 = isPostgres ? '$4' : '?';

    const rows: { name: string }[] = await this.dataSource.query(
      `SELECT p.name FROM permissions p
       JOIN role_has_permissions rhp ON rhp.permission_id = p.id
       JOIN model_has_roles mhr ON mhr.role_id = rhp.role_id
       WHERE mhr.model_type LIKE ${p1} AND mhr.model_id = ${p2}
       UNION
       SELECT p.name FROM permissions p
       JOIN model_has_permissions mhp ON mhp.permission_id = p.id
       WHERE mhp.model_type LIKE ${p3} AND mhp.model_id = ${p4}`,
      ['%User', userId, '%User', userId],
    );

    // Convert "module.permission" → { module: ['permission', ...] }
    // Normalize module names: colppy_user → colppy-user (match frontend can() calls)
    const result: Record<string, string[]> = {};
    for (const { name } of rows) {
      const dot = name.indexOf('.');
      if (dot === -1) continue;
      const module = name.slice(0, dot).replace(/_/g, '-');
      const permission = name.slice(dot + 1);
      (result[module] ??= []).push(permission);
    }
    return result;
  }
}
