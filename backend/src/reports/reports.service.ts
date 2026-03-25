import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

function toCsv(rows: Record<string, unknown>[]): string {
  if (!rows.length) return '';
  const headers = Object.keys(rows[0]);
  const escape = (v: unknown) => {
    const s = String(v ?? '').replace(/"/g, '""');
    return /[,"\n\r]/.test(s) ? `"${s}"` : s;
  };
  return [
    headers.join(','),
    ...rows.map((r) => headers.map((h) => escape(r[h])).join(',')),
  ].join('\n');
}

function prevMonthYm(year: string, month: string): string {
  const d = new Date(parseInt(year), parseInt(month) - 2, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

@Injectable()
export class ReportsService {
  constructor(
    @InjectDataSource('colppy')
    private readonly ds: DataSource,
  ) {}

  async billing(): Promise<string> {
    const rows = await this.ds.query(
      `SELECT * FROM reporte_facturacion LIMIT 10000`,
    );
    return toCsv(rows);
  }

  async mrr(year: string, month: string): Promise<string> {
    const ym = `${year}-${month.padStart(2, '0')}`;
    const rows = await this.ds.query(
      `SELECT * FROM mrr_monthly_snapshot WHERE DATE_FORMAT(mrr_date, '%Y-%m') = ?`,
      [ym],
    );
    return toCsv(rows);
  }

  async churn(year: string, month: string): Promise<string> {
    const ym = `${year}-${month.padStart(2, '0')}`;
    const prevYm = prevMonthYm(year, month);
    const rows = await this.ds.query(
      `SELECT s.* FROM mrr_monthly_snapshot s
       WHERE DATE_FORMAT(s.mrr_date, '%Y-%m') = ?
         AND s.company_id NOT IN (
           SELECT company_id FROM mrr_monthly_snapshot
           WHERE DATE_FORMAT(mrr_date, '%Y-%m') = ?
         )`,
      [prevYm, ym],
    );
    return toCsv(rows);
  }

  async churnAdmin(year: string, month: string): Promise<string> {
    const ym = `${year}-${month.padStart(2, '0')}`;
    const prevYm = prevMonthYm(year, month);
    const rows = await this.ds.query(
      `SELECT prev.* FROM mrr_monthly_snapshot prev
       JOIN mrr_monthly_snapshot curr
         ON curr.company_id = prev.company_id
         AND DATE_FORMAT(curr.mrr_date, '%Y-%m') = ?
       WHERE DATE_FORMAT(prev.mrr_date, '%Y-%m') = ?
         AND curr.plan_type LIKE '%administrad%'`,
      [ym, prevYm],
    );
    return toCsv(rows);
  }

  async upsell(year: string, month: string): Promise<string> {
    const ym = `${year}-${month.padStart(2, '0')}`;
    const rows = await this.ds.query(
      `SELECT * FROM mrr_monthly_snapshot
       WHERE DATE_FORMAT(mrr_date, '%Y-%m') = ? AND upsell_amount > 0`,
      [ym],
    );
    return toCsv(rows);
  }

  async downsell(year: string, month: string): Promise<string> {
    const ym = `${year}-${month.padStart(2, '0')}`;
    const rows = await this.ds.query(
      `SELECT * FROM mrr_monthly_snapshot
       WHERE DATE_FORMAT(mrr_date, '%Y-%m') = ? AND downsell_amount > 0`,
      [ym],
    );
    return toCsv(rows);
  }

  async bonus(fromDate: string, toDate: string): Promise<string> {
    // fromDate/toDate are YYYYMMDD strings
    const from = `${fromDate.slice(0, 4)}-${fromDate.slice(4, 6)}-${fromDate.slice(6, 8)}`;
    const to = `${toDate.slice(0, 4)}-${toDate.slice(4, 6)}-${toDate.slice(6, 8)}`;
    const rows = await this.ds.query(
      `SELECT ep.company_id, ep.discount_rate,
              ep.promo_start_date, ep.promo_end_date,
              DATEDIFF(ep.promo_end_date, ep.promo_start_date) / 30 AS diff,
              p.precio_siniva,
              (ep.discount_rate * p.precio_siniva) / 100 AS discount
       FROM em_promo ep
       JOIN empresa e ON e.IdEmpresa = ep.company_id
       JOIN plan p ON p.idPlan = e.idPlan
       WHERE e.activa = 0
         AND ep.promo_start_date <= ?
         AND ep.promo_end_date >= ?`,
      [from, to],
    );
    return toCsv(rows);
  }
}
