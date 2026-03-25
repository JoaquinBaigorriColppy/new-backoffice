import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PricingController } from './pricing.controller';
import { PricingService } from './pricing.service';

@Module({
  imports: [TypeOrmModule.forFeature([], 'colppy')],
  controllers: [PricingController],
  providers: [PricingService],
})
export class PricingModule {}
