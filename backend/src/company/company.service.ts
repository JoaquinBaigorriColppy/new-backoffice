import { Injectable } from '@nestjs/common';
import { InjectRepository, InjectDataSource } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Empresa } from './empresa.entity';

const ACTIVA_LABELS: Record<number, string> = {
  0: 'Activa',
  1: 'Inactiva',
  2: 'Bloqueada',
};

const TIPO_PAGO_LABELS: Record<number, string> = {
  3: 'anual',
  4: 'anual',
};

@Injectable()
export class CompanyService {
  constructor(
    @InjectRepository(Empresa, 'colppy')
    private readonly empresaRepo: Repository<Empresa>,
    @InjectDataSource('colppy')
    private readonly ds: DataSource,
  ) {}

  // ─── List ─────────────────────────────────────────────────────────────────

  async list(search: string, page: number, limit: number) {
    const q = this.empresaRepo
      .createQueryBuilder('e')
      .select([
        'e.idEmpresa',
        'e.nombre',
        'e.razonSocial',
        'e.activa',
        'e.idPlan',
        'e.fechaVencimiento',
        'e.condicion_planes',
        'e.idAdministradora',
        'e.tipoPago',
      ])
      .leftJoinAndSelect('e.plan', 'plan');

    if (search) {
      q.where(
        'e.nombre LIKE :s OR e.razonSocial LIKE :s OR CAST(e.idEmpresa AS CHAR) LIKE :s OR CAST(e.idPlan AS CHAR) LIKE :s OR CAST(e.idAdministradora AS CHAR) LIKE :s',
        { s: `%${search}%` },
      );
    }

    q.orderBy('e.nombre', 'ASC')
      .skip((page - 1) * limit)
      .take(limit);

    const [data, total] = await q.getManyAndCount();

    return {
      empresas: {
        data: data.map((e) => this.format(e)),
        current_page: page,
        last_page: Math.ceil(total / limit),
        total,
        per_page: limit,
      },
    };
  }

  // ─── Details ──────────────────────────────────────────────────────────────

  async details(id: number) {
    const empresa = await this.empresaRepo.findOne({
      where: { idEmpresa: id },
      relations: ['plan'],
    });
    if (!empresa) return null;

    const [pagos, promos, billing] = await Promise.all([
      this.ds
        .query(
          `SELECT * FROM pago_empresa WHERE idEmpresa = ? ORDER BY fechaPago DESC LIMIT 5`,
          [id],
        )
        .catch(() => []),
      this.ds
        .query(`SELECT * FROM em_promo WHERE company_id = ? ORDER BY id DESC`, [
          id,
        ])
        .catch(() => []),
      this.ds
        .query(
          `SELECT * FROM reporte_facturacion WHERE idEmpresa = ? LIMIT 1`,
          [id],
        )
        .catch(() => []),
    ]);

    return {
      idEmpresa: empresa.idEmpresa,
      nombre: empresa.nombre,
      razonSocial: empresa.razonSocial,
      activa: empresa.activa,
      activaLabel: ACTIVA_LABELS[empresa.activa] ?? 'Inactiva por Usuario',
      idPlan: empresa.idPlan,
      plan: empresa.plan
        ? {
            idPlan: empresa.plan.idPlan,
            nombre: empresa.plan.nombre,
            tipo: empresa.plan.tipo,
            precio: empresa.plan.precio,
            precio_siniva: empresa.plan.precio_siniva,
            precio_anual_siniva: empresa.plan.precio_anual_siniva,
          }
        : null,
      fechaVencimiento: empresa.fechaVencimiento
        ? new Date(empresa.fechaVencimiento).toISOString().slice(0, 10)
        : '',
      tipoPago: empresa.tipoPago,
      tipoPagoLabel: TIPO_PAGO_LABELS[empresa.tipoPago] ?? 'mensual',
      fechaAlta: empresa.fechaAlta
        ? new Date(empresa.fechaAlta).toISOString().slice(0, 10)
        : '',
      idAdministradora: empresa.idAdministradora,
      estrategiaPricing: empresa.estrategiaPricing,
      flag_diario: empresa.flag_diario === 1,
      mailCompanyReporting: !!empresa.mailCompanyReporting,
      condicion_cta_cte: empresa.condicion_cta_cte === 1,
      marcaBlanca: empresa.marcaBlanca === 1,
      wsafip_delegation_status: empresa.wsafip_delegation_status === 1,
      descuento: empresa.descuento,
      condicion_planes: empresa.condicion_planes,
      pago: pagos,
      promo: promos,
      billing: billing[0] ?? null,
    };
  }

  // ─── Update ───────────────────────────────────────────────────────────────

