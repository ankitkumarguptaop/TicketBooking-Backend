import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsInt,
  IsISO8601,
  IsUUID,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { SeatCategory } from '../../domain/screen/enums/seat-category.enum';

export class ShowPriceValidator {
  @IsEnum(SeatCategory)
  category: SeatCategory;

  @IsInt()
  @Min(0)
  @Max(10_000_000)
  amount_minor: number;
}

export class ScheduleShowValidator {
  @IsUUID()
  movie_uuid: string;

  @IsUUID()
  screen_uuid: string;

  @IsISO8601({ strict: true })
  starts_at: string;

  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(10)
  @ValidateNested({ each: true })
  @Type(() => ShowPriceValidator)
  prices: ShowPriceValidator[];
}
