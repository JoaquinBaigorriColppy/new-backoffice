import { Module } from '@nestjs/common';
import { BackofficeUserService } from './backoffice-user.service';
import { BackofficeUserController } from './backoffice-user.controller';

@Module({
  providers: [BackofficeUserService],
  controllers: [BackofficeUserController],
})
export class BackofficeUserModule {}
