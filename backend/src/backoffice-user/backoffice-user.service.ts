import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcryptjs';

export interface BackofficeUserRow {
  id: number;
  colppy_user_id: number;
  name: string;
  username: string;
  email: string;
  rolename: string | null;
  roles: number[];
}

@Injectable()
export class BackofficeUserService {
  constructor(
    @InjectDataSource()
    private readonly ds: DataSource,
  ) {}

  async list(search: string, page: number, limit: number) {
    const offset = (page - 1) * limit;
    const like = `%${search}%`;

    const [rows, [{ total }]] = await Promise.all([
      this.ds.query<BackofficeUserRow[]>(
        `SELECT u.id, u.colppy_user_id, u.name, u.username, u.email,
                r.name AS rolename,
                COALESCE(GROUP_CONCAT(mhr.role_id ORDER BY mhr.role_id), '') AS role_ids
         FROM users u
         LEFT JOIN model_has_roles mhr ON mhr.model_id = u.id AND mhr.model_type = 'App\\\\User'
         LEFT JOIN roles r ON r.id = mhr.role_id
         WHERE u.deleted_at IS NULL
           AND (u.id LIKE ? OR u.name LIKE ? OR u.username LIKE ? OR u.email LIKE ?)
         GROUP BY u.id
         ORDER BY u.name ASC
         LIMIT ? OFFSET ?`,
        [like, like, like, like, limit, offset],
      ),
      this.ds.query<[{ total: number }]>(
        `SELECT COUNT(*) AS total FROM users u WHERE u.deleted_at IS NULL
         AND (u.id LIKE ? OR u.name LIKE ? OR u.username LIKE ? OR u.email LIKE ?)`,
        [like, like, like, like],
      ),
    ]);

    const data = rows.map((r) => ({
      ...r,
      roles: r['role_ids']
        ? String(r['role_ids'])
            .split(',')
            .filter(Boolean)
            .map(Number)
        : [],
    }));

    return {
      data,
      current_page: page,
      last_page: Math.ceil(total / limit),
      total,
      per_page: limit,
    };
  }

  async getRoles() {
    return this.ds.query<{ id: number; name: string }[]>(
      'SELECT id, name FROM roles ORDER BY name ASC',
    );
  }

  async create(data: {
    name: string;
    username: string;
    email: string;
    password: string;
    colppy_user_id?: number;
    roles: number[];
  }) {
    const hashed = await bcrypt.hash(data.password, 10);
    const result = await this.ds.query(
      `INSERT INTO users (name, username, email, password, colppy_user_id, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, NOW(), NOW())`,
      [data.name, data.username, data.email, hashed, data.colppy_user_id ?? 0],
    );
    const userId = result.insertId;
    await this.syncRoles(userId, data.roles);
    return { id: userId };
  }

  async update(
    id: number,
    data: {
      name?: string;
      username?: string;
      email?: string;
      password?: string;
      colppy_user_id?: number;
      roles?: number[];
    },
  ) {
    const fields: string[] = [];
    const values: unknown[] = [];

    if (data.name !== undefined) { fields.push('name = ?'); values.push(data.name); }
    if (data.username !== undefined) { fields.push('username = ?'); values.push(data.username); }
    if (data.email !== undefined) { fields.push('email = ?'); values.push(data.email); }
    if (data.colppy_user_id !== undefined) { fields.push('colppy_user_id = ?'); values.push(data.colppy_user_id); }
    if (data.password) {
      fields.push('password = ?');
      values.push(await bcrypt.hash(data.password, 10));
    }

    if (fields.length) {
      fields.push('updated_at = NOW()');
      await this.ds.query(
        `UPDATE users SET ${fields.join(', ')} WHERE id = ?`,
        [...values, id],
      );
    }

    if (data.roles !== undefined) {
      await this.syncRoles(id, data.roles);
    }
  }

  async delete(id: number) {
    const [user] = await this.ds.query('SELECT id FROM users WHERE id = ? AND deleted_at IS NULL', [id]);
    if (!user) throw new NotFoundException('Usuario no encontrado');
    await this.ds.query('UPDATE users SET deleted_at = NOW() WHERE id = ?', [id]);
  }

  private async syncRoles(userId: number, roleIds: number[]) {
    await this.ds.query(
      `DELETE FROM model_has_roles WHERE model_id = ? AND model_type = 'App\\\\User'`,
      [userId],
    );
    for (const roleId of roleIds) {
      await this.ds.query(
        `INSERT INTO model_has_roles (role_id, model_type, model_id) VALUES (?, 'App\\\\User', ?)`,
        [roleId, userId],
      );
    }
  }
}
