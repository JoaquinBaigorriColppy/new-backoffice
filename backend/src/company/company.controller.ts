import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Query,
  ParseIntPipe,
  DefaultValuePipe,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { CompanyService } from './company.service';

@Controller('company')
@UseGuards(AuthGuard('jwt'))
export class CompanyController {
  constructor(private readonly companyService: CompanyService) {}

  @Get()
  list(
    @Query('search') search = '',
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ) {
    return this.companyService.list(search, page, limit);
  }

  @Get('plans')
  getAllPlans() {
    return this.companyService.getAllPlans();
  }

  @Get('plans/strategy/:estrategia')
  getPlansForStrategy(
    @Param('estrategia', ParseIntPipe) estrategia: number,
  ) {
    return this.companyService.getPlansForStrategy(estrategia);
  }

  @Post('cambio-plan')
  cambioPlan(@Body() body: Record<string, unknown>) {
    return this.companyService.cambioPlan(
      body as Parameters<CompanyService['cambioPlan']>[0],
    );
  }

  @Put('pago/:idPago')
  updatePago(
    @Param('idPago', ParseIntPipe) idPago: number,
    @Body() body: Record<string, unknown>,
  ) {
    return this.companyService.updatePago(idPago, body);
  }

  @Get(':id')
  details(@Param('id', ParseIntPipe) id: number) {
    return this.companyService.details(id);
  }

  @Put(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: Record<string, unknown>,
  ) {
    return this.companyService.update(
      id,
      body as Parameters<CompanyService['update']>[1],
    );
  }

  @Post(':id/deactivate')
  deactivate(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: Record<string, unknown>,
  ) {
    return this.companyService.deactivate(
      id,
      body as Parameters<CompanyService['deactivate']>[1],
    );
  }

  @Post(':id/bonus-cs')
  bonusCS(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: Record<string, unknown>,
  ) {
    return this.companyService.bonusCS(
      id,
      body as Parameters<CompanyService['bonusCS']>[1],
    );
  }

  @Post(':id/bonus-sales')
  bonusSales(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: Record<string, unknown>,
  ) {
    return this.companyService.bonusSales(
      id,
      body as Parameters<CompanyService['bonusSales']>[1],
    );
  }

  @Post(':id/bonus-company')
  bonusCompany(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: Record<string, unknown>,
  ) {
    return this.companyService.bonusCompany(
      id,
      body as Parameters<CompanyService['bonusCompany']>[1],
    );
  }

  @Post(':id/managed-conversion')
  managedConversion(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: Record<string, unknown>,
  ) {
    return this.companyService.managedConversion(
      id,
      body as Parameters<CompanyService['managedConversion']>[1],
    );
  }

  @Get(':id/mrr-calculo')
  getMrrCalculo(@Param('id', ParseIntPipe) id: number) {
    return this.companyService.getMrrCalculo(id);
  }

  @Post(':id/mrr-calculo')
  createMrrCalculo(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: Record<string, unknown>,
  ) {
    return this.companyService.createMrrCalculo(id, body);
  }

  @Put(':id/mrr-calculo')
  updateMrrCalculo(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: Record<string, unknown>,
  ) {
    return this.companyService.updateMrrCalculo(id, body);
  }

  @Post(':id/pago')
  createPago(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: Record<string, unknown>,
  ) {
    return this.companyService.createPago(id, body);
  }

  @Get(':id/administrators')
  getAdministrators(@Param('id', ParseIntPipe) id: number) {
    return this.companyService.getAdministrators(id);
  }

  @Get(':id/admin-count')
  getCompanyAdmin(@Param('id', ParseIntPipe) id: number) {
    return this.companyService.getCompanyAdmin(id);
  }

  @Get(':id/find')
  findCompany(@Param('id', ParseIntPipe) id: number) {
    return this.companyService.findCompany(id);
  }
}
