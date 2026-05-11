import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {PassengerService } from './passenger.service';
import { Roles } from '../auth/roles.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { JourneyDto } from './dto/journey.dto';
import * as currentUserDecorator from 'src/current-user.decorator';



@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth('access-token')
@Roles('PASSENGER')
@ApiTags('passenger')
@Controller('passenger')
export class PassengerController {
  constructor(private readonly passengerService: PassengerService) {}

  @Post()
  @ApiOperation({ summary: 'find riders' })
  findRiders(@Body() journey: JourneyDto,  @currentUserDecorator.CurrentUser() user: currentUserDecorator.JwtUser,
): Promise<string> {
    return this.passengerService.findRiders(journey,user);
  }
  
}
