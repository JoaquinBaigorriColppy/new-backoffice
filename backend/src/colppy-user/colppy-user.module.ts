import { Module } from '@nestjs/common';
import { ColppyUserService } from './colppy-user.service';
import { ColppyUserController } from './colppy-user.controller';

@Module({
  providers: [ColppyUserService],
  controllers: [ColppyUserController],
})
export class ColppyUserModule {}
