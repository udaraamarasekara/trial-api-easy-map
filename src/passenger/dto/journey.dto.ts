import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ValidateIf, ValidateNested, IsArray, IsOptional } from 'class-validator';
import { LocationDto } from './location.dto';

export class JourneyDto {

  @ApiProperty({ type: LocationDto })
  @ValidateNested()
  @Type(() => LocationDto)
  from!: LocationDto;

  @ApiProperty({ type: LocationDto })
  @ValidateNested()
  @Type(() => LocationDto)
  to!: LocationDto;


@IsOptional()
@ApiProperty({ type: [LocationDto], nullable: true })
@ValidateIf((_, value) => value !== null && value !== undefined)
@IsArray()
@ValidateNested({ each: true })
@Type(() => LocationDto)
through?: LocationDto[] | null;
}