  async update(
    id: number,
    data: {
      activa?: number;
      tipoPago?: number;
      fechaVencimiento?: string;
      flag_diario?: boolean;
      mailCompanyReporting?: boolean;
      condicion_cta_cte?: boolean;
      marcaBlanca?: boolean;
      wsafip_delegation_status?: boolean;
      idPlan?: number;
      descuento?: number;
    },
  ) {
    const map: Record<string, unknown> = {
      activa: data.activa,
      tipoPago: data.tipoPago,
      fechaVencimiento: data.fechaVencimiento,
      flag_diario:
        data.flag_diario !== undefined
          ? data.flag_diario ? 1 : 0
          : undefined,
      mailCompanyReporting:
        data.mailCompanyReporting !== undefined
          ? data.mailCompanyReporting ? 1 : 0
          : undefined,
      condicion_cta_cte:
        data.condicion_cta_cte !== undefined
          ? data.condicion_cta_cte ? 1 : 0
          : undefined,
      marcaBlanca:
        data.marcaBlanca !== undefined
          ? data.marcaBlanca ? 1 : 0
          : undefined,
      wsafip_delegation_status:
        data.wsafip_delegation_status !== undefined
          ? data.wsafip_delegation_status ? 1 : 0
          : undefined,
      idPlan: data.idPlan,
      descuento: data.descuento,
    };

    const fields: string[] = [];
    const values: unknown[] = [];
    for (const [k, v] of Object.entries(map)) {
      if (v !== undefined) {
        fields.push(`${k} = ?`);
        values.push(v);
      }
    }
    if (!fields.length) return { updated: 0 };

    const result = await this.ds.query(
      `UPDATE empresa SET ${fields.join(', ')} WHERE IdEmpresa = ?`,
      [...values, id],
    );
    return { updated: result.affectedRows ?? 0 };
  }

  // ─── Deactivate ───────────────────────────────────────────────────────────

