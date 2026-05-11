import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { checkDistance } from '../calculations';
import { JourneyDto } from './dto/journey.dto';
import { JwtUser } from 'src/current-user.decorator';

@Injectable()
export class PassengerService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  async findRiders(journey: JourneyDto, user: JwtUser): Promise<string> {
    const sortedRiders: any[] = [];
    this.prisma.trip.create({
      data: {
        route: {
          from_latitude: journey.from.latitude,
          from_longitude: journey.from.longitude,
          to_latitude: journey.to.latitude,
          to_longitude: journey.to.longitude,
        //   through: journey.through,
        },
        passengerId:user.id,
        status: 'PENDING',
      },
    });
    const riders = await this.prisma.rider.findMany({
      include: { user: true },
    });
    for (const rider of riders) {
      const distance = checkDistance(
        rider.latitude.toNumber(),
        rider.longitude.toNumber(),
        journey.from.latitude,
        journey.from.longitude,
      );
      sortedRiders.push({ rider_id: rider.id, rider: rider.user.first_name, distance: distance });
    }
    return JSON.stringify(sortedRiders.sort((a, b) => a.distance - b.distance).slice(0, 10));
  }
}
