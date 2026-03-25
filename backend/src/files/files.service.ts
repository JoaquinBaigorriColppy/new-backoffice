import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import {
  S3Client,
  PutObjectCommand,
} from '@aws-sdk/client-s3';

const MONTHS_ES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

@Injectable()
export class FilesService {
  private s3: S3Client | null = null;

  constructor(
    @InjectDataSource('colppy')
    private readonly ds: DataSource,
  ) {
    const region = process.env.AWS_DEFAULT_REGION;
    const key = process.env.AWS_ACCESS_KEY_ID;
    const secret = process.env.AWS_SECRET_ACCESS_KEY;
    if (region && key && secret) {
      this.s3 = new S3Client({ region, credentials: { accessKeyId: key, secretAccessKey: secret } });
    }
  }

  // ─── AGIP ─────────────────────────────────────────────────────────────────

  async agipLastUpload() {
    const rows = await this.ds
      .query(`SELECT fecha_desde FROM agip_lotes ORDER BY fecha_desde DESC LIMIT 1`)
      .catch(() => []);
    return rows;
  }

  async agipImport(file: Express.Multer.File) {
    if (!file) throw new Error('No se recibió archivo');

    if (this.s3) {
      const bucket = process.env.AWS_BUCKET_AGIP ?? 'agii';
      await this.s3.send(
        new PutObjectCommand({
          Bucket: bucket,
          Key: 'LOTEAGIP.rar',
          Body: file.buffer,
          ContentType: file.mimetype,
        }),
      );
    }

    // Log to historial
    await this.ds
      .query(
        `INSERT INTO historial (usuario, mail, accion, entorno, created_at, updated_at)
         VALUES ('backoffice', 'backoffice@colppy.com', 'AGIP | Importacion archivo alicuotas Agip.', 'produccion', NOW(), NOW())`,
      )
      .catch(() => null);

    return { success: true };
  }

  // ─── Inflation ────────────────────────────────────────────────────────────

  async inflationList() {
    const rows = await this.ds
      .query(
        `SELECT periodo, indice FROM gl_indice_inflacion ORDER BY periodo DESC LIMIT 5`,
      )
      .catch(() => []);
    return { data: rows };
  }

  async inflationCreate(periodo: string, indice: number) {
    const existing = await this.ds
      .query(`SELECT id FROM gl_indice_inflacion WHERE periodo = ? LIMIT 1`, [periodo])
      .catch(() => []);

    if (existing.length > 0) {
      return { message: 'El periodo ya existe.', conflict: true };
    }

    await this.ds.query(
      `INSERT INTO gl_indice_inflacion (periodo, indice) VALUES (?, ?)`,
      [periodo, indice],
    );

    const date = new Date(periodo);
    const monthName = MONTHS_ES[date.getMonth()];
    await this.ds
      .query(
        `INSERT INTO historial (usuario, mail, accion, entorno, created_at, updated_at)
         VALUES ('backoffice', 'backoffice@colppy.com', ?, 'produccion', NOW(), NOW())`,
        [`AXI I Importe mes ${monthName}`],
      )
      .catch(() => null);

    return { message: 'Tasa de inflación creada correctamente.' };
  }
}
