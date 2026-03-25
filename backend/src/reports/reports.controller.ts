import { Controller, Get, Param, Res, UseGuards } from '@nestjs/common';
import type { Response } from 'express';
import { AuthGuard } from '@nestjs/passport';
import { ReportsService } from './reports.service';

@UseGuards(AuthGuard('jwt'))
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  private sendCsv(res: Response, csv: string, filename: string) {
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send('\uFEFF' + csv); // BOM for Excel UTF-8
  }

  @Get('billing')
  async billing(@Res() res: Response) {
    const csv = await this.reportsService.billing();
    this.sendCsv(res, csv, 'reporte-facturacion.csv');
  }

  @Get('mrr/:year/:month')
  async mrr(
    @Param('year') year: string,
    @Param('month') month: string,
    @Res() res: Response,
  ) {
    const csv = await this.reportsService.mrr(year, month);
    this.sendCsv(res, csv, `reporte-mrr-${year}-${month}.csv`);
  }

  @Get('churn/:year/:month')
  async churn(
    @Param('year') year: string,
    @Param('month') month: string,
    @Res() res: Response,
  ) {
    const csv = await this.reportsService.churn(year, month);
    this.sendCsv(res, csv, `reporte-churn-${year}-${month}.csv`);
  }

  @Get('churn-admin/:year/:month')
  async churnAdmin(
    @Param('year') year: string,
    @Param('month') month: string,
    @Res() res: Response,
  ) {
    const csv = await this.reportsService.churnAdmin(year, month);
    this.sendCsv(res, csv, `reporte-churn-administradas-${year}-${month}.csv`);
  }

  @Get('upsell/:year/:month')
  async upsell(
    @Param('year') year: string,
    @Param('month') month: string,
    @Res() res: Response,
  ) {
    const csv = await this.reportsService.upsell(year, month);
    this.sendCsv(res, csv, `reporte-upsell-${year}-${month}.csv`);
  }

  @Get('downsell/:year/:month')
  async downsell(
    @Param('year') year: string,
    @Param('month') month: string,
    @Res() res: Response,
  ) {
    const csv = await this.reportsService.downsell(year, month);
    this.sendCsv(res, csv, `reporte-downsell-${year}-${month}.csv`);
  }

  @Get('bonus/:fromDate/:toDate')
  async bonus(
    @Param('fromDate') fromDate: string,
    @Param('toDate') toDate: string,
    @Res() res: Response,
  ) {
    const csv = await this.reportsService.bonus(fromDate, toDate);
    this.sendCsv(res, csv, `reporte-bonificaciones-${fromDate}-${toDate}.csv`);
  }
}
