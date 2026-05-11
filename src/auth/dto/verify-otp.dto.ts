import { ApiProperty } from '@nestjs/swagger';
import {
  MinLength,
  Matches,
} from 'class-validator';

export class VerifyOtpDto {
  
 @ApiProperty({
     example: '0771234567',
   })
   @Matches(/^0\d{9}$/, {
     message: 'Invalid mobile number',
   })
   phone!: string;
 
  @ApiProperty()
  @MinLength(6, {
    message: 'OTP must be at least 6 characters',
  })
  code!: string;
}           
