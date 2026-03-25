import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

@Injectable()
export class PricingService {
  constructor(
    @InjectDataSource('colppy')
    private readonly ds: DataSource,
  ) {}

  // ─── Vigente ──────────────────────────────────────────────────────────────

  async vigente() {
    const [estrategia] = await this.ds
      .query(
        `SELECT id, estrategia, porcentaje_aumento, vigencia_desde
         FROM estrategia_pricing
         WHERE vigencia_desde <= CURDATE()
         ORDER BY estrategia DESC LIMIT 1`,
      )
      .catch(() => [null]);
    return { estrategia: estrategia ?? null };
  }

  // ─── List planes for strategy ─────────────────────────────────────────────

  async listPlanes(estrategia: number) {
    const [strat] = await this.ds
      .query(
        `SELECT id, estrategia, porcentaje_aumento, vigencia_desde
         FROM estrategia_pricing WHERE estrategia = ? LIMIT 1`,
        [estrategia],
      )
      .catch(() => [null]);

    if (!strat) return { response: { estrategia: null, planes: [] } };

    const planes = await this.ds
      .query(
        `SELECT idPlan, nombre, tipo, precio, precio_siniva, precio_anual, precio_anual_siniva, estrategiaPricing
         FROM plan WHERE estrategiaPricing = ? ORDER BY nombre ASC`,
        [estrategia],
      )
      .catch(() => []);

    return { response: { estrategia: strat, planes } };
  }

  // ─── Show strategy (with segments) ───────────────────────────────────────

  async showStrategy(estrategia: number) {
    const [strat] = await this.ds
      .query(
        `SELECT id, estrategia, porcentaje_aumento, vigencia_desde
         FROM estrategia_pricing WHERE estrategia = ? LIMIT 1`,
        [estrategia],
      )
      .catch(() => [null]);

    if (!strat) return null;

    const segmentos = await this.ds
      .query(
        `SELECT id, estrategia_id, fecha_desde, fecha_hasta, fecha_aplicacion
         FROM estrategia_segmentos WHERE estrategia_id = ? ORDER BY fecha_desde ASC`,
        [strat.id],
      )
      .catch(() => []);

    return { estrategia: strat, segmentos };
  }

  // ─── Get segments for strategy ────────────────────────────────────────────

  async getSegments(estrategia: number) {
    const [strat] = await this.ds
      .query(
        `SELECT id FROM estrategia_pricing WHERE estrategia = ? LIMIT 1`,
        [estrategia],
      )
      .catch(() => [null]);

    if (!strat) return [];

    return this.ds
      .query(
        `SELECT id, estrategia_id, fecha_desde, fecha_hasta, fecha_aplicacion
         FROM estrategia_segmentos WHERE estrategia_id = ? ORDER BY fecha_desde ASC`,
        [strat.id],
      )
      .catch(() => []);
  }

  // ─── Create strategy ─────────────────────────────────────────────────────

  async createStrategy(data: {
    porcentaje_aumento: number;
    vigencia_desde: string;
    segmentos: { fecha_desde: string; fecha_hasta: string; fecha_aplicacion: string }[];
  }) {
    // Get current vigente
    const [vigente] = await this.ds.query(
      `SELECT id, estrategia FROM estrategia_pricing
       WHERE vigencia_desde <= CURDATE() ORDER BY estrategia DESC LIMIT 1`,
    );

    const newEstrategiaNum = (vigente?.estrategia ?? 0) + 1;
    const porcentaje = data.porcentaje_aumento / 100;

    // Insert new estrategia_pricing
    const result = await this.ds.query(
      `INSERT INTO estrategia_pricing (estrategia, porcentaje_aumento, vigencia_desde, created_at, updated_at)
       VALUES (?, ?, ?, NOW(), NOW())`,
      [newEstrategiaNum, data.porcentaje_aumento, data.vigencia_desde],
    );
    const newStratId = result.insertId;

    // Duplicate plans from vigente strategy with price increase
    if (vigente?.estrategia) {
      const planes = await this.ds.query(
        `SELECT * FROM plan WHERE estrategiaPricing = ?`,
        [vigente.estrategia],
      );

      for (const plan of planes) {
        await this.ds.query(
          `INSERT INTO plan
             (nombre, meses, precio, descripcion, fechaAlta, estrategiaPricing,
              topeFacturas, marcaBlanca, tipo, countryId, color, popular,
              precio_anual, showInList, showInWebSite, isDiscountPlan,
              precio_siniva, precio_anual_siniva, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
          [
            plan.nombre,
            plan.meses ?? 1,
            Math.round(plan.precio + plan.precio * porcentaje),
            plan.descripcion ?? '',
            plan.fechaAlta,
            newEstrategiaNum,
            plan.topeFacturas ?? 0,
            plan.marcaBlanca ?? 0,
            plan.tipo ?? '',
            plan.countryId ?? 1,
            plan.color ?? '',
            plan.popular ?? 0,
            Math.round(plan.precio_anual + plan.precio_anual * porcentaje),
            plan.showInList ?? 1,
            plan.showInWebSite ?? 0,
            plan.isDiscountPlan ?? 0,
            Math.round(plan.precio_siniva + plan.precio_siniva * porcentaje),
            Math.round(plan.precio_anual_siniva + plan.precio_anual_siniva * porcentaje),
          ],
        );
      }
    }

    // Insert segments
    for (const seg of data.segmentos ?? []) {
      await this.ds.query(
        `INSERT INTO estrategia_segmentos (estrategia_id, fecha_desde, fecha_hasta, fecha_aplicacion, created_at, updated_at)
         VALUES (?, ?, ?, ?, NOW(), NOW())`,
        [newStratId, seg.fecha_desde, seg.fecha_hasta, seg.fecha_aplicacion],
      ).catch(() => null);
    }

    return { success: true, estrategia: newEstrategiaNum };
  }

  // ─── Edit strategy ────────────────────────────────────────────────────────

  async editStrategy(
    estrategia: number,
    data: {
      porcentaje_aumento: number;
      vigencia_desde: string;
      segments: { id?: number; fecha_desde: string; fecha_hasta: string; fecha_aplicacion: string }[];
    },
  ) {
    const [strat] = await this.ds.query(
      `SELECT id, estrategia FROM estrategia_pricing WHERE estrategia = ? LIMIT 1`,
      [estrategia],
    );
    if (!strat) throw new Error('Estrategia no encontrada');

    await this.ds.query(
      `UPDATE estrategia_pricing SET porcentaje_aumento = ?, vigencia_desde = ?, updated_at = NOW()
       WHERE id = ?`,
      [data.porcentaje_aumento, data.vigencia_desde, strat.id],
    );

    // Update segments
    for (const seg of data.segments ?? []) {
      if (seg.id) {
        await this.ds.query(
          `UPDATE estrategia_segmentos SET fecha_desde = ?, fecha_hasta = ?, fecha_aplicacion = ?, updated_at = NOW()
           WHERE id = ?`,
          [seg.fecha_desde, seg.fecha_hasta, seg.fecha_aplicacion, seg.id],
        ).catch(() => null);
      }
    }

    return { success: true };
  }

  // ─── Edit plan price ──────────────────────────────────────────────────────

  async editPlanPrice(idPlan: number, precio: number) {
    await this.ds.query(
      `UPDATE plan SET precio = ? WHERE idPlan = ?`,
      [precio, idPlan],
    );
    return { success: true };
  }
}
