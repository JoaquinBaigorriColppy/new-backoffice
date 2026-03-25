import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Empresa } from './empresa.entity';
import { Plan } from './plan.entity';
import { CompanyService } from './company.service';
import { CompanyController } from './company.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Empresa, Plan], 'colppy')],
  providers: [CompanyService],
  controllers: [CompanyController],
})
export class CompanyModule {}
