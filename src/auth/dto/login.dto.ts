import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  MinLength,
} from 'class-validator';

export class LoginDto {
  @ApiProperty()
  @IsEmail({}, {
    message: 'Invalid email address',
  })
  email!: string;

  @ApiProperty()
  @MinLength(6, {
    message: 'Password must be at least 6 characters',
  })
  password!: string;
}           
