import { Body, Controller, Get, Post } from '@nestjs/common';
import { ApiOperation, ApiTags, ApiBody } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @ApiOperation({ summary: 'Login' })
  login(@Body() body: LoginDto): Promise<any> {
    return this.authService.login(body);
  }

  @Post('register')
  @ApiOperation({ summary: 'Register' })
  register(@Body() body: RegisterDto): Promise<any> {
    return this.authService.register(body);
  }

  @Post('verify-otp')
  @ApiOperation({ summary: 'Verify OTP' })
  verifyOtp(@Body() body: VerifyOtpDto): Promise<any> {
    return this.authService.verifyOtp(body);
  }

  @Post('refresh')
  @ApiOperation({ summary: 'Get new access token using refresh token' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        refresh_token: {
          type: 'string',
          example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6...',
        },
      },
      required: ['refresh_token'],
    },
  })
  refresh(@Body() body: { refresh_token: string }): Promise<any> {
    return this.authService.refresh_token(body.refresh_token);
  }
}
