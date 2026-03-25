import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

@Injectable()
export class HistoryService {
  constructor(
    @InjectDataSource()
    private readonly ds: DataSource,
  ) {}

  async list(search: string, page: number, limit: number) {
    const offset = (page - 1) * limit;
    const like = `%${search}%`;

    const whereClause = search
      ? `WHERE usuario LIKE ? OR mail LIKE ? OR accion LIKE ? OR entorno LIKE ? OR CAST(id AS CHAR) = ?`
      : '';
    const params = search ? [like, like, like, like, search] : [];

    const [rows, countRows] = await Promise.all([
      this.ds.query(
        `SELECT id, usuario, mail, accion, entorno,
                DATE_FORMAT(created_at, '%Y-%m-%d %H:%i:%s') AS created_at
         FROM historial ${whereClause}
         ORDER BY created_at DESC
         LIMIT ? OFFSET ?`,
        [...params, limit, offset],
      ).catch(() => []),
      this.ds.query(
        `SELECT COUNT(*) AS total FROM historial ${whereClause}`,
        params,
      ).catch(() => [{ total: 0 }]),
    ]);

    const total = Number(countRows[0]?.total ?? 0);

    return {
      data: rows,
      current_page: page,
      last_page: Math.ceil(total / limit) || 1,
      total,
      per_page: limit,
    };
  }

  async findById(id: number) {
    const rows = await this.ds
      .query(
        `SELECT id, usuario, mail, accion, entorno,
                DATE_FORMAT(created_at, '%Y-%m-%d %H:%i:%s') AS created_at
         FROM historial WHERE id = ? LIMIT 1`,
        [id],
      )
      .catch(() => []);
    return rows;
  }
}
