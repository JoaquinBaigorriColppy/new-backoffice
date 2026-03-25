import { Controller, Get, Post, Patch, Put, Param, Body, ParseIntPipe, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { PricingService } from './pricing.service';

@Controller('pricing')
@UseGuards(AuthGuard('jwt'))
export class PricingController {
  constructor(private readonly pricingService: PricingService) {}

  @Get('vigente')
  vigente() {
    return this.pricingService.vigente();
  }

  @Get('strategy/:estrategia/planes')
  listPlanes(@Param('estrategia', ParseIntPipe) estrategia: number) {
    return this.pricingService.listPlanes(estrategia);
  }

  @Get('strategy/:estrategia/show')
  showStrategy(@Param('estrategia', ParseIntPipe) estrategia: number) {
    return this.pricingService.showStrategy(estrategia);
  }

  @Get('strategy/:estrategia/segments')
  getSegments(@Param('estrategia', ParseIntPipe) estrategia: number) {
    return this.pricingService.getSegments(estrategia);
  }

  @Post('strategy/new')
  createStrategy(@Body() body: Record<string, unknown>) {
    return this.pricingService.createStrategy(
      body as Parameters<PricingService['createStrategy']>[0],
    );
  }

  @Patch('strategy/:estrategia/edit')
  editStrategy(
    @Param('estrategia', ParseIntPipe) estrategia: number,
    @Body() body: Record<string, unknown>,
  ) {
    return this.pricingService.editStrategy(
      estrategia,
      body as Parameters<PricingService['editStrategy']>[1],
    );
  }

  @Put('plan/:idPlan/price')
  editPlanPrice(
    @Param('idPlan', ParseIntPipe) idPlan: number,
    @Body('precio', ParseIntPipe) precio: number,
  ) {
    return this.pricingService.editPlanPrice(idPlan, precio);
  }
}
