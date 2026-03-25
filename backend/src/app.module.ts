import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { CompanyModule } from './company/company.module';
import { BackofficeUserModule } from './backoffice-user/backoffice-user.module';
import { ColppyUserModule } from './colppy-user/colppy-user.module';
import { ReportsModule } from './reports/reports.module';
import { PricingModule } from './pricing/pricing.module';
import { HistoryModule } from './history/history.module';
import { FilesModule } from './files/files.module';
import { ConsultationsModule } from './consultations/consultations.module';
import { User } from './users/user.entity';
import { Empresa } from './company/empresa.entity';
import { Plan } from './company/plan.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    // backoffice DB — users/auth
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const dbType = config.get('DB_TYPE', 'mysql') as string;
        return {
          type: dbType as 'mysql' | 'postgres',
          host: config.get('DB_HOST', 'localhost'),
          port: config.get<number>('DB_PORT', dbType === 'postgres' ? 5432 : 3306),
          username: config.get('DB_USERNAME', 'root'),
          password: config.get('DB_PASSWORD', ''),
          database: config.get('DB_DATABASE', 'backoffice'),
          entities: [User],
          synchronize: false,
          logging: config.get('NODE_ENV') === 'development',
        } as any;
      },
    }),
    // colppy DB — company data
    TypeOrmModule.forRootAsync({
      name: 'colppy',
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'mysql',
        host: config.get('DB_HOST_TEST', '172.18.0.200'),
        port: config.get<number>('DB_PORT_TEST', 3306),
        username: config.get('DB_USERNAME_TEST', 'root'),
        password: config.get('DB_PASSWORD_TEST', 'secret'),
        database: config.get('DB_DATABASE_TEST', 'colppy'),
        entities: [Empresa, Plan],
        synchronize: false,
        logging: false,
      }),
    }),
    AuthModule,
    UsersModule,
    CompanyModule,
    BackofficeUserModule,
    ColppyUserModule,
    ReportsModule,
    PricingModule,
    HistoryModule,
    FilesModule,
    ConsultationsModule,
  ],
})
export class AppModule {}
