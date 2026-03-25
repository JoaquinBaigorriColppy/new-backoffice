import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

const ESTADO_LABELS: Record<number, string> = {
  1: 'Activo',
  2: 'Desactivado Admin',
};

@Injectable()
export class ColppyUserService {
  constructor(
    @InjectDataSource('colppy')
    private readonly ds: DataSource,
  ) {}

  async list(search: string, page: number, limit: number) {
    const offset = (page - 1) * limit;
    const like = `%${search}%`;
    const numericSearch = parseInt(search, 10) || 0;

    const [rows, [{ total }]] = await Promise.all([
      this.ds.query(
        `SELECT ue.idUsuarioEmpresa AS id,
                u.nombreUsuario,
                ue.idUsuario,
                ue.company_id AS IdEmpresa,
                ue.estado_id,
                e.Nombre,
                e.IdEmpresa AS empresaId,
                p.nombre AS Plan,
                u.id AS userId,
                u.idUltimaEmpresa,
                u.usa_wizard,
                u.passwordExpirada,
                u.telefono
         FROM usuario_empresa ue
         JOIN usuario u ON u.id = ue.user_id
         JOIN empresa e ON e.IdEmpresa = ue.company_id
         JOIN plan p ON p.idPlan = e.idPlan
         WHERE ue.idUsuario LIKE ? OR u.nombreUsuario LIKE ? OR e.Nombre LIKE ?
            OR ue.company_id = ? OR ue.user_id = ?
         ORDER BY ue.idUsuarioEmpresa DESC
         LIMIT ? OFFSET ?`,
        [like, like, like, numericSearch, numericSearch, limit, offset],
      ),
      this.ds.query(
        `SELECT COUNT(*) AS total
         FROM usuario_empresa ue
         JOIN usuario u ON u.id = ue.user_id
         JOIN empresa e ON e.IdEmpresa = ue.company_id
         JOIN plan p ON p.idPlan = e.idPlan
         WHERE ue.idUsuario LIKE ? OR u.nombreUsuario LIKE ? OR e.Nombre LIKE ?
            OR ue.company_id = ? OR ue.user_id = ?`,
        [like, like, like, numericSearch, numericSearch],
      ),
    ]);

    const data = rows.map((r: Record<string, unknown>) => ({
      ...r,
      estado_id: ESTADO_LABELS[r.estado_id as number] ?? 'Desactivado Usuario',
    }));

    return {
      data,
      current_page: page,
      last_page: Math.ceil(Number(total) / limit),
      total: Number(total),
      per_page: limit,
    };
  }

  async resetPassword(userIds: number[]) {
    if (!userIds.length) return { result: 0 };
    const placeholders = userIds.map(() => '?').join(',');
    const defaultHash = Math.random().toString(36).slice(2, 10);
    const result = await this.ds.query(
      `UPDATE usuario SET recuperarPass = ? WHERE id IN (${placeholders})`,
      [defaultHash, ...userIds],
    );
    return { result: result.affectedRows ?? 0 };
  }

  async updateUser(data: {
    id: number;
    idUsuario?: string;
    nombreUsuario?: string;
    idUltimaEmpresa?: number;
    passwordExpirada?: boolean;
    usa_wizard?: boolean;
    telefono?: string;
  }) {
    const { id, idUsuario, ...rest } = data;
    const fields: string[] = [];
    const values: unknown[] = [];

    const map: Record<string, unknown> = rest;
    for (const [k, v] of Object.entries(map)) {
      if (v !== undefined) { fields.push(`${k} = ?`); values.push(v); }
    }

    if (fields.length) {
      await this.ds.query(
        `UPDATE usuario SET ${fields.join(', ')} WHERE id = ?`,
        [...values, id],
      );
    }

    if (idUsuario !== undefined) {
      await this.ds.query(
        'UPDATE usuario_empresa SET idUsuario = ? WHERE user_id = ?',
        [idUsuario, id],
      );
    }
  }

  async companiesByUser(userId: number) {
    const empresas = await this.ds.query(
      `SELECT ue.company_id AS IdEmpresa, e.Nombre
       FROM usuario_empresa ue
       JOIN empresa e ON e.IdEmpresa = ue.company_id
       WHERE ue.user_id = ?
       ORDER BY ue.idUsuarioEmpresa DESC`,
      [userId],
    );
    return { empresas };
  }
}
