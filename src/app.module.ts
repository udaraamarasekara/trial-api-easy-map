import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { PassengerModule } from './passenger/passenger.module';
@Module({
  imports: [AuthModule, PassengerModule],
})
export class AppModule {}
