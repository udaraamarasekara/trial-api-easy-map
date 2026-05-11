import { ApiProperty } from '@nestjs/swagger';
import { Roles } from '@prisma/client';

import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  Matches,
  MinLength,
} from 'class-validator';

export class RegisterDto {

  @ApiProperty()
  @IsNotEmpty()
  first_name!: string;

  @ApiProperty()
  @IsNotEmpty()
  last_name!: string;

  @ApiProperty({
    example: '0771234567',
  })
  @Matches(/^0\d{9}$/, {
    message: 'Invalid mobile number',
  })
  mobile!: string;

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

  @ApiProperty()
  @IsEnum(Roles)
  role!: Roles;
}