  async deactivate(
    id: number,
    data: {
      deactivation_reason: string;
      action_plan?: string;
      involved_areas?: string[];
      buy_other_system?: boolean;
      system_name?: string;
      early_deactivation?: boolean;
      declined_first_payment?: boolean;
      immediate_deactivation?: boolean;
    },
  ) {
    await this.ds
      .query(
        `INSERT INTO em_baja
           (idEmpresa, deactivation_reason, action_plan, involved_areas,
            buy_other_system, system_name, early_deactivation,
            declined_first_payment, immediate_deactivation, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
        [
          id,
          data.deactivation_reason,
          data.action_plan ?? '',
          JSON.stringify(data.involved_areas ?? ['Customer Success']),
          data.buy_other_system ? 1 : 0,
          data.system_name ?? '',
          data.early_deactivation ? 1 : 0,
          data.declined_first_payment ? 1 : 0,
          data.immediate_deactivation ? 1 : 0,
        ],
      )
      .catch(() => null); // table may not exist yet

    await this.ds.query(
      `UPDATE empresa SET activa = 1 WHERE IdEmpresa = ?`,
      [id],
    );
    return { success: true };
  }

  // ─── Bonus CS ─────────────────────────────────────────────────────────────

  async bonusCS(
    id: number,
    data: {
      is_temporal?: boolean;
      discount_rate: number;
      promo_start_date: string;
      promo_end_date: string;
      extra_data?: string;
      promo_stakeholder?: string;
      is_recovery_customer?: boolean;
      recovery_date?: string | null;
      is_retain_customer?: boolean;
      retention_date?: string | null;
    },
  ) {
    await this.ds.query(
      `INSERT INTO em_promo
         (company_id, is_temporal, discount_rate, promo_start_date, promo_end_date,
          extra_data, promo_stakeholder, is_recovery_customer, recovery_date,
          is_retain_customer, retention_date, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [
        id,
        data.is_temporal ? 1 : 0,
        data.discount_rate,
        data.promo_start_date,
        data.promo_end_date,
        data.extra_data ?? '',
        data.promo_stakeholder ?? 'Customer Success',
        data.is_recovery_customer ? 1 : 0,
        data.recovery_date ?? null,
        data.is_retain_customer ? 1 : 0,
        data.retention_date ?? null,
      ],
    );
    return { success: true };
  }

  // ─── Bonus Sales ──────────────────────────────────────────────────────────

  async bonusSales(
    id: number,
    data: {
      is_temporal?: boolean;
      discount_rate: number;
      promo_start_date: string;
      promo_end_date: string;
      promo_reason?: string;
      promo_stakeholder?: string;
    },
  ) {
    await this.ds.query(
      `INSERT INTO em_promo
         (company_id, is_temporal, discount_rate, promo_start_date, promo_end_date,
          promo_reason, promo_stakeholder, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, NOW())`,
      [
        id,
        data.is_temporal ? 1 : 0,
        data.discount_rate,
        data.promo_start_date,
        data.promo_end_date,
        data.promo_reason ?? '',
        data.promo_stakeholder ?? 'Ventas',
      ],
    );
    return { success: true };
  }

  // ─── Bonus Company ────────────────────────────────────────────────────────

  async bonusCompany(
    id: number,
    data: {
      bonificacion_rollback: number;
      motivo_bonificacion?: string;
      fecha_rollback?: string;
    },
  ) {
    await this.ds.query(
      `UPDATE empresa SET descuento = ? WHERE IdEmpresa = ?`,
      [data.bonificacion_rollback, id],
    );
    return { success: true };
  }

  // ─── Managed Conversion ───────────────────────────────────────────────────

  async managedConversion(
    id: number,
    data: {
      administrator_id: number | string;
      convert_reason?: string;
      immediate_conversion?: boolean;
      convert_at?: string;
    },
  ) {
    const [adminPlan] = await this.ds
      .query(
        `SELECT idPlan FROM plan WHERE nombre = 'Empresa Administrada' LIMIT 1`,
      )
      .catch(() => []);

    const idPlanAdmin = adminPlan?.idPlan;
    if (idPlanAdmin) {
      await this.ds.query(
        `UPDATE empresa SET idAdministradora = ?, idPlan = ? WHERE IdEmpresa = ?`,
        [data.administrator_id, idPlanAdmin, id],
      );
    } else {
      await this.ds.query(
        `UPDATE empresa SET idAdministradora = ? WHERE IdEmpresa = ?`,
        [data.administrator_id, id],
      );
    }

    const convertAt = data.immediate_conversion
      ? new Date().toISOString().slice(0, 10)
      : (data.convert_at ?? new Date().toISOString().slice(0, 10));

    await this.ds
      .query(
        `INSERT INTO em_cambioplan
           (idEmpresa, id_plan_viejo, id_plan_nuevo, estado, fechaCambio,
            cambioInstantaneo, tipoCambioPlan, motivoCambio, created_at)
         SELECT ?, e.idPlan, ?, ?, ?, ?, 'Conversion', ?, NOW()
         FROM empresa e WHERE e.IdEmpresa = ?`,
        [
          id,
          idPlanAdmin ?? 0,
          data.immediate_conversion ? 2 : 0,
          convertAt,
          data.immediate_conversion ? 1 : 0,
          data.convert_reason ?? '',
          id,
        ],
      )
      .catch(() => null);

    return { success: true };
  }

  // ─── Cambio Plan ─────────────────────────────────────────────────────────

  async cambioPlan(data: {
    idEmpresa: number;
    id_plan_nuevo: number;
    id_plan_viejo: number;
    estado: number;
    fechaCambio: string;
    cambioInstantaneo: boolean;
    tipoCambioPlan: string;
    motivoCambio?: string;
  }) {
    await this.ds.query(
      `INSERT INTO em_cambioplan
         (idEmpresa, id_plan_viejo, id_plan_nuevo, estado, fechaCambio,
          cambioInstantaneo, tipoCambioPlan, motivoCambio, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [
        data.idEmpresa,
        data.id_plan_viejo,
        data.id_plan_nuevo,
        data.estado,
        data.fechaCambio,
        data.cambioInstantaneo ? 1 : 0,
        data.tipoCambioPlan,
        data.motivoCambio ?? '',
      ],
    );

    if (data.cambioInstantaneo) {
      await this.ds.query(
        `UPDATE empresa SET idPlan = ? WHERE IdEmpresa = ?`,
        [data.id_plan_nuevo, data.idEmpresa],
      );
    }

    return { success: true };
  }

  // ─── Plans ────────────────────────────────────────────────────────────────

  async getPlansForStrategy(estrategia: number) {
    const planes = await this.ds
      .query(
        `SELECT idPlan, nombre, tipo, precio, precio_siniva, precio_anual_siniva
         FROM plan WHERE estrategiaPricing = ? ORDER BY nombre ASC`,
        [estrategia],
      )
      .catch(() =>
        this.ds
          .query(
            `SELECT idPlan, nombre, tipo, precio, precio_siniva, precio_anual_siniva
             FROM plan ORDER BY nombre ASC`,
          )
          .catch(() => []),
      );
    return planes;
  }

  async getAllPlans() {
    return this.ds
      .query(
        `SELECT idPlan, nombre, tipo, precio, precio_siniva, precio_anual_siniva
         FROM plan ORDER BY nombre ASC`,
      )
      .catch(() => []);
  }

  // ─── MRR Calculo ──────────────────────────────────────────────────────────

  async getMrrCalculo(id: number) {
    return this.ds
      .query(
        `SELECT * FROM mrr_calculo WHERE idEmpresa = ? ORDER BY fechamrr DESC`,
        [id],
      )
      .catch(() => []);
  }

  async createMrrCalculo(id: number, data: Record<string, unknown>) {
    const { idPlan, estrategiaPricing, mrrLocal, tipoDeCambio, mrrUsd, tipoDePago, fechaVencimiento, fechamrr, tipo, idPos } = data as Record<string, unknown>;
    await this.ds.query(
      `INSERT INTO mrr_calculo
         (idEmpresa, idPlan, estrategiaPricing, mrrLocal, tipoDeCambio, mrrUsd,
          tipoDePago, fechaVencimiento, fechamrr, tipo, idPos)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, idPlan, estrategiaPricing, mrrLocal, tipoDeCambio, mrrUsd, tipoDePago, fechaVencimiento, fechamrr, tipo, idPos],
    );
    return { success: true };
  }

