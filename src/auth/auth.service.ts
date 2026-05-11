import { Injectable, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { Prisma } from '@prisma/client';
@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  async login(body: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: body.email },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const valid = await bcrypt.compare(body.password, user.password);

    if (!valid) {
      throw new UnauthorizedException('Invalid credentials');
    }
    if (user.status == 'SUSPENDED') {
      throw new UnauthorizedException('Account suspended. Contact support.');
    }

    await this.generateOtp(user.mobile);
    return {
      message:
        'OTP sent to registered mobile number. Please verify to complete login.',
    };
  }

  async register(body: RegisterDto) {
    const hashed = await bcrypt.hash(body.password, 10);
    const user = await this.prisma.user.findFirst({
      where: { OR: [{ email: body.email }, { mobile: body.mobile }] },
    });

    if (user) {
      throw new UnauthorizedException('User already exists');
    }
    if (body.role === 'RIDER') {
      await this.prisma.user.create({
        data: {
          first_name: body.first_name,
          last_name: body.last_name,
          mobile: body.mobile,
          email: body.email,
          status: 'PENDING',
          password: hashed,
          role: body.role,
          rider: {
            create: {
              latitude: new Prisma.Decimal(0.0),
              longitude: new Prisma.Decimal(0.0),
            },
          },
        },

        include: {
          rider: true,
        },
      });
    } else {
      await this.prisma.user.create({
        data: {
          first_name: body.first_name,
          last_name: body.last_name,
          mobile: body.mobile,
          email: body.email,
          status: 'PENDING',
          password: hashed,
          role: body.role,
        },
      });
      
    }
    await this.generateOtp(body.mobile);
      return {
        message:
          'OTP sent to registered mobile number. Please verify to complete login.',
      };
  }
  async generateOtp(phone: string) {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const otp = await this.prisma.otp.findFirst({
      where: { phone },
    });
    if (otp) {
      await this.prisma.otp.update({
        where: { id: otp.id },
        data: {
          code,
          expiresAt: new Date(Date.now() + 5 * 60 * 1000), // 5 mins
        },
      });
    } else {
      await this.prisma.otp.create({
        data: {
          phone,
          code,
          expiresAt: new Date(Date.now() + 5 * 60 * 1000), // 5 mins
        },
      });
    }

    // TODO: integrate SMS provider (Twilio, local gateway)
    console.log(`OTP for ${phone}: ${code}`);

    return { message: 'OTP sent' };
  }
  async verifyOtp(body: VerifyOtpDto) {
    const otp = await this.prisma.otp.findFirst({
      where: { phone: body.phone, code: body.code },
      orderBy: { id: 'desc' },
    });

    if (!otp || otp.expiresAt < new Date()) {
      throw new UnauthorizedException('Invalid or expired OTP');
    }

    // find or create user
    let user = await this.prisma.user.findFirst({
      where: { mobile: body.phone },
      select: {
        id: true,
        mobile: true,
        role: true,
      },
    });

    if (!user) {
      throw new Error('User not found');
    }

    const payload = {
      sub: user.id,
      mobile: user.mobile,
      role: user.role,
    };
    const refresh_token = this.jwtService.sign(payload, {
      expiresIn: '7d',
    });
    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        status: 'ACTIVE',
        refresh_token: refresh_token,
      },
    });
    return {
      access_token: this.jwtService.sign(payload),
      refresh_token: refresh_token,
    };
  }

  async refresh_token(token: string) {
    try {
      const payload = this.jwtService.verify(token);

      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
        select: {
          id: true,
          mobile: true,
          role: true,
          refresh_token: true,
        },
      });

      if (!user) {
        throw new Error('User not found');
      }

      if (!user.refresh_token || user.refresh_token !== token) {
        console.error('Refresh token mismatch', {
          storedExists: !!user.refresh_token,
          match: user.refresh_token === token,
        });
        throw new Error('Invalid refresh token');
      }

      const newAccessToken = this.jwtService.sign(
        {
          sub: user.id,
          mobile: user.mobile,
          role: user.role,
        },
        { expiresIn: '15m' },
      );

      return {
        access_token: newAccessToken,
      };
    } catch (e: any) {
      console.error('Refresh token error:', e.message);
      throw new Error('Refresh token expired or invalid');
    }
  }
}