  async updateMrrCalculo(id: number, data: Record<string, unknown>) {
    const fields: string[] = [];
    const values: unknown[] = [];
    for (const [k, v] of Object.entries(data)) {
      if (v !== undefined) { fields.push(`${k} = ?`); values.push(v); }
    }
    if (!fields.length) return { updated: 0 };
    const result = await this.ds.query(
      `UPDATE mrr_calculo SET ${fields.join(', ')} WHERE idEmpresa = ? ORDER BY id DESC LIMIT 1`,
      [...values, id],
    );
    return { updated: result.affectedRows ?? 0 };
  }

  // ─── Pagos ────────────────────────────────────────────────────────────────

  async createPago(id: number, data: Record<string, unknown>) {
    const { idUsuario, fechaPago, idPlan, importe, tipoPago, periodo, estado, medioPago, bancoEmisor, nroTransferencia, cbu, primerPago, fechaTransferencia } = data;
    await this.ds.query(
      `INSERT INTO pago_empresa
         (idEmpresa, idUsuario, fechaPago, idPlan, importe, tipoPago,
          periodo, estado, medioPago, bancoEmisor, nroTransferencia,
          cbu, primerPago, fechaTransferencia, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [id, idUsuario, fechaPago, idPlan, importe, tipoPago, periodo, estado, medioPago, bancoEmisor ?? '', nroTransferencia ?? '', cbu ?? '', primerPago ? 1 : 0, fechaTransferencia ?? null],
    );
    return { success: true };
  }

  async updatePago(idPago: number, data: Record<string, unknown>) {
    const fields: string[] = [];
    const values: unknown[] = [];
    for (const [k, v] of Object.entries(data)) {
      if (v !== undefined) { fields.push(`${k} = ?`); values.push(v); }
    }
    if (!fields.length) return { updated: 0 };
    const result = await this.ds.query(
      `UPDATE pago_empresa SET ${fields.join(', ')} WHERE idPago = ?`,
      [...values, idPago],
    );
    return { updated: result.affectedRows ?? 0 };
  }

  // ─── Administrators ───────────────────────────────────────────────────────

  async getAdministrators(id: number) {
    const rows = await this.ds
      .query(
        `SELECT u.id, u.nombreUsuario, ue.idUsuario, ue.esAdministrador
         FROM usuario_empresa ue
         JOIN usuario u ON u.id = ue.user_id
         WHERE ue.company_id = ? AND ue.esAdministrador = 1`,
        [id],
      )
      .catch(() => []);
    return { administrators: rows };
  }

  async getCompanyAdmin(id: number) {
    return this.ds
      .query(`SELECT IdEmpresa FROM empresa WHERE idAdministradora = ?`, [id])
      .catch(() => []);
  }

  async findCompany(id: number) {
    const empresa = await this.empresaRepo.findOne({
      where: { idEmpresa: id },
      relations: ['plan'],
    });
    return {
      empresa: empresa
        ? [{ ...empresa, activaLabel: ACTIVA_LABELS[empresa.activa] ?? 'Inactiva' }]
        : [],
    };
  }

  // ─── Private helpers ──────────────────────────────────────────────────────

  private format(e: Empresa) {
    return {
      idEmpresa: e.idEmpresa,
      Nombre: e.nombre,
      razonSocial: e.razonSocial,
      activa: ACTIVA_LABELS[e.activa] ?? 'Inactiva por Usuario',
      idPlan: e.idPlan,
      plan: e.plan ? { idPlan: e.plan.idPlan, nombre: e.plan.nombre } : null,
      fechaVencimiento: e.fechaVencimiento
        ? new Date(e.fechaVencimiento).toISOString().slice(0, 10)
        : '',
      condicion_planes: e.condicion_planes,
      idAdministradora: e.idAdministradora,
      tipoPago: TIPO_PAGO_LABELS[e.tipoPago] ?? 'mensual',
    };
  }
